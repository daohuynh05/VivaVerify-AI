"""
TDD Security, Multi-Tenant Isolation, Idempotency & Edge-Case Test Suite (Vòng 1).
Covers all P0 requirements from docs/01-prd.md and docs/02-tech-spec.md.
"""

import io
import os
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.database import Base, get_db
from app.core.seed import seed_database
from app.core.config import settings
from app.main import app
from app.models.models import SystemSetting

SEC_TEST_DB = "./test_security_edges.db"
sec_engine = create_engine(f"sqlite:///{SEC_TEST_DB}", connect_args={"check_same_thread": False})
SecSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=sec_engine)


def override_db():
    db = SecSessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture(scope="module")
def sec_client():
    if os.path.exists(SEC_TEST_DB):
        os.remove(SEC_TEST_DB)
    Base.metadata.create_all(bind=sec_engine)
    db = SecSessionLocal()
    seed_database(db)
    s = db.query(SystemSetting).filter(SystemSetting.key == "ai_provider").first()
    if s:
        s.value = "fallback"
        db.commit()
    db.close()

    app.dependency_overrides[get_db] = override_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()
    sec_engine.dispose()
    if os.path.exists(SEC_TEST_DB):
        os.remove(SEC_TEST_DB)


def login_hdr(client: TestClient, email: str, password: str) -> dict:
    r = client.post("/api/auth/login", json={"email": email, "password": password})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def test_idor_blocks_student_from_other_student_session_and_rephrase(sec_client):
    # Register Student B
    r_reg = sec_client.post("/api/auth/register", json={
        "email": "student_b@test.vn",
        "full_name": "Sinh viên B",
        "password": "password123",
        "role": "student",
    })
    assert r_reg.status_code == 200
    stu_a = login_hdr(sec_client, "sinhvien@ptit.edu.vn", "sv123456")
    stu_b = login_hdr(sec_client, "student_b@test.vn", "password123")

    # Student A creates a session
    r_sess = sec_client.post("/api/viva/sessions", headers=stu_a, data={
        "assignment_id": "1",
        "mode": "mock",
        "pasted_text": "Báo cáo thực nghiệm mô hình XGBoost đạt F1 = 0.89 trên 50.000 mẫu dữ liệu viễn thông.",
    })
    assert r_sess.status_code == 200
    sess_a = r_sess.json()
    sid = sess_a["id"]
    turn_id = sess_a["turns"][0]["id"]

    # Student B MUST NOT view Student A's session (403)
    assert sec_client.get(f"/api/viva/sessions/{sid}", headers=stu_b).status_code == 403

    # Student B MUST NOT rephrase Student A's turn (403)
    assert sec_client.post(f"/api/viva/sessions/{sid}/rephrase/{turn_id}", headers=stu_b).status_code == 403


