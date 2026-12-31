import json
from datetime import datetime, timezone
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from pydantic import BaseModel
from sqlalchemy.orm import Session, joinedload, selectinload

from app.core.database import get_db
from app.core.security import get_current_user, require_roles
from app.models.models import (
    Assignment,
    VivaSession,
    VivaTurn,
    VivaMode,
    SessionStatus,
    User,
    UserRole,
    Organization,
)
from app.adapters.proctoring_adapter import get_proctoring_adapter
from app.services.pdf_parser import (
    validate_upload_file,
    extract_pages_from_bytes,
    build_local_claim_evidence_graph,
)
from app.services.viva_engine import (
    generate_next_socratic_question,
    evaluate_student_answer,
    finalize_viva_session,
    rephrase_socratic_question,
)

router = APIRouter(prefix="/api/viva", tags=["Viva Sessions"])


class EkycRequest(BaseModel):
    consent_signed: bool = True
    liveness_passed: bool = True
    face_match_score: float = 0.97
    camera_available: bool = True
    device_info: Optional[str] = None


class AntiCheatFlag(BaseModel):
    type: str
    detail: str
    severity: str = "medium"


class AnswerRequest(BaseModel):
    turn_id: int
    student_answer: str
    response_latency_ms: int = 1800
    audio_duration_sec: float = 12.0
    anti_cheat_flags: List[AntiCheatFlag] = []


class ReviewRequest(BaseModel):
    lecturer_final_score: float
    lecturer_comment: str = ""
    lecturer_approved: bool = True


def _assert_session_owner(session: VivaSession, user: User) -> None:
    if session.student_id != user.id and user.role != UserRole.super_admin:
        raise HTTPException(status_code=403, detail="Bạn không có quyền thao tác trên phiên vấn đáp này.")


def _assert_session_read_access(session: VivaSession, user: User) -> None:
    if user.role == UserRole.super_admin or session.student_id == user.id:
        return
    if user.role in (UserRole.lecturer, UserRole.hr_recruiter, UserRole.org_admin):
        target_org = session.assignment.organization_id if session.assignment else session.organization_id
        if target_org is not None and target_org == user.organization_id:
            return
    raise HTTPException(status_code=403, detail="Bạn không có quyền xem phiên vấn đáp này.")


def serialize_session_detail(s: VivaSession, db: Session) -> dict:
    student = s.student or db.query(User).filter(User.id == s.student_id).first()
    assignment = s.assignment or db.query(Assignment).filter(Assignment.id == s.assignment_id).first()
    return {
        "id": s.id,
        "assignment_id": s.assignment_id,
        "assignment_title": assignment.title if assignment else "",
        "course_code": assignment.course_code if assignment else "",
        "max_questions": assignment.max_questions if assignment else 4,
        "time_limit_minutes": assignment.time_limit_minutes if assignment else 5,
        "student_id": s.student_id,
        "student_name": student.full_name if student else "",
        "student_code": student.student_code if student else "",
        "mode": s.mode.value,
        "status": s.status.value,
        "document_filename": s.document_filename,
        "claims": json.loads(s.claim_evidence_json or "[]"),
        "group_role_description": s.group_role_description,
        "consent_signed": s.consent_signed,
        "ekyc_verified": s.ekyc_verified,
        "ekyc_score": s.ekyc_score,
        "proctoring_metadata": json.loads(s.proctoring_metadata_json or "{}"),
        "anti_cheat_risk_score": s.anti_cheat_risk_score,
        "anti_cheat_flags": json.loads(s.anti_cheat_flags_json or "[]"),
        "ai_provider_used": s.ai_provider_used,
        "overall_score": s.overall_score,
        "rubric_scores": json.loads(s.rubric_scores_json or "[]"),
        "diagnosis_label": s.diagnosis_label.value if s.diagnosis_label else None,
        "misconceptions": json.loads(s.misconceptions_json or "[]"),
        "summary_text": s.summary_text,
        "proof_card_code": s.proof_card_code,
        "lecturer_approved": s.lecturer_approved,
        "lecturer_final_score": s.lecturer_final_score,
        "lecturer_comment": s.lecturer_comment,
        "created_at": s.created_at.isoformat() if s.created_at else None,
        "completed_at": s.completed_at.isoformat() if s.completed_at else None,
        "turns": [
            {
                "id": t.id,
                "turn_index": t.turn_index,
                "question_type": t.question_type,
                "question_text": t.question_text,
                "citation_page": t.citation_page,
                "citation_quote": t.citation_quote,
                "student_answer": t.student_answer,
                "response_latency_ms": t.response_latency_ms,
                "rephrase_used": t.rephrase_used,
                "turn_score": t.turn_score,
                "diagnosis_tag": t.diagnosis_tag,
                "misconception_concept": t.misconception_concept,
                "socratic_counterexample": t.socratic_counterexample,
                "ai_feedback": t.ai_feedback,
                "audio_duration_sec": t.audio_duration_sec,
            }
            for t in s.turns
        ],
    }


