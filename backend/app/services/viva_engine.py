import json
import uuid
from datetime import datetime, timedelta, timezone
from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session

from app.adapters.ai_adapter import call_llm_json
from app.models.models import VivaSession, VivaTurn, Assignment, DiagnosisLabel, SessionStatus


def generate_next_socratic_question(
    db: Session,
    session: VivaSession,
    assignment: Assignment,
    turn_index: int,
) -> Dict[str, Any]:
    """
    Generate the next citation-grounded Socratic question:
    - Turn 1: Foundation & Evidence check
    - Turn 2: Counterfactual Mutation (bẻ lái giả định số liệu/ràng buộc)
    - Turn 3: Deep Reasoning / Edge-case Stress Test
    - Turn 4: Cross-Viva Group Probe (if group project) or Final Synthesis Mutation
    Includes Zero-Hallucination Citation Guard.
    """
    claims = json.loads(session.claim_evidence_json or "[]")
    if not claims:
        claims = [{"chunk_id": "C1", "page_num": 1, "claim": session.document_text[:200], "quote": session.document_text[:200]}]

    target_claim = claims[(turn_index - 1) % len(claims)]

    if turn_index == 1:
        q_type = "foundation"
    elif turn_index == 2:
        q_type = "counterfactual_mutation"
    elif turn_index == 4 and assignment.is_group:
        q_type = "cross_viva_probe"
    else:
        q_type = "counterfactual_mutation" if turn_index % 2 == 0 else "deep_reasoning"

    previous_turns = [
        {
            "turn": t.turn_index,
            "q": t.question_text,
            "a": t.student_answer,
            "tag": t.diagnosis_tag,
        }
        for t in session.turns
        if t.student_answer
    ]

    system_prompt = (
        "Bạn là Hội đồng Vấn đáp Socratic VivaVerify AI bằng tiếng Việt. "
        "Nhiệm vụ: đặt ĐÚNG 1 câu hỏi ngắn gọn (2-3 câu), sắc bén, bám chặt vào trích dẫn thực tế trong bài nộp để kiểm tra sinh viên có hiểu thật hay chỉ sao chép AI. "
        "BẮT BUỘC trả về JSON gồm các trường: question_text, citation_page (int), citation_quote (string), question_type."
    )
    user_prompt = json.dumps({
        "assignment_title": assignment.title,
        "mode": session.mode.value,
        "turn_index": turn_index,
        "required_question_type": q_type,
        "group_role": session.group_role_description or "",
        "target_claim": target_claim,
        "all_claims": claims[:5],
        "previous_turns": previous_turns,
        "instruction": (
            "Nếu question_type là counterfactual_mutation: lấy con số/giả thiết ở target_claim rồi đảo ngược điều kiện biên (vd: tăng gấp đôi chi phí, giảm 50% tài nguyên, đổi phân phối dữ liệu) để hỏi hệ quả. "
            "Nếu là cross_viva_probe: hỏi chéo điểm giao tiếp dữ liệu giữa phần việc sinh viên khai và phần của thành viên khác trong nhóm."
        ),
    }, ensure_ascii=False)

    res = call_llm_json(
        db=db,
        operation="question_gen",
        system_prompt=system_prompt,
        user_prompt=user_prompt,
        session_id=session.id,
        organization_id=session.organization_id,
    )

    data = res.get("data")
    valid_pages = {int(c.get("page_num", 1)) for c in claims}

    # Zero-Hallucination Citation Guard
    if data and data.get("question_text"):
        c_page = int(data.get("citation_page", target_claim["page_num"]))
        if c_page not in valid_pages:
            c_page = int(target_claim["page_num"])
        c_quote = data.get("citation_quote") or target_claim["quote"]
        return {
            "provider": res["provider"],
            "question_type": q_type,
            "question_text": data["question_text"].strip(),
            "citation_page": c_page,
            "citation_quote": str(c_quote)[:300],
        }

    # Deterministic Socratic Fallback grounded 100% in the student's actual document
    page_num = int(target_claim.get("page_num", 1))
    quote = str(target_claim.get("quote", ""))[:220]
    short_claim = str(target_claim.get("claim", ""))[:140]

    if q_type == "foundation":
        q_text = (
            f"Ở Trang {page_num}, bài nộp của bạn nêu: \"{short_claim}\". "
            f"Bạn hãy giải thích bằng ngôn ngữ của mình vì sao bạn chọn cách tiếp cận/số liệu này thay vì phương án đơn giản hơn?"
        )
    elif q_type == "counterfactual_mutation":
        q_text = (
            f"[Bẻ lái giả định — Trang {page_num}] Dựa trên kết quả \"{short_claim}\", "
            f"nếu điều kiện thực tế đảo ngược đột ngột (tải hệ thống/chi phí sai lệch tăng gấp 3 lần hoặc dữ liệu đầu vào bị nhiễu nặng), "
            f"phần nào trong thiết kế/lập luận của bạn sẽ sụp đổ đầu tiên và bạn sẽ điều chỉnh ra sao?"
        )
    elif q_type == "cross_viva_probe":
        role_txt = session.group_role_description or "phần việc chính của bạn"
        q_text = (
            f"[Cross-Viva Nhóm — Trang {page_num}] Bạn khai phụ trách \"{role_txt}\". "
            f"Khi ghép phần việc của bạn với phần còn lại của nhóm tại mục \"{short_claim}\", "
            f"định dạng dữ liệu đầu vào/đầu ra nào dễ gây xung đột nhất và nhóm bạn đã thống nhất xử lý thế nào?"
        )
    else:
        q_text = (
            f"[Phản biện sâu — Trang {page_num}] Từ luận điểm \"{short_claim}\", "
            f"giả sử có một phản ví dụ đi ngược lại kết luận này trên tập dữ liệu mới, "
            f"bạn sẽ thiết kế thực nghiệm kiểm chứng nhanh nào trong 15 phút để chứng minh mô hình của mình không bị ảo giác hoặc quá khớp?"
        )

    return {
        "provider": "fallback",
        "question_type": q_type,
        "question_text": q_text,
        "citation_page": page_num,
        "citation_quote": quote,
    }