def test_multi_tenant_isolation_between_organizations(sec_client):
    # Org A: PTIT lecturer (seeded); Org B: newly registered HR org
    r_hr = sec_client.post("/api/auth/register", json={
        "email": "hr_org_b@corp.vn",
        "full_name": "HR Tổ chức B",
        "password": "password123",
        "role": "hr_recruiter",
        "organization_name": "Corp B Isolation Test",
    })
    assert r_hr.status_code == 200
    hr_b = login_hdr(sec_client, "hr_org_b@corp.vn", "password123")
    lec_a = login_hdr(sec_client, "giangvien@ptit.edu.vn", "gv123456")

    # Lecturer A creates an assignment in Org A
    r_a = sec_client.post("/api/assignments", headers=lec_a, json={
        "title": "Đồ án Nội bộ PTIT",
        "course_code": "PTIT99",
        "allow_mock": False,
    })
    assert r_a.status_code == 200
    asg_a = r_a.json()

    # HR B MUST NOT see Org A's assignment in GET /api/assignments
    list_b = sec_client.get("/api/assignments", headers=hr_b)
    assert list_b.status_code == 200
    ids_b = {a["id"] for a in list_b.json()}
    assert asg_a["id"] not in ids_b

    # HR B MUST NOT access Org A's analytics (403)
    assert sec_client.get(f"/api/assignments/{asg_a['id']}/analytics", headers=hr_b).status_code == 403

    # Student A creates & finishes a session in PTIT assignment 1 -> HR B MUST NOT review it (403)
    stu_a = login_hdr(sec_client, "sinhvien@ptit.edu.vn", "sv123456")
    my_sessions = sec_client.get("/api/viva/my-sessions", headers=stu_a).json()
    completed_ptit = [s for s in my_sessions if s["assignment_id"] == 1 and s["status"] in ("completed", "reviewed")]
    if completed_ptit:
        target_sid = completed_ptit[0]["id"]
        assert sec_client.post(f"/api/viva/sessions/{target_sid}/review", headers=hr_b, json={
            "lecturer_final_score": 1.0,
            "lecturer_comment": "Cross-tenant attack",
            "lecturer_approved": False,
        }).status_code == 403

    # Mock mode blocked when allow_mock is False (400)
    r_mock_blocked = sec_client.post("/api/viva/sessions", headers=stu_a, data={
        "assignment_id": str(asg_a["id"]),
        "mode": "mock",
        "pasted_text": "Nội dung thử mock bị khóa.",
    })
    assert r_mock_blocked.status_code == 400


def test_webhook_requires_valid_secret_and_is_idempotent(sec_client):
    stu_b = login_hdr(sec_client, "student_b@test.vn", "password123")
    plans = sec_client.get("/api/billing/plans").json()
    pack = [p for p in plans if p["code"] == "B2C_PACK_5"][0]

    inv = sec_client.post("/api/billing/checkout", headers=stu_b, json={"plan_id": pack["id"]}).json()
    code = inv["transfer_code"]

    # Missing secret -> 401
    r_no_sec = sec_client.post("/api/billing/webhook/sepay", json={
        "transfer_code": code,
        "amount_vnd": pack["price_vnd"],
    })
    assert r_no_sec.status_code == 401

    # Wrong secret -> 401
    r_wrong = sec_client.post("/api/billing/webhook/sepay", json={
        "transfer_code": code,
        "amount_vnd": pack["price_vnd"],
        "secret_token": "wrong-secret",
    })
    assert r_wrong.status_code == 401

    # Valid secret -> 200 paid
    me_before = sec_client.get("/api/auth/me", headers=stu_b).json()
    r_ok = sec_client.post(
        "/api/billing/webhook/sepay",
        headers={"X-Webhook-Secret": settings.WEBHOOK_SECRET},
        json={"transfer_code": code, "amount_vnd": pack["price_vnd"]},
    )
    assert r_ok.status_code == 200
    assert r_ok.json()["status"] == "paid"
    me_after1 = sec_client.get("/api/auth/me", headers=stu_b).json()
    assert me_after1["verified_quota_remaining"] == me_before["verified_quota_remaining"] + pack["verified_quota_grant"]

    # Replay webhook -> already_paid, quota MUST NOT double
    r_dup = sec_client.post(
        "/api/billing/webhook/sepay",
        headers={"X-Webhook-Secret": settings.WEBHOOK_SECRET},
        json={"transfer_code": code, "amount_vnd": pack["price_vnd"]},
    )
    assert r_dup.status_code == 200
    assert r_dup.json()["status"] == "already_paid"
    me_after2 = sec_client.get("/api/auth/me", headers=stu_b).json()
    assert me_after2["verified_quota_remaining"] == me_after1["verified_quota_remaining"]


def test_admin_cannot_reject_paid_tx_or_deactivate_self(sec_client):
    adm = login_hdr(sec_client, "admin@vivaverify.vn", "admin123")
    me_adm = sec_client.get("/api/auth/me", headers=adm).json()

    # Self-deactivation blocked (400)
    r_self = sec_client.patch(f"/api/admin/users/{me_adm['id']}", headers=adm, json={"is_active": False})
    assert r_self.status_code == 400

    # Rejecting already-paid transaction blocked (400)
    txs = sec_client.get("/api/admin/transactions", headers=adm).json()
    paid_tx = [t for t in txs if t["status"] == "paid"][0]
    r_rej = sec_client.post(f"/api/admin/transactions/{paid_tx['id']}/reject", headers=adm)
    assert r_rej.status_code == 400


