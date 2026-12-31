import json
import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import or_
from sqlalchemy.orm import Session, selectinload, joinedload

from app.core.database import get_db
from app.core.security import get_current_user, require_roles
from app.models.models import Assignment, Organization, VivaSession, User, UserRole

router = APIRouter(prefix="/api/assignments", tags=["Assignments"])


class RubricItem(BaseModel):
    criterion: str
    weight: int = 25


class AssignmentCreate(BaseModel):
    title: str
    course_code: str
    description: str = ""
    assignment_type: str = "academic_project"
    max_questions: int = 4
    time_limit_minutes: int = 5
    allow_mock: bool = True
    is_group: bool = False
    rubric: List[RubricItem] = []


def serialize_assignment(a: Assignment) -> dict:
    sessions = a.sessions or []
    completed = [s for s in sessions if s.overall_score is not None]
    avg_score = round(sum(s.overall_score for s in completed) / len(completed), 1) if completed else 0.0
    flagged = sum(1 for s in sessions if s.anti_cheat_risk_score >= 50)
    return {
        "id": a.id,
        "title": a.title,
        "course_code": a.course_code,
        "description": a.description,
        "assignment_type": a.assignment_type,
        "rubric": json.loads(a.rubric_json or "[]"),
        "max_questions": a.max_questions,
        "time_limit_minutes": a.time_limit_minutes,
        "allow_mock": a.allow_mock,
        "is_group": a.is_group,
        "access_code": a.access_code,
        "organization_id": a.organization_id,
        "created_by_id": a.created_by_id,
        "is_active": a.is_active,
        "total_sessions": len(sessions),
        "avg_score": avg_score,
        "flagged_count": flagged,
        "created_at": a.created_at.isoformat() if a.created_at else None,
    }