def evaluate_student_answer(
    db: Session,
    session: VivaSession,
    turn: VivaTurn,
    student_answer: str,
    response_latency_ms: int,
) -> Dict[str, Any]:
    """
    Evaluate a single Socratic answer:
    - Separates 'genuine_mastery' vs 'cognitive_misconception' vs 'surface_ai_copy'
    - Generates a 60s Socratic Counterexample if misconception is detected (especially helpful in Mock Viva!)
    """
    system_prompt = (
        "Bạn là Giám khảo Chẩn đoán Tư duy VivaVerify AI. "
        "Phân tách rạch ròi 3 trạng thái: 'genuine_mastery' (Hiểu thật), 'cognitive_misconception' (Tự làm nhưng ngộ nhận khái niệm), 'surface_ai_copy' (Trả lời sáo rỗng/đọc chép AI, không gắn với bài nộp). "
        "KHÔNG trừ điểm giọng nói hay nói lắp. "
        "Trả về JSON: turn_score (0-10), diagnosis_tag, ai_feedback (2 câu tiếng Việt), socratic_counterexample (chuỗi phản ví dụ gợi mở nếu có ngộ nhận, ngược lại rỗng), misconception_concept (tên ngắn gọn ngộ nhận nếu có)."
    )
    user_prompt = json.dumps({
        "question": turn.question_text,
        "citation_quote": turn.citation_quote,
        "student_answer": student_answer,
        "response_latency_ms": response_latency_ms,
        "mode": session.mode.value,
    }, ensure_ascii=False)

    res = call_llm_json(
        db=db,
        operation="answer_eval",
        system_prompt=system_prompt,
        user_prompt=user_prompt,
        session_id=session.id,
        organization_id=session.organization_id,
    )

    data = res.get("data")
    if data and "turn_score" in data:
        tag = data.get("diagnosis_tag", "genuine_mastery")
        if tag not in ("genuine_mastery", "cognitive_misconception", "surface_ai_copy"):
            tag = "genuine_mastery"
        return {
            "turn_score": round(min(10.0, max(0.0, float(data["turn_score"]))), 1),
            "diagnosis_tag": tag,
            "ai_feedback": str(data.get("ai_feedback", "")),
            "socratic_counterexample": str(data.get("socratic_counterexample", "")),
            "misconception_concept": str(data.get("misconception_concept", "")),
        }

    # Intelligent local evaluation heuristic
    words = student_answer.strip().split()
    wc = len(words)
    lower = student_answer.lower()

    causal_markers = [
        "vì", "do đó", "nên", "nếu", "giảm", "tăng", "ngưỡng", "đánh đổi",
        "kiểm chứng", "dữ liệu", "tối ưu", "thay đổi", "bởi vì", "trade-off",
        "rủi ro", "nhằm", "tránh", "bảo vệ", "fallback", "xử lý", "giúp",
        "chi phí", "độ trễ", "chặn", "so với", "cân bằng", "để",
    ]
    causal_hits = sum(1 for kw in causal_markers if kw in lower)

    # Check overlap with citation quote terms
    quote_tokens = {w.lower().strip(".,:;\"'()") for w in turn.citation_quote.split() if len(w) > 3}
    ans_tokens = {w.lower().strip(".,:;\"'()") for w in words if len(w) > 3}
    overlap = len(quote_tokens.intersection(ans_tokens))

    if wc < 12 or ("không biết" in lower and wc < 25):
        return {
            "turn_score": 3.5,
            "diagnosis_tag": "surface_ai_copy",
            "ai_feedback": "Câu trả lời quá ngắn và chưa kết nối được với số liệu/luận điểm cụ thể ở Trang " + str(turn.citation_page) + ".",
            "socratic_counterexample": "Hãy nhìn lại trực tiếp con số trong bài nộp của bạn và thử đặt câu hỏi: nếu tham số đầu vào biến động 2 lần thì kết quả đầu ra dịch chuyển theo chiều nào?",
            "misconception_concept": "Chưa làm chủ thực nghiệm & số liệu trong bài nộp",
        }

    if response_latency_ms > 9000 and overlap == 0 and wc > 35:
        return {
            "turn_score": 4.2,
            "diagnosis_tag": "surface_ai_copy",
            "ai_feedback": "Độ trễ im lặng ban đầu cao bất thường (>9s) và nội dung thiên về định nghĩa chung chung, thiếu liên kết trực tiếp với trích dẫn bài nộp.",
            "socratic_counterexample": "",
            "misconception_concept": "Trả lời mang tính lý thuyết chung, thiếu liên hệ bài nộp",
        }

    if causal_hits >= 2 and (overlap >= 1 or wc >= 25):
        score = min(9.5, 7.2 + causal_hits * 0.4 + min(1.0, overlap * 0.3))
        return {
            "turn_score": round(score, 1),
            "diagnosis_tag": "genuine_mastery",
            "ai_feedback": "Lập luận nhân quả rõ ràng, phản ứng linh hoạt khi điều kiện giả định thay đổi và bám sát bài nộp.",
            "socratic_counterexample": "",
            "misconception_concept": "",
        }

    return {
        "turn_score": 6.4,
        "diagnosis_tag": "cognitive_misconception",
        "ai_feedback": "Bạn thể hiện có tự làm bài nhưng lập luận nhân quả chưa chặt ở tình huống biên; cần làm rõ đánh đổi giữa các chỉ số.",
        "socratic_counterexample": f"Phản ví dụ Socratic: Nếu ta giữ nguyên mô hình ở Trang {turn.citation_page} nhưng áp lên một tập mẫu cực đoan (95% thuộc một lớp), liệu kết luận hiện tại của bạn còn giữ nguyên tính đúng đắn không?",
        "misconception_concept": "Nhầm lẫn mối quan hệ nhân quả & điều kiện biên",
    }