def serialize_public_proof_card(s: VivaSession, db: Session) -> dict:
    """Public-safe Competency Proof Card serializer (ND 13/2023/ND-CP data minimization)."""
    student = s.student or db.query(User).filter(User.id == s.student_id).first()
    assignment = s.assignment or db.query(Assignment).filter(Assignment.id == s.assignment_id).first()
    org = s.organization or (
        db.query(Organization).filter(Organization.id == s.organization_id).first()
        if s.organization_id
        else None
    )
    risk = s.anti_cheat_risk_score or 0.0
    integrity_level = "high" if risk < 25 else ("medium" if risk < 55 else "flagged")
    return {
        "proof_card_code": s.proof_card_code,
        "assignment_title": assignment.title if assignment else "",
        "course_code": assignment.course_code if assignment else "",
        "organization_name": org.name if org else "VivaVerify AI",
        "student_name": student.full_name if student else "",
        "student_code": student.student_code if student else "",
        "mode": s.mode.value,
        "status": s.status.value,
        "turns_count": len(s.turns or []),
        "overall_score": s.overall_score,
        "rubric_scores": json.loads(s.rubric_scores_json or "[]"),
        "diagnosis_label": s.diagnosis_label.value if s.diagnosis_label else None,
        "summary_text": s.summary_text,
        "integrity_level": integrity_level,
        "ekyc_verified": s.ekyc_verified,
        "lecturer_approved": s.lecturer_approved,
        "lecturer_final_score": s.lecturer_final_score,
        "lecturer_comment": s.lecturer_comment,
        "completed_at": s.completed_at.isoformat() if s.completed_at else None,
    }