def test_viva_consent_gate_duplicate_answer_409_upload_limits_and_misconception_heatmap(sec_client):
    stu_a = login_hdr(sec_client, "sinhvien@ptit.edu.vn", "sv123456")

    # Unsupported file extension -> 400
    r_ext = sec_client.post(
        "/api/viva/sessions",
        headers=stu_a,
        data={"assignment_id": "1", "mode": "mock"},
        files={"file": ("malware.exe", io.BytesIO(b"MZ12345"), "application/octet-stream")},
    )
    assert r_ext.status_code == 400

    # File larger than 10MB -> 413
    big_bytes = b"a" * (10 * 1024 * 1024 + 10)
    r_big = sec_client.post(
        "/api/viva/sessions",
        headers=stu_a,
        data={"assignment_id": "1", "mode": "mock"},
        files={"file": ("huge.txt", io.BytesIO(big_bytes), "text/plain")},
    )
    assert r_big.status_code == 413

    # Verified session requires consent_signed before answering (400)
    r_sess = sec_client.post("/api/viva/sessions", headers=stu_a, data={
        "assignment_id": "1",
        "mode": "verified",
        "pasted_text": "Bảng 1 (Trang 1): Mô hình đạt F1 = 0.89 với 50.000 mẫu dữ liệu và độ trễ 42ms.",
    })
    assert r_sess.status_code == 200
    sess = r_sess.json()
    sid = sess["id"]
    turn1_id = sess["turns"][0]["id"]

    r_no_consent = sec_client.post(f"/api/viva/sessions/{sid}/answer", headers=stu_a, json={
        "turn_id": turn1_id,
        "student_answer": "Vì em dùng SMOTE nên kết quả cải thiện rõ rệt trên tập kiểm thử.",
    })
    assert r_no_consent.status_code == 400

    # Sign consent + ProctoringAdapter metadata saved
    r_ekyc = sec_client.post(f"/api/viva/sessions/{sid}/ekyc", headers=stu_a, json={
        "consent_signed": True,
        "liveness_passed": True,
        "face_match_score": 0.96,
        "camera_available": True,
    })
    assert r_ekyc.status_code == 200
    assert r_ekyc.json()["proctoring_metadata"]["adapter"] == "browser_camera_consent_v1"

    # Submit Turn 1 answer -> 200
    r_ans1 = sec_client.post(f"/api/viva/sessions/{sid}/answer", headers=stu_a, json={
        "turn_id": turn1_id,
        "student_answer": "Em nghĩ mô hình chạy nhanh hơn thôi chứ chưa rõ đánh đổi lắm.",
    })
    assert r_ans1.status_code == 200
    t1 = r_ans1.json()["turns"][0]
    assert t1["misconception_concept"]  # Must store real misconception concept

    # Duplicate submission on same turn_id -> 409 Conflict!
    r_dup = sec_client.post(f"/api/viva/sessions/{sid}/answer", headers=stu_a, json={
        "turn_id": turn1_id,
        "student_answer": "Thử nộp lại lần hai.",
    })
    assert r_dup.status_code == 409


def test_public_proof_card_hides_sensitive_data(sec_client):
    stu_a = login_hdr(sec_client, "sinhvien@ptit.edu.vn", "sv123456")
    sessions = sec_client.get("/api/viva/my-sessions", headers=stu_a).json()
    with_code = [s for s in sessions if s.get("proof_card_code")]
    assert len(with_code) >= 1
    code = with_code[0]["proof_card_code"]

    r_pub = sec_client.get(f"/api/viva/proof/{code}")
    assert r_pub.status_code == 200
    body = r_pub.json()
    assert body["proof_card_code"] == code
    assert "document_text" not in body
    assert "student_email" not in body
    assert "claims" not in body
    assert "anti_cheat_flags" not in body