def finalize_viva_session(db: Session, session: VivaSession, assignment: Assignment) -> VivaSession:
    """Aggregate all turns, rubric scores, anti-cheat risk, and generate Proof Card Code."""
    turns = session.turns
    scores = [t.turn_score for t in turns if t.turn_score is not None]
    avg_score = round(sum(scores) / len(scores), 1) if scores else 0.0

    # Determine dominant diagnosis
    tags = [t.diagnosis_tag for t in turns if t.diagnosis_tag]
    if session.anti_cheat_risk_score >= 60 or tags.count("surface_ai_copy") >= 2:
        diagnosis = DiagnosisLabel.surface_ai_copy
    elif tags.count("cognitive_misconception") >= 2 or (tags.count("cognitive_misconception") >= 1 and avg_score < 7.0):
        diagnosis = DiagnosisLabel.cognitive_misconception
    else:
        diagnosis = DiagnosisLabel.genuine_mastery

    # Build rubric breakdown
    rubric_defs = json.loads(assignment.rubric_json or "[]")
    rubric_scores = []
    for idx, r in enumerate(rubric_defs):
        t_score = scores[idx % len(scores)] if scores else avg_score
        rubric_scores.append({
            "criterion": r.get("criterion", f"Tiêu chí {idx+1}"),
            "weight": r.get("weight", 25),
            "score": round(t_score, 1),
            "evidence": turns[idx % len(turns)].ai_feedback if turns else "Đã tổng hợp từ phiên vấn đáp.",
        })

    # Collect misconceptions using real diagnosed concept names
    misconceptions = []
    for t in turns:
        if t.diagnosis_tag in ("cognitive_misconception", "surface_ai_copy"):
            concept_name = (t.misconception_concept or "").strip()
            if not concept_name:
                concept_name = (
                    "Trả lời thiếu gắn kết với bài nộp"
                    if t.diagnosis_tag == "surface_ai_copy"
                    else f"Ngộ nhận lập luận tại Trang {t.citation_page}"
                )
            misconceptions.append({
                "concept": concept_name,
                "severity": "high" if t.diagnosis_tag == "surface_ai_copy" else "medium",
                "note": t.ai_feedback or "Cần củng cố lập luận.",
                "turn_index": t.turn_index,
                "citation_page": t.citation_page,
            })

    summary_map = {
        DiagnosisLabel.genuine_mastery: f"Chứng thực làm chủ kiến thức (Điểm đề xuất {avg_score}/10). Sinh viên trả lời mạch lạc, xử lý tốt các câu hỏi bẻ lái giả định bám sát bài nộp.",
        DiagnosisLabel.cognitive_misconception: f"Tự làm bài nhưng có Ngộ nhận Tư duy (Điểm đề xuất {avg_score}/10). Không có dấu hiệu sao chép AI rỗng; hệ thống đã cấp phản ví dụ Socratic để sinh viên tự điều chỉnh.",
        DiagnosisLabel.surface_ai_copy: f"Cảnh báo Sao chép AI rỗng / Rủi ro liêm chính cao (Điểm đề xuất {avg_score}/10, Risk {session.anti_cheat_risk_score:.0f}/100). Đề nghị giảng viên hậu kiểm trực tiếp.",
    }

    session.overall_score = avg_score
    session.rubric_scores_json = json.dumps(rubric_scores, ensure_ascii=False)
    session.diagnosis_label = diagnosis
    session.misconceptions_json = json.dumps(misconceptions, ensure_ascii=False)
    session.summary_text = summary_map[diagnosis]
    session.status = SessionStatus.completed
    session.completed_at = datetime.now(timezone.utc)
    session.retention_delete_at = datetime.now(timezone.utc) + timedelta(days=30)
    if not session.proof_card_code:
        session.proof_card_code = f"VV-{datetime.now(timezone.utc).year}-{uuid.uuid4().hex[:6].upper()}"

    db.commit()
    db.refresh(session)
    return session