@router.get("/my-sessions")
def list_my_sessions(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    sessions = (
        db.query(VivaSession)
        .options(
            joinedload(VivaSession.student),
            joinedload(VivaSession.assignment),
            selectinload(VivaSession.turns),
        )
        .filter(VivaSession.student_id == current_user.id)
        .order_by(VivaSession.created_at.desc())
        .all()
    )
    return [serialize_session_detail(s, db) for s in sessions]


@router.post("/sessions")
async def create_viva_session(
    assignment_id: int = Form(...),
    mode: str = Form("verified"),
    group_role_description: str = Form(""),
    pasted_text: str = Form(""),
    file: Optional[UploadFile] = File(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Step B2 (Ingest 15s): Validate file/text & allow_mock -> Extract Claim-Evidence Graph ->
    Enforce SaaS Billing/Quota -> Generate Turn 1 Citation-Grounded Question.
    """
    assignment = db.query(Assignment).filter(Assignment.id == assignment_id, Assignment.is_active == True).first()
    if not assignment:
        raise HTTPException(status_code=404, detail="Không tìm thấy học phần / bài thi.")

    mode_enum = VivaMode.mock if mode == "mock" else VivaMode.verified
    if mode_enum == VivaMode.mock and not assignment.allow_mock:
        raise HTTPException(status_code=400, detail="Học phần này không bật chế độ luyện tập Mock Viva.")

    # Validate & extract document BEFORE deducting quota so invalid files never burn quota
    filename = "BaoCao_TuNhap.txt"
    if file and file.filename:
        raw_bytes = await file.read()
        validate_upload_file(file.filename, len(raw_bytes))
        filename = file.filename
        full_text, pages = extract_pages_from_bytes(raw_bytes, filename)
    elif pasted_text.strip():
        raw_bytes = pasted_text.strip().encode("utf-8")
        validate_upload_file("submission.txt", len(raw_bytes))
        full_text, pages = extract_pages_from_bytes(raw_bytes, "submission.txt")
    else:
        raise HTTPException(status_code=400, detail="Vui lòng tải lên tệp PDF/TXT hoặc dán nội dung báo cáo.")

    # Monetization Quota Enforcement
    org = (
        db.query(Organization).filter(Organization.id == current_user.organization_id).first()
        if current_user.organization_id
        else None
    )
    if mode_enum == VivaMode.verified:
        has_org_quota = org and org.is_active and (org.verified_quota_used < org.verified_quota_total)
        has_user_quota = current_user.verified_quota_remaining > 0
        if not has_org_quota and not has_user_quota and current_user.role != UserRole.super_admin:
            raise HTTPException(
                status_code=402,
                detail="Hết hạn mức lượt thi Verified Viva. Vui lòng nâng cấp gói hoặc nạp thêm lượt trong mục Gói cước & Thanh toán.",
            )
        if has_user_quota:
            current_user.verified_quota_remaining -= 1
        elif has_org_quota:
            org.verified_quota_used += 1
    else:
        if not current_user.is_pro and current_user.mock_quota_remaining <= 0 and current_user.role != UserRole.super_admin:
            raise HTTPException(
                status_code=402,
                detail="Bạn đã hết lượt luyện Mock Viva miễn phí. Nâng cấp gói Sinh viên Pro (99.000đ/tháng) để luyện không giới hạn!",
            )
        if not current_user.is_pro and current_user.mock_quota_remaining > 0:
            current_user.mock_quota_remaining -= 1

    claims = build_local_claim_evidence_graph(pages, max_claims=6)

    session = VivaSession(
        assignment_id=assignment.id,
        student_id=current_user.id,
        organization_id=assignment.organization_id or current_user.organization_id,
        mode=mode_enum,
        status=SessionStatus.uploaded,
        document_filename=filename,
        document_text=full_text[:15000],
        claim_evidence_json=json.dumps(claims, ensure_ascii=False),
        group_role_description=group_role_description.strip() or None,
    )
    db.add(session)
    db.flush()

    q1 = generate_next_socratic_question(db, session, assignment, turn_index=1)
    session.ai_provider_used = q1["provider"]
    turn1 = VivaTurn(
        session_id=session.id,
        turn_index=1,
        question_type=q1["question_type"],
        question_text=q1["question_text"],
        citation_page=q1["citation_page"],
        citation_quote=q1["citation_quote"],
    )
    db.add(turn1)
    db.commit()
    db.refresh(session)

    return serialize_session_detail(session, db)


@router.post("/sessions/{session_id}/ekyc")
def verify_session_ekyc(
    session_id: int,
    payload: EkycRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    session = (
        db.query(VivaSession)
        .options(joinedload(VivaSession.student), joinedload(VivaSession.assignment), selectinload(VivaSession.turns))
        .filter(VivaSession.id == session_id)
        .first()
    )
    if not session:
        raise HTTPException(status_code=404, detail="Không tìm thấy phiên vấn đáp.")
    _assert_session_owner(session, current_user)
    if not payload.consent_signed:
        raise HTTPException(status_code=400, detail="Bạn cần xác nhận đồng thuận Nghị định 13/2023/NĐ-CP trước khi bắt đầu.")

    adapter = get_proctoring_adapter()
    result = adapter.verify_session(
        consent_signed=payload.consent_signed,
        liveness_passed=payload.liveness_passed,
        face_match_score=payload.face_match_score,
        camera_available=payload.camera_available,
        device_info=payload.device_info,
    )

    session.consent_signed = result.consent_signed
    session.ekyc_verified = result.verified
    session.ekyc_score = result.score
    session.proctoring_metadata_json = json.dumps(result.metadata, ensure_ascii=False)
    if session.status == SessionStatus.uploaded:
        session.status = SessionStatus.in_progress
    current_user.consent_accepted_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(session)
    return serialize_session_detail(session, db)


@router.post("/sessions/{session_id}/answer")
def submit_viva_answer(
    session_id: int,
    payload: AnswerRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    session = (
        db.query(VivaSession)
        .options(joinedload(VivaSession.student), joinedload(VivaSession.assignment), selectinload(VivaSession.turns))
        .filter(VivaSession.id == session_id)
        .first()
    )
    if not session:
        raise HTTPException(status_code=404, detail="Không tìm thấy phiên vấn đáp.")
    _assert_session_owner(session, current_user)

    if session.status in (SessionStatus.completed, SessionStatus.reviewed):
        raise HTTPException(status_code=400, detail="Phiên vấn đáp này đã hoàn tất, không thể nộp thêm câu trả lời.")
    if session.mode == VivaMode.verified and not session.consent_signed:
        raise HTTPException(
            status_code=400,
            detail="Vui lòng hoàn tất bước đồng thuận Nghị định 13 và kiểm tra camera trước khi trả lời chế độ Verified.",
        )
    if not payload.student_answer.strip():
        raise HTTPException(status_code=400, detail="Vui lòng nhập hoặc nói câu trả lời trước khi gửi.")

    assignment = session.assignment or db.query(Assignment).filter(Assignment.id == session.assignment_id).first()
    turn = db.query(VivaTurn).filter(VivaTurn.id == payload.turn_id, VivaTurn.session_id == session.id).first()
    if not turn:
        raise HTTPException(status_code=404, detail="Không tìm thấy lượt câu hỏi.")

    # Strict Idempotency: prevent double submission / duplicate turns
    if turn.student_answer is not None:
        raise HTTPException(status_code=409, detail="Câu trả lời cho lượt này đã được ghi nhận. Đang đồng bộ lại câu hỏi hiện tại.")

    existing_flags = json.loads(session.anti_cheat_flags_json or "[]")
    risk_delta = 0.0
    for f in payload.anti_cheat_flags:
        existing_flags.append(f.model_dump())
        risk_delta += 25.0 if f.severity == "high" else 12.0

    if payload.response_latency_ms > 9000:
        existing_flags.append({
            "type": "acoustic_latency_spike",
            "detail": f"Độ trễ im lặng {payload.response_latency_ms / 1000:.1f}s ở Câu {turn.turn_index}",
            "severity": "medium",
        })
        risk_delta += 15.0

    session.anti_cheat_flags_json = json.dumps(existing_flags, ensure_ascii=False)
    session.anti_cheat_risk_score = min(100.0, session.anti_cheat_risk_score + risk_delta)

    eval_res = evaluate_student_answer(
        db=db,
        session=session,
        turn=turn,
        student_answer=payload.student_answer,
        response_latency_ms=payload.response_latency_ms,
    )
    turn.student_answer = payload.student_answer.strip()
    turn.response_latency_ms = payload.response_latency_ms
    turn.audio_duration_sec = payload.audio_duration_sec
    turn.turn_score = eval_res["turn_score"]
    turn.diagnosis_tag = eval_res["diagnosis_tag"]
    turn.misconception_concept = (eval_res.get("misconception_concept") or "").strip() or None
    turn.ai_feedback = eval_res["ai_feedback"]
    turn.socratic_counterexample = eval_res["socratic_counterexample"]
    session.status = SessionStatus.in_progress
    db.commit()
    db.refresh(session)

    max_q = assignment.max_questions if assignment else 4
    if turn.turn_index < max_q:
        next_q = generate_next_socratic_question(db, session, assignment, turn_index=turn.turn_index + 1)
        next_turn = VivaTurn(
            session_id=session.id,
            turn_index=turn.turn_index + 1,
            question_type=next_q["question_type"],
            question_text=next_q["question_text"],
            citation_page=next_q["citation_page"],
            citation_quote=next_q["citation_quote"],
        )
        db.add(next_turn)
        db.commit()
        db.refresh(session)
    else:
        finalize_viva_session(db, session, assignment)

    return serialize_session_detail(session, db)


@router.post("/sessions/{session_id}/rephrase/{turn_id}")
def rephrase_question(
    session_id: int,
    turn_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Fair pedagogy: allow 1 AI-powered 'Xin hỏi lại cách khác' per question without score penalty."""
    session = (
        db.query(VivaSession)
        .options(joinedload(VivaSession.student), joinedload(VivaSession.assignment), selectinload(VivaSession.turns))
        .filter(VivaSession.id == session_id)
        .first()
    )
    if not session:
        raise HTTPException(status_code=404, detail="Không tìm thấy phiên vấn đáp.")
    _assert_session_owner(session, current_user)

    turn = db.query(VivaTurn).filter(VivaTurn.id == turn_id, VivaTurn.session_id == session_id).first()
    if not turn:
        raise HTTPException(status_code=404, detail="Không tìm thấy câu hỏi.")
    if turn.student_answer is not None:
        raise HTTPException(status_code=400, detail="Không thể diễn đạt lại câu hỏi đã trả lời.")
    if turn.rephrase_used:
        raise HTTPException(status_code=400, detail="Mỗi câu hỏi chỉ được yêu cầu diễn đạt lại 1 lần.")

    turn.rephrase_used = True
    turn.question_text = rephrase_socratic_question(db, session, turn)
    db.commit()
    db.refresh(session)
    return serialize_session_detail(session, db)


@router.get("/sessions/{session_id}")
def get_viva_session(
    session_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    session = (
        db.query(VivaSession)
        .options(joinedload(VivaSession.student), joinedload(VivaSession.assignment), selectinload(VivaSession.turns))
        .filter(VivaSession.id == session_id)
        .first()
    )
    if not session:
        raise HTTPException(status_code=404, detail="Không tìm thấy phiên vấn đáp.")
    _assert_session_read_access(session, current_user)
    return serialize_session_detail(session, db)


@router.get("/proof/{proof_code}")
def get_public_proof_card(proof_code: str, db: Session = Depends(get_db)):
    """Publicly verifiable Competency Proof Card for employers / universities (data-minimized)."""
    session = (
        db.query(VivaSession)
        .options(
            joinedload(VivaSession.student),
            joinedload(VivaSession.assignment),
            joinedload(VivaSession.organization),
            selectinload(VivaSession.turns),
        )
        .filter(VivaSession.proof_card_code == proof_code.strip().upper())
        .first()
    )
    if not session:
        raise HTTPException(status_code=404, detail="Không tìm thấy Chứng thư Xác thực Năng lực với mã này.")
    return serialize_public_proof_card(session, db)


@router.post("/sessions/{session_id}/review")
def review_viva_session(
    session_id: int,
    payload: ReviewRequest,
    current_user: User = Depends(require_roles(UserRole.super_admin, UserRole.org_admin, UserRole.lecturer, UserRole.hr_recruiter)),
    db: Session = Depends(get_db),
):
    """Human-in-the-Loop: Lecturer / HR 1-click approve & finalize score (strict tenant isolated)."""
    session = (
        db.query(VivaSession)
        .options(joinedload(VivaSession.student), joinedload(VivaSession.assignment), selectinload(VivaSession.turns))
        .filter(VivaSession.id == session_id)
        .first()
    )
    if not session:
        raise HTTPException(status_code=404, detail="Không tìm thấy phiên vấn đáp.")

    if current_user.role != UserRole.super_admin:
        target_org = session.assignment.organization_id if session.assignment else session.organization_id
        if target_org != current_user.organization_id:
            raise HTTPException(status_code=403, detail="Bạn không có quyền chấm điểm phiên thi của tổ chức khác.")

    if session.status not in (SessionStatus.completed, SessionStatus.reviewed):
        raise HTTPException(status_code=400, detail="Chỉ có thể duyệt phiên vấn đáp đã hoàn tất.")

    session.lecturer_final_score = round(min(10.0, max(0.0, payload.lecturer_final_score)), 1)
    session.lecturer_comment = payload.lecturer_comment.strip()
    session.lecturer_approved = payload.lecturer_approved
    session.status = SessionStatus.reviewed
    db.commit()
    db.refresh(session)
    return serialize_session_detail(session, db)
