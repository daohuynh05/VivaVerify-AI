"""
Comprehensive End-to-End & Feature Test Suite for VivaVerify AI SaaS.
Covers:
1. Health & Bootstrapping
2. Auth, Registration, Login, RBAC Enforcement, Account Locking
3. Assignments Creation, Access Codes, Cross-Viva Group config & Misconception Heatmap
4. Full Student Viva Flow (PDF/Text upload, Claim-Evidence Graph, ND 13 Consent + eKYC,
   Rephrase 1x Guardrail, Anti-Cheat Telemetry & Risk Scoring, Socratic Evaluation,
   Proof Card Public Lookup, Lecturer 1-Click Human-in-the-Loop Approval)
5. Monetization & Quota Enforcement (402 Payment Required when out of quota,
   VietQR Checkout generation, SePay Webhook auto-activation, Admin Approve & Reject)
6. Super Admin Control Tower (KPI Overview & Gross Margin, Multi-Tenant Org CRUD,
   User Management, Dynamic Plan Creation, Live AI Provider Switcher, AI Logs, Audit Logs,
   ND 13/2023/ND-CP Data Retention Purge)
7. Live Gemini API Integration Test (runs when GEMINI_API_KEY is present)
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

TEST_DB_PATH = "./test_suite_vivaverify.db"
TEST_DATABASE_URL = f"sqlite:///{TEST_DB_PATH}"

test_engine = create_engine(TEST_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture(scope="module")
def client():
    if os.path.exists(TEST_DB_PATH):
        os.remove(TEST_DB_PATH)

    Base.metadata.create_all(bind=test_engine)
    db = TestingSessionLocal()
    seed_database(db)
    # Use deterministic fallback during fast functional suite (live Gemini is tested separately)
    from app.models.models import SystemSetting
    s = db.query(SystemSetting).filter(SystemSetting.key == "ai_provider").first()
    if s:
        s.value = "fallback"
        db.commit()
    db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()
    test_engine.dispose()
    if os.path.exists(TEST_DB_PATH):
        os.remove(TEST_DB_PATH)


def auth_header(client: TestClient, email: str, password: str) -> dict:
    r = client.post("/api/auth/login", json={"email": email, "password": password})
    assert r.status_code == 200, f"Login failed for {email}: {r.text}"
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


# ---------------------------------------------------------------------------
# 1. HEALTH & AUTH / RBAC TESTS
# ---------------------------------------------------------------------------
def test_health(client):
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_login_invalid_credentials(client):
    r = client.post("/api/auth/login", json={"email": "admin@vivaverify.vn", "password": "wrongpassword"})
    assert r.status_code == 401


def test_register_new_student_and_duplicate_blocked(client):
    payload = {
        "email": "newstudent@test.vn",
        "full_name": "Nguyễn Thị Kiểm Thử",
        "password": "password123",
        "role": "student",
        "student_code": "B22TEST01",
    }
    r = client.post("/api/auth/register", json=payload)
    assert r.status_code == 200
    data = r.json()
    assert data["user"]["role"] == "student"
    assert data["user"]["mock_quota_remaining"] == 5
    assert data["user"]["verified_quota_remaining"] == 2

    # Duplicate email must fail with 400
    r2 = client.post("/api/auth/register", json=payload)
    assert r2.status_code == 400


def test_register_hr_creates_new_org(client):
    r = client.post("/api/auth/register", json={
        "email": "recruiter@newcorp.vn",
        "full_name": "Trần HR",
        "password": "password123",
        "role": "hr_recruiter",
        "organization_name": "NewCorp Tech VN",
    })
    assert r.status_code == 200
    assert r.json()["user"]["organization_name"] == "NewCorp Tech VN"
    assert r.json()["user"]["role"] == "hr_recruiter"


def test_rbac_blocks_student_from_admin_and_lecturer(client):
    stu_hdr = auth_header(client, "sinhvien@ptit.edu.vn", "sv123456")
    assert client.get("/api/admin/overview", headers=stu_hdr).status_code == 403
    assert client.get("/api/assignments/1/analytics", headers=stu_hdr).status_code == 403
    assert client.post("/api/assignments", headers=stu_hdr, json={
        "title": "Hack Assignment",
        "course_code": "HACK101",
    }).status_code == 403


# ---------------------------------------------------------------------------
# 2. ASSIGNMENTS & LECTURER ANALYTICS
# ---------------------------------------------------------------------------
def test_lecturer_create_assignment_and_view_heatmap(client):
    lec_hdr = auth_header(client, "giangvien@ptit.edu.vn", "gv123456")
    r = client.post("/api/assignments", headers=lec_hdr, json={
        "title": "Đồ án Hệ phân tán Microservices",
        "course_code": "INT4401",
        "description": "Bảo vệ kiến trúc Event-driven và xử lý lỗi mạng",
        "assignment_type": "group_project",
        "max_questions": 4,
        "time_limit_minutes": 5,
        "is_group": True,
    })
    assert r.status_code == 200
    created = r.json()
    assert created["is_group"] is True
    assert created["access_code"].startswith("INT440")

    # Seeded assignment 1 must have rich heatmap & 3 pre-seeded sessions
    ana = client.get("/api/assignments/1/analytics", headers=lec_hdr)
    assert ana.status_code == 200
    body = ana.json()
    assert len(body["sessions"]) >= 3
    assert len(body["misconception_heatmap"]) >= 1
    assert body["diagnosis_breakdown"]["genuine_mastery"] >= 1
    assert body["diagnosis_breakdown"]["cognitive_misconception"] >= 1
    assert body["diagnosis_breakdown"]["surface_ai_copy"] >= 1


# ---------------------------------------------------------------------------
# 3. FULL STUDENT VIVA FLOW, REPHRASE, ANTI-CHEAT & PROOF CARD
# ---------------------------------------------------------------------------
def test_student_viva_end_to_end_with_file_rephrase_and_anticheat(client):
    stu_hdr = auth_header(client, "sinhvien@ptit.edu.vn", "sv123456")

    # Upload a markdown/text report file (simulating document upload)
    report_content = (
        "Báo cáo Thực nghiệm Hệ thống Thanh toán Chịu tải cao.\n"
        "Bảng 1 (Trang 1): Khi áp dụng Redis Cache kết hợp Idempotency Key, độ trễ P95 giảm từ 320ms xuống 38ms trên 5.000 RPS.\n"
        "Mục 3 (Trang 2): Nhóm sử dụng PostgreSQL với mức cô lập Serializable cho bảng giao dịch nhằm chống double-spending.\n"
        "Mục 4 (Trang 3): Chi phí hạ tầng Cloud dự kiến là 12 triệu VNĐ/tháng cho 1 triệu giao dịch."
    ).encode("utf-8")

    r_create = client.post(
        "/api/viva/sessions",
        headers=stu_hdr,
        data={
            "assignment_id": "1",
            "mode": "verified",
            "group_role_description": "Thiết kế Idempotency Key và Redis Cache",
        },
        files={"file": ("BaoCao_HePhanTan.md", io.BytesIO(report_content), "text/markdown")},
    )
    assert r_create.status_code == 200, r_create.text
    sess = r_create.json()
    sid = sess["id"]
    assert sess["status"] == "uploaded"
    assert len(sess["claims"]) >= 1
    assert len(sess["turns"]) == 1
    turn1_id = sess["turns"][0]["id"]

    # eKYC + ND 13 Consent
    r_ekyc = client.post(f"/api/viva/sessions/{sid}/ekyc", headers=stu_hdr, json={
        "consent_signed": True,
        "liveness_passed": True,
        "face_match_score": 0.985,
    })
    assert r_ekyc.status_code == 200
    assert r_ekyc.json()["status"] == "in_progress"
    assert r_ekyc.json()["ekyc_verified"] is True

    # Fair Pedagogy: Rephrase allowed ONCE per question, second attempt returns 400
    r_rep1 = client.post(f"/api/viva/sessions/{sid}/rephrase/{turn1_id}", headers=stu_hdr)
    assert r_rep1.status_code == 200
    assert "[Diễn đạt dễ hiểu hơn" in r_rep1.json()["turns"][0]["question_text"]

    r_rep2 = client.post(f"/api/viva/sessions/{sid}/rephrase/{turn1_id}", headers=stu_hdr)
    assert r_rep2.status_code == 400

    # Answer Turn 1 with a tab-switch anti-cheat flag -> risk must increase
    sess = client.post(f"/api/viva/sessions/{sid}/answer", headers=stu_hdr, json={
        "turn_id": turn1_id,
        "student_answer": "Vì hệ thống cần chịu 5.000 RPS và giảm độ trễ từ 320ms xuống 38ms nên em dùng Redis Cache kết hợp Idempotency Key để tránh xử lý trùng lặp giao dịch khi client retry.",
        "response_latency_ms": 2100,
        "audio_duration_sec": 14.0,
        "anti_cheat_flags": [
            {"type": "tab_switch", "detail": "Rời tab 1 lần", "severity": "medium"}
        ],
    }).json()
    assert sess["anti_cheat_risk_score"] == 12.0
    assert len(sess["turns"]) == 2

    # Answer remaining 3 turns cleanly
    answers = [
        "Nếu chi phí hạ tầng tăng gấp 3 lần hoặc Redis bị sập thì hệ thống sẽ fallback sang đọc replica của PostgreSQL và bật rate limiting để bảo vệ cơ sở dữ liệu chính.",
        "Em sẽ thiết kế kịch bản stress test bằng k6 gửi đồng thời 200 request trùng Idempotency Key trong 15 phút để kiểm chứng không xảy ra double-spending.",
        "Phần Redis của em truyền payload JSON gồm order_id và idempotency_key sang dịch vụ kế toán của bạn B qua Kafka; nếu lệch schema sẽ bị chặn ngay bằng Pydantic validation.",
    ]
    for ans in answers:
        unanswered = [t for t in sess["turns"] if not t["student_answer"]]
        assert len(unanswered) == 1
        sess = client.post(f"/api/viva/sessions/{sid}/answer", headers=stu_hdr, json={
            "turn_id": unanswered[0]["id"],
            "student_answer": ans,
            "response_latency_ms": 1900,
            "audio_duration_sec": 13.0,
            "anti_cheat_flags": [],
        }).json()

    assert sess["status"] == "completed"
    assert sess["proof_card_code"].startswith("VV-")
    assert sess["overall_score"] >= 7.0
    assert sess["diagnosis_label"] == "genuine_mastery"

    # Public Proof Card verification (no auth header required!)
    pub = client.get(f"/api/viva/proof/{sess['proof_card_code']}")
    assert pub.status_code == 200
    assert pub.json()["student_code"] == "B22DCCN108"

    # Lecturer 1-Click Human-in-the-Loop Approval
    lec_hdr = auth_header(client, "giangvien@ptit.edu.vn", "gv123456")
    rev = client.post(f"/api/viva/sessions/{sid}/review", headers=lec_hdr, json={
        "lecturer_final_score": 9.2,
        "lecturer_comment": "Hiểu sâu bản chất hệ thống phân tán.",
        "lecturer_approved": True,
    })
    assert rev.status_code == 200
    assert rev.json()["lecturer_approved"] is True
    assert rev.json()["lecturer_final_score"] == 9.2


def test_mock_mode_quota_enforcement_returns_402(client):
    """Ensure monetization gate returns 402 Payment Required when user has 0 Mock quota."""
    adm_hdr = auth_header(client, "admin@vivaverify.vn", "admin123")
    stu_hdr = auth_header(client, "newstudent@test.vn", "password123")
    me = client.get("/api/auth/me", headers=stu_hdr).json()

    # Set student's mock quota to 0 and is_pro=False via Admin
    client.patch(f"/api/admin/users/{me['id']}", headers=adm_hdr, json={
        "mock_quota_remaining": 0,
        "is_pro": False,
    })

    r = client.post("/api/viva/sessions", headers=stu_hdr, data={
        "assignment_id": "1",
        "mode": "mock",
        "pasted_text": "Báo cáo thử nghiệm vượt hạn mức Mock Viva miễn phí.",
    })
    assert r.status_code == 402


# ---------------------------------------------------------------------------
# 4. MONETIZATION: VIETQR CHECKOUT, SEPAY WEBHOOK & ADMIN APPROVAL
# ---------------------------------------------------------------------------
def test_vietqr_checkout_and_sepay_webhook_auto_unlocks_pro(client):
    stu_hdr = auth_header(client, "newstudent@test.vn", "password123")
    plans = client.get("/api/billing/plans").json()
    assert len(plans) >= 5
    pro_plan = [p for p in plans if p["code"] == "B2C_STUDENT_PRO"][0]

    # Create VietQR checkout invoice
    inv = client.post("/api/billing/checkout", headers=stu_hdr, json={
        "plan_id": pro_plan["id"],
        "payment_method": "vietqr",
    })
    assert inv.status_code == 200
    inv_data = inv.json()
    assert "img.vietqr.io" in inv_data["vietqr_url"]
    assert inv_data["status"] == "pending"

    # Underpayment on webhook must fail (400) when secret is valid
    wh_hdr = {"X-Webhook-Secret": settings.WEBHOOK_SECRET}
    r_bad = client.post("/api/billing/webhook/sepay", headers=wh_hdr, json={
        "transfer_code": inv_data["transfer_code"],
        "amount_vnd": 1000,
    })
    assert r_bad.status_code == 400

    # Exact payment on SePay webhook automatically marks paid & upgrades student to Pro!
    r_ok = client.post("/api/billing/webhook/sepay", headers=wh_hdr, json={
        "transfer_code": inv_data["transfer_code"],
        "amount_vnd": pro_plan["price_vnd"],
    })
    assert r_ok.status_code == 200
    assert r_ok.json()["status"] == "paid"

    me = client.get("/api/auth/me", headers=stu_hdr).json()
    assert me["is_pro"] is True
    assert me["mock_quota_remaining"] >= 999


def test_admin_manual_approve_and_reject_transactions(client):
    stu_hdr = auth_header(client, "sinhvien@ptit.edu.vn", "sv123456")
    adm_hdr = auth_header(client, "admin@vivaverify.vn", "admin123")
    plans = client.get("/api/billing/plans").json()
    pack_plan = [p for p in plans if p["code"] == "B2C_PACK_5"][0]

    inv1 = client.post("/api/billing/checkout", headers=stu_hdr, json={"plan_id": pack_plan["id"]}).json()
    inv2 = client.post("/api/billing/checkout", headers=stu_hdr, json={"plan_id": pack_plan["id"]}).json()

    # Approve inv1
    ap = client.post(f"/api/admin/transactions/{inv1['transaction_id']}/approve", headers=adm_hdr)
    assert ap.status_code == 200 and ap.json()["status"] == "paid"

    # Reject inv2
    rj = client.post(f"/api/admin/transactions/{inv2['transaction_id']}/reject", headers=adm_hdr)
    assert rj.status_code == 200 and rj.json()["status"] == "rejected"


# ---------------------------------------------------------------------------
# 5. SUPER ADMIN CONTROL TOWER & COMPLIANCE
# ---------------------------------------------------------------------------
def test_super_admin_full_governance_controls(client):
    adm_hdr = auth_header(client, "admin@vivaverify.vn", "admin123")

    # Overview KPIs
    ov = client.get("/api/admin/overview", headers=adm_hdr).json()
    assert ov["revenue"]["total_paid_vnd"] > 400_000_000
    assert ov["revenue"]["gross_margin_pct"] > 60.0
    assert ov["ai_health"]["total_api_calls"] >= 5

    # Create & Suspend Multi-Tenant Organization
    org = client.post("/api/admin/organizations", headers=adm_hdr, json={
        "name": "Đại học Bách Khoa Hà Nội (HUST)",
        "org_type": "edu_university",
        "plan_name": "Campus Annual License",
        "verified_quota_total": 4000,
        "monthly_fee_vnd": 28000000,
    }).json()
    assert "id" in org

    upd = client.patch(f"/api/admin/organizations/{org['id']}", headers=adm_hdr, json={
        "name": "Đại học Bách Khoa Hà Nội (HUST)",
        "org_type": "edu_university",
        "plan_name": "Campus Annual License",
        "verified_quota_total": 5000,
        "monthly_fee_vnd": 30000000,
        "is_active": False,
    })
    assert upd.status_code == 200

    # Lock & Unlock a user account
    users = client.get("/api/admin/users", headers=adm_hdr).json()
    target = [u for u in users if u["email"] == "hoang.le@ptit.edu.vn"][0]
    client.patch(f"/api/admin/users/{target['id']}", headers=adm_hdr, json={"is_active": False})
    r_locked = client.post("/api/auth/login", json={"email": "hoang.le@ptit.edu.vn", "password": "sv123456"})
    assert r_locked.status_code == 403
    client.patch(f"/api/admin/users/{target['id']}", headers=adm_hdr, json={"is_active": True})

    # Update System Settings (VietQR & AI provider)
    st = client.patch("/api/admin/settings", headers=adm_hdr, json={
        "settings": {"vietqr_bank_id": "VCB", "retention_days": "14"}
    })
    assert st.status_code == 200

    # Compliance ND 13 purge + AI Logs + Audit Logs
    purge = client.post("/api/admin/compliance/purge-expired", headers=adm_hdr)
    assert purge.status_code == 200
    assert len(client.get("/api/admin/ai-logs", headers=adm_hdr).json()) >= 1
    assert len(client.get("/api/admin/audit-logs", headers=adm_hdr).json()) >= 1


# ---------------------------------------------------------------------------
# 6. LIVE GEMINI API ADAPTER VERIFICATION (if GEMINI_API_KEY is configured)
# ---------------------------------------------------------------------------
@pytest.mark.skipif(not settings.GEMINI_API_KEY, reason="GEMINI_API_KEY not set")
def test_live_gemini_adapter_generates_grounded_question(client):
    adm_hdr = auth_header(client, "admin@vivaverify.vn", "admin123")
    stu_hdr = auth_header(client, "sinhvien@ptit.edu.vn", "sv123456")

    # Switch active provider to Gemini live
    r_set = client.patch("/api/admin/settings", headers=adm_hdr, json={
        "settings": {"ai_provider": "gemini"}
    })
    assert r_set.status_code == 200
    assert r_set.json()["active_resolved_provider"] == "gemini"

    r_sess = client.post("/api/viva/sessions", headers=stu_hdr, data={
        "assignment_id": "1",
        "mode": "mock",
        "pasted_text": "Trang 2, Bảng 1: Nhóm dùng mô hình XGBoost dự đoán nợ xấu trên 20.000 hồ sơ đạt Recall = 0.88, Precision = 0.81 và tốc độ xử lý 35ms/hồ sơ.",
    })
    assert r_sess.status_code == 200
    sess = r_sess.json()
    assert sess["ai_provider_used"] == "gemini"
    assert len(sess["turns"][0]["question_text"]) > 20
    assert sess["turns"][0]["citation_page"] == 1

    # Restore auto setting
    client.patch("/api/admin/settings", headers=adm_hdr, json={"settings": {"ai_provider": "auto"}})