def rephrase_socratic_question(
    db: Session,
    session: VivaSession,
    turn: VivaTurn,
) -> str:
    """
    Fair pedagogy rephrase via AI Provider Adapter (logs to AIUsageLog).
    Keeps the exact citation_page and assessment goal while making wording clearer.
    """
    system_prompt = (
        "Bạn là Giám khảo Socratic VivaVerify AI. "
        "Hãy diễn đạt lại câu hỏi dưới đây bằng tiếng Việt rõ ràng, dễ hiểu hơn cho sinh viên "
        "nhưng GIỮ NGUYÊN số trang trích dẫn và mục tiêu kiểm tra hiểu sâu bản chất. "
        "Trả về JSON gồm đúng 1 trường: question_text (string, 2-3 câu)."
    )
    user_prompt = json.dumps({
        "original_question": turn.question_text,
        "citation_page": turn.citation_page,
        "citation_quote": turn.citation_quote,
        "question_type": turn.question_type,
    }, ensure_ascii=False)

    res = call_llm_json(
        db=db,
        operation="rephrase",
        system_prompt=system_prompt,
        user_prompt=user_prompt,
        session_id=session.id,
        organization_id=session.organization_id,
    )
    data = res.get("data")
    if data and data.get("question_text"):
        rephrased = str(data["question_text"]).strip()
        if not rephrased.startswith("[Diễn đạt dễ hiểu hơn"):
            rephrased = f"[Diễn đạt dễ hiểu hơn — Trang {turn.citation_page}] {rephrased}"
        return rephrased

    return (
        f"[Diễn đạt dễ hiểu hơn — Trang {turn.citation_page}] "
        f"Nói ngắn gọn theo ý hiểu của bạn về đoạn \"{turn.citation_quote[:120]}...\": "
        f"nếu một giả định quan trọng ở đây bị đảo ngược, kết quả sẽ thay đổi ra sao và tại sao?"
    )
