from fastapi.testclient import TestClient
from app.main import app


def run_e2e():
    with TestClient(app) as client:
        # 1. Health
        assert client.get("/api/health").status_code == 200

        # 2. Admin login & overview
        adm = client.post(
            "/api/auth/login",
            json={"email": "admin@vivaverify.vn", "password": "admin123"},
        ).json()
        adm_hdr = {"Authorization": f"Bearer {adm['access_token']}"}
        ov = client.get("/api/admin/overview", headers=adm_hdr).json()
        assert ov["revenue"]["total_paid_vnd"] > 0
        assert ov["revenue"]["gross_margin_pct"] > 50

        # 3. Student login & full 4-turn Viva session
        stu = client.post(
            "/api/auth/login",
            json={"email": "sinhvien@ptit.edu.vn", "password": "sv123456"},
        ).json()
        stu_hdr = {"Authorization": f"Bearer {stu['access_token']}"}
        sess = client.post(
            "/api/viva/sessions",
            headers=stu_hdr,
            data={
                "assignment_id": "1",
                "mode": "verified",
                "group_role_description": "Xử lý SMOTE và XGBoost",
                "pasted_text": "Bảng 2 trang 4: XGBoost đạt Precision 0.87, Recall 0.91, F1 0.89 trên 50.000 mẫu viễn thông với độ trễ API 42ms.",
            },
        ).json()
        sid = sess["id"]
        assert len(sess["turns"]) == 1

        # eKYC + Consent
        sess = client.post(
            f"/api/viva/sessions/{sid}/ekyc",
            headers=stu_hdr,
            json={"consent_signed": True, "liveness_passed": True, "face_match_score": 0.98},
        ).json()
        assert sess["status"] == "in_progress"

        # Answer all 4 turns
        for _ in range(4):
            turn = [t for t in sess["turns"] if not t["student_answer"]][0]
            sess = client.post(
                f"/api/viva/sessions/{sid}/answer",
                headers=stu_hdr,
                json={
                    "turn_id": turn["id"],
                    "student_answer": "Vì chi phí voucher tăng gấp 3 lần nên em sẽ tăng ngưỡng threshold để tối ưu Precision và giảm False Positive, đồng thời kiểm chứng lại trên tập dữ liệu thực tế để tránh overfitting và data leakage.",
                    "response_latency_ms": 2200,
                    "audio_duration_sec": 15.0,
                    "anti_cheat_flags": [],
                },
            ).json()

        assert sess["status"] == "completed"
        assert sess["proof_card_code"].startswith("VV-")

        # Public Proof Card verification
        proof = client.get(f"/api/viva/proof/{sess['proof_card_code']}").json()
        assert proof["overall_score"] is not None and 0.0 <= proof["overall_score"] <= 10.0

        # 4. Lecturer Heatmap & 1-click Review
        lec = client.post(
            "/api/auth/login",
            json={"email": "giangvien@ptit.edu.vn", "password": "gv123456"},
        ).json()
        lec_hdr = {"Authorization": f"Bearer {lec['access_token']}"}
        ana = client.get("/api/assignments/1/analytics", headers=lec_hdr).json()
        assert len(ana["misconception_heatmap"]) >= 1
        rev = client.post(
            f"/api/viva/sessions/{sid}/review",
            headers=lec_hdr,
            json={
                "lecturer_final_score": 9.0,
                "lecturer_comment": "Đạt chuẩn!",
                "lecturer_approved": True,
            },
        ).json()
        assert rev["lecturer_approved"] is True

        # 5. VietQR Checkout -> Admin 1-click Approve -> Pro unlocked
        plans = client.get("/api/billing/plans").json()
        pro_plan = [p for p in plans if p["code"] == "B2C_STUDENT_PRO"][0]
        inv = client.post(
            "/api/billing/checkout",
            headers=stu_hdr,
            json={"plan_id": pro_plan["id"]},
        ).json()
        assert "img.vietqr.io" in inv["vietqr_url"]
        ap = client.post(
            f"/api/admin/transactions/{inv['transaction_id']}/approve",
            headers=adm_hdr,
        ).json()
        assert ap["status"] == "paid"
        me_after = client.get("/api/auth/me", headers=stu_hdr).json()
        assert me_after["is_pro"] is True

        print(
            "E2E_ALL_FLOWS_PASSED",
            f"ProofCard={sess['proof_card_code']}",
            f"RevenueVND={ov['revenue']['total_paid_vnd']}",
            f"GrossMargin={ov['revenue']['gross_margin_pct']}%",
        )


if __name__ == "__main__":
    run_e2e()