@router.get("")
def list_assignments(
    access_code: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    q = (
        db.query(Assignment)
        .options(selectinload(Assignment.sessions))
        .filter(Assignment.is_active == True)
    )

    if access_code and access_code.strip():
        q = q.filter(Assignment.access_code == access_code.strip().upper())
        # Org staff still restricted to their own org; students & super_admin can join via exact access_code
        if current_user.role in (UserRole.lecturer, UserRole.hr_recruiter, UserRole.org_admin):
            q = q.filter(Assignment.organization_id == current_user.organization_id)
    else:
        if current_user.role == UserRole.super_admin:
            pass
        elif current_user.role in (UserRole.lecturer, UserRole.hr_recruiter, UserRole.org_admin):
            q = q.filter(Assignment.organization_id == current_user.organization_id)
        else:
            # Students see their own organization's assignments + B2C public org assignments
            b2c_org = db.query(Organization).filter(Organization.slug == "b2c-public").first()
            allowed_org_ids = [oid for oid in (current_user.organization_id, b2c_org.id if b2c_org else None) if oid is not None]
            if allowed_org_ids:
                q = q.filter(or_(Assignment.organization_id.in_(allowed_org_ids), Assignment.organization_id.is_(None)))

    assignments = q.order_by(Assignment.created_at.desc()).all()
    return [serialize_assignment(a) for a in assignments]


@router.post("")
def create_assignment(
    payload: AssignmentCreate,
    current_user: User = Depends(require_roles(UserRole.super_admin, UserRole.org_admin, UserRole.lecturer, UserRole.hr_recruiter)),
    db: Session = Depends(get_db),
):
    rubric = [r.model_dump() for r in payload.rubric] if payload.rubric else [
        {"criterion": "Làm chủ số liệu & thực nghiệm trong bài nộp", "weight": 30},
        {"criterion": "Tư duy phản biện khi bẻ lái giả định (Counterfactual)", "weight": 35},
        {"criterion": "Hiểu bản chất khái niệm & kiến trúc hệ thống", "weight": 25},
        {"criterion": "Tính trung thực & đóng góp cá nhân", "weight": 10},
    ]
    code = f"{payload.course_code.upper()[:6]}-{uuid.uuid4().hex[:4].upper()}"
    a = Assignment(
        title=payload.title.strip(),
        course_code=payload.course_code.strip().upper(),
        description=payload.description.strip(),
        assignment_type=payload.assignment_type,
        rubric_json=json.dumps(rubric, ensure_ascii=False),
        max_questions=max(2, min(8, payload.max_questions)),
        time_limit_minutes=max(3, min(15, payload.time_limit_minutes)),
        allow_mock=payload.allow_mock,
        is_group=payload.is_group,
        access_code=code,
        organization_id=current_user.organization_id,
        created_by_id=current_user.id,
    )
    db.add(a)
    db.commit()
    db.refresh(a)
    return serialize_assignment(a)


@router.get("/{assignment_id}/analytics")
def assignment_analytics(
    assignment_id: int,
    current_user: User = Depends(require_roles(UserRole.super_admin, UserRole.org_admin, UserRole.lecturer, UserRole.hr_recruiter)),
    db: Session = Depends(get_db),
):
    """Returns Class Misconception Heatmap & all Proof Cards for Lecturer / HR review (strict tenant isolated)."""
    a = (
        db.query(Assignment)
        .options(selectinload(Assignment.sessions))
        .filter(Assignment.id == assignment_id)
        .first()
    )
    if not a:
        raise HTTPException(status_code=404, detail="Không tìm thấy học phần / bài kiểm tra.")

    if current_user.role != UserRole.super_admin and a.organization_id != current_user.organization_id:
        raise HTTPException(status_code=403, detail="Bạn không có quyền xem dữ liệu học phần của tổ chức khác.")

    sessions = (
        db.query(VivaSession)
        .options(joinedload(VivaSession.student))
        .filter(VivaSession.assignment_id == assignment_id)
        .order_by(VivaSession.created_at.desc())
        .all()
    )

    concept_counts = {}
    diagnosis_breakdown = {
        "genuine_mastery": 0,
        "cognitive_misconception": 0,
        "surface_ai_copy": 0,
    }
    session_list = []

    for s in sessions:
        student = s.student
        if s.diagnosis_label:
            diagnosis_breakdown[s.diagnosis_label.value] = diagnosis_breakdown.get(s.diagnosis_label.value, 0) + 1

        for m in json.loads(s.misconceptions_json or "[]"):
            concept = (m.get("concept") or "Ngộ nhận chung").strip()
            if concept not in concept_counts:
                concept_counts[concept] = {
                    "concept": concept,
                    "count": 0,
                    "severity": m.get("severity", "medium"),
                    "sample_note": m.get("note", ""),
                }
            concept_counts[concept]["count"] += 1

        session_list.append({
            "id": s.id,
            "student_name": student.full_name if student else "Sinh viên",
            "student_email": student.email if student else "",
            "student_code": student.student_code if student else "",
            "mode": s.mode.value,
            "status": s.status.value,
            "document_filename": s.document_filename,
            "overall_score": s.overall_score,
            "lecturer_final_score": s.lecturer_final_score,
            "lecturer_approved": s.lecturer_approved,
            "diagnosis_label": s.diagnosis_label.value if s.diagnosis_label else None,
            "anti_cheat_risk_score": s.anti_cheat_risk_score,
            "anti_cheat_flags": json.loads(s.anti_cheat_flags_json or "[]"),
            "proof_card_code": s.proof_card_code,
            "summary_text": s.summary_text,
            "completed_at": s.completed_at.isoformat() if s.completed_at else None,
        })

    heatmap = sorted(concept_counts.values(), key=lambda x: x["count"], reverse=True)

    return {
        "assignment": serialize_assignment(a),
        "diagnosis_breakdown": diagnosis_breakdown,
        "misconception_heatmap": heatmap,
        "sessions": session_list,
    }
