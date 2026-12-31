import json
from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.models.models import (
    Organization,
    OrgType,
    User,
    UserRole,
    PricingPlan,
    Transaction,
    TransactionStatus,
    Assignment,
    VivaSession,
    VivaMode,
    SessionStatus,
    DiagnosisLabel,
    VivaTurn,
    AIUsageLog,
    SystemSetting,
    AuditLog,
)


def seed_database(db: Session):
    if db.query(User).first():
        return

    now = datetime.now(timezone.utc)

    # 1. System Settings
    default_settings = [
        ("ai_provider", "auto"),
        ("gemini_model", "gemini-2.5-flash"),
        ("openai_model", "gpt-4o-mini"),
        ("vietqr_bank_id", "MB"),
        ("vietqr_account_no", "0388999988"),
        ("vietqr_account_name", "CONG TY CO PHAN VIVAVERIFY AI"),
        ("retention_days", "30"),
        ("maintenance_mode", "false"),
    ]
    for k, v in default_settings:
        db.add(SystemSetting(key=k, value=v))

    # 2. Organizations (Multi-tenant: Edu, HR, B2C Public)
    org_ptit = Organization(
        name="Học viện Công nghệ Bưu chính Viễn thông (PTIT)",
        slug="ptit-edu",
        org_type=OrgType.edu_university,
        plan_name="Campus Annual License",
        verified_quota_total=5000,
        verified_quota_used=1240,
        monthly_fee_vnd=32000000,
        lti_client_id="lti_ptit_vnedu_2026",
        is_active=True,
    )
    org_neu = Organization(
        name="Đại học Kinh tế Quốc dân (NEU)",
        slug="neu-edu",
        org_type=OrgType.edu_university,
        plan_name="Faculty Pro License",
        verified_quota_total=2000,
        verified_quota_used=680,
        monthly_fee_vnd=15000000,
        lti_client_id="lti_neu_lms_2026",
        is_active=True,
    )
    org_hr = Organization(
        name="FPT Software Talent Acquisition (HR Tech)",
        slug="fsoft-hr",
        org_type=OrgType.hr_enterprise,
        plan_name="HR Tech Pay-Per-Use",
        verified_quota_total=400,
        verified_quota_used=148,
        monthly_fee_vnd=10000000,
        is_active=True,
    )
    org_b2c = Organization(
        name="Cộng đồng Sinh viên & Ứng viên Tự do (B2C)",
        slug="b2c-public",
        org_type=OrgType.b2c_public,
        plan_name="Freemium / Pro",
        verified_quota_total=999999,
        verified_quota_used=312,
        monthly_fee_vnd=0,
        is_active=True,
    )
    db.add_all([org_ptit, org_neu, org_hr, org_b2c])
    db.flush()

    # 3. Pricing Plans (All 3 Monetization Models)
    plans = [
        PricingPlan(
            code="B2C_STUDENT_PRO",
            name="Sinh viên Pro — Luyện Mock Viva Không Giới Hạn",
            segment="b2c_student",
            price_vnd=99000,
            billing_cycle="monthly",
            verified_quota_grant=2,
            mock_quota_grant=999,
            features_json=json.dumps([
                "Không giới hạn lượt luyện Mock Viva Socratic bằng giọng nói",
                "Chẩn đoán Ngộ nhận Tư duy & Phản ví dụ 60 giây tức thì",
                "Tặng 2 lượt thi Verified Viva xuất Chứng thư chia sẻ CV",
                "Chấm trước báo cáo đồ án & gợi ý lỗ hổng lập luận",
            ], ensure_ascii=False),
        ),
        PricingPlan(
            code="B2C_PACK_5",
            name="Gói Credit Lẻ — 5 Lượt Xác thực Chứng thư",
            segment="b2c_student",
            price_vnd=120000,
            billing_cycle="one_time",
            verified_quota_grant=5,
            mock_quota_grant=20,
            features_json=json.dumps([
                "5 lượt Verified Viva kèm Chứng thư Proof Card có mã QR",
                "20 lượt luyện Mock Viva trước khi thi thật",
                "Không hết hạn trong 12 tháng",
            ], ensure_ascii=False),
        ),
        PricingPlan(
            code="B2B_HR_100",
            name="Doanh nghiệp HR Tech — 100 Lượt Sàng lọc Ứng viên",
            segment="b2b_hr",
            price_vnd=2500000,
            billing_cycle="per_use",
            verified_quota_grant=100,
            mock_quota_grant=50,
            features_json=json.dumps([
                "25.000đ / lượt xác thực Portfolio / Take-home Assignment",
                "Chống thi hộ eKYC + SmartVision + Độ trễ âm học",
                "Chứng thư năng lực kèm 30s Audio Highlight cho Hiring Manager",
                "Tích hợp Webhook ATS & xuất báo cáo PDF",
            ], ensure_ascii=False),
        ),
        PricingPlan(
            code="B2B_EDU_FACULTY",
            name="Khoa / Trường Đại học — Gói Học kỳ (500 SV)",
            segment="b2b_edu",
            price_vnd=22500000,
            billing_cycle="semester",
            verified_quota_grant=2000,
            mock_quota_grant=10000,
            features_json=json.dumps([
                "45.000đ / SV / học kỳ — gồm Mock không giới hạn + 4 Verified Viva",
                "Cross-Viva Đồ án Nhóm phát hiện 'ăn theo / gánh team'",
                "Bản đồ Ngộ nhận Tập thể (Class Misconception Heatmap)",
                "Tích hợp LTI 1.3 (Moodle / Canvas / VNPT vnEdu) & SLA 99.9%",
            ], ensure_ascii=False),
        ),
        PricingPlan(
            code="B2B_EDU_CAMPUS",
            name="Toàn Trường (Campus Annual) — 5.000 Sinh viên",
            segment="b2b_edu",
            price_vnd=380000000,
            billing_cycle="yearly",
            verified_quota_grant=20000,
            mock_quota_grant=100000,
            features_json=json.dumps([
                "Triển khai riêng trên hạ tầng Sovereign VNPT Cloud (NĐ 13/2023)",
                "Không giới hạn Giảng viên & Lớp học phần",
                "Tùy biến Rubric chuẩn kiểm định AUN-QA / ABET",
                "Hỗ trợ kỹ thuật 24/7 & đồng bộ vnEdu SSO",
            ], ensure_ascii=False),
        ),
    ]
    db.add_all(plans)
    db.flush()

    # 4. Users across all roles (Demo credentials clearly documented)
    admin = User(
        email="admin@vivaverify.vn",
        full_name="Nguyễn Hà Phúc (Super Admin)",
        hashed_password=hash_password("admin123"),
        role=UserRole.super_admin,
        organization_id=org_ptit.id,
        mock_quota_remaining=999,
        verified_quota_remaining=999,
        is_pro=True,
    )
    lecturer = User(
        email="giangvien@ptit.edu.vn",
        full_name="TS. Trần Minh Quân (Giảng viên CNTT)",
        hashed_password=hash_password("gv123456"),
        role=UserRole.lecturer,
        organization_id=org_ptit.id,
        mock_quota_remaining=100,
        verified_quota_remaining=100,
    )
    hr_user = User(
        email="hr@fsoft.com.vn",
        full_name="Lê Thu Hà (Tech Recruiter)",
        hashed_password=hash_password("hr123456"),
        role=UserRole.hr_recruiter,
        organization_id=org_hr.id,
        mock_quota_remaining=50,
        verified_quota_remaining=250,
    )
    student1 = User(
        email="sinhvien@ptit.edu.vn",
        full_name="Phạm Anh Tuấn",
        hashed_password=hash_password("sv123456"),
        role=UserRole.student,
        student_code="B22DCCN108",
        organization_id=org_ptit.id,
        mock_quota_remaining=15,
        verified_quota_remaining=4,
    )
    student2 = User(
        email="linh.nguyen@ptit.edu.vn",
        full_name="Nguyễn Khánh Linh",
        hashed_password=hash_password("sv123456"),
        role=UserRole.student,
        student_code="B22DCCN214",
        organization_id=org_ptit.id,
        mock_quota_remaining=10,
        verified_quota_remaining=4,
    )
    student3 = User(
        email="hoang.le@ptit.edu.vn",
        full_name="Lê Minh Hoàng",
        hashed_password=hash_password("sv123456"),
        role=UserRole.student,
        student_code="B22DCCN305",
        organization_id=org_ptit.id,
        mock_quota_remaining=5,
        verified_quota_remaining=2,
    )
    db.add_all([admin, lecturer, hr_user, student1, student2, student3])
    db.flush()

    # 5. Assignments (Academic, Group Project, HR Take-home)
    default_rubric = [
        {"criterion": "Làm chủ số liệu & thực nghiệm trong bài nộp", "weight": 30},
        {"criterion": "Tư duy phản biện khi bẻ lái giả định (Counterfactual)", "weight": 35},
        {"criterion": "Hiểu bản chất khái niệm & kiến trúc hệ thống", "weight": 25},
        {"criterion": "Tính trung thực & khớp vai trò đóng góp nhóm", "weight": 10},
    ]
    a1 = Assignment(
        title="Đồ án Học máy Ứng dụng: Dự báo Rời bỏ Khách hàng (Churn Prediction)",
        course_code="INT1450-ML",
        description="Sinh viên nộp báo cáo PDF (kèm bảng chỉ số Precision/Recall/F1, quy trình xử lý mất cân bằng dữ liệu SMOTE và kiến trúc triển khai) sau đó tham gia vấn đáp Socratic 5 phút.",
        assignment_type="group_project",
        rubric_json=json.dumps(default_rubric, ensure_ascii=False),
        max_questions=4,
        time_limit_minutes=5,
        allow_mock=True,
        is_group=True,
        access_code="PTIT-ML26",
        organization_id=org_ptit.id,
        created_by_id=lecturer.id,
    )
    a2 = Assignment(
        title="Tiểu luận Tài chính Doanh nghiệp: Định giá DCF & Phân tích Rủi ro",
        course_code="FIN302-NEU",
        description="Bảo vệ các giả định WACC, tốc độ tăng trưởng dài hạn (Terminal Growth) và phân tích độ nhạy trong báo cáo định giá cổ phiếu.",
        assignment_type="academic_project",
        rubric_json=json.dumps(default_rubric, ensure_ascii=False),
        max_questions=4,
        time_limit_minutes=5,
        allow_mock=True,
        is_group=False,
        access_code="NEU-FIN26",
        organization_id=org_neu.id,
        created_by_id=lecturer.id,
    )
    a3 = Assignment(
        title="HR Tech Screening: Xác thực Portfolio & Take-Home Backend Engineer",
        course_code="FSOFT-BE-2026",
        description="Ứng viên nộp tài liệu thiết kế hệ thống (System Design PDF / README) bài test xây dựng hệ thống thanh toán chịu tải cao và bảo vệ trực tiếp trong 5 phút.",
        assignment_type="hr_takehome",
        rubric_json=json.dumps([
            {"criterion": "Hiểu sâu kiến trúc & đánh đổi kỹ thuật (Trade-offs)", "weight": 40},
            {"criterion": "Xử lý tình huống đột biến tải & lỗi hệ thống (Counterfactual)", "weight": 35},
            {"criterion": "Tự viết code & hiểu rõ dữ liệu thực tế", "weight": 25},
        ], ensure_ascii=False),
        max_questions=4,
        time_limit_minutes=5,
        allow_mock=True,
        is_group=False,
        access_code="FSOFT-BE26",
        organization_id=org_hr.id,
        created_by_id=hr_user.id,
    )
    db.add_all([a1, a2, a3])
    db.flush()

    # 6. Pre-seeded realistic completed Viva Sessions (for Lecturer Proof Card & Misconception Heatmap!)
    s1 = VivaSession(
        assignment_id=a1.id,
        student_id=student1.id,
        organization_id=org_ptit.id,
        mode=VivaMode.verified,
        status=SessionStatus.reviewed,
        document_filename="BaoCao_ChurnPrediction_Nhom04.pdf",
        document_text="Báo cáo sử dụng XGBoost đạt F1-score 0.89 trên tập 50.000 khách hàng viễn thông, áp dụng SMOTE trước khi chia train/test...",
        claim_evidence_json=json.dumps([
            {"chunk_id": "C1", "page_num": 4, "claim": "Mô hình XGBoost đạt F1 = 0.89, Recall = 0.91 sau khi cân bằng dữ liệu bằng SMOTE.", "quote": "Bảng 2 (Trang 4): XGBoost + SMOTE đạt Precision 0.87, Recall 0.91, F1 0.89."},
            {"chunk_id": "C2", "page_num": 6, "claim": "Độ trễ suy luận API trung bình là 42ms trên CPU 4 vCPU.", "quote": "Mục 4.2 (Trang 6): Thời gian phản hồi P95 đo được là 42ms khi batch_size = 1."},
        ], ensure_ascii=False),
        group_role_description="Phụ trách tiền xử lý dữ liệu và huấn luyện mô hình XGBoost.",
        consent_signed=True,
        ekyc_verified=True,
        ekyc_score=0.982,
        anti_cheat_risk_score=6.0,
        anti_cheat_flags_json=json.dumps([], ensure_ascii=False),
        ai_provider_used="gemini",
        overall_score=8.7,
        rubric_scores_json=json.dumps([
            {"criterion": "Làm chủ số liệu & thực nghiệm trong bài nộp", "score": 9.0, "evidence": "Giải thích chính xác lý do chọn Recall làm chỉ số ưu tiên cho bài toán Churn."},
            {"criterion": "Tư duy phản biện khi bẻ lái giả định (Counterfactual)", "score": 8.5, "evidence": "Đề xuất được phương án hạ ngưỡng threshold và dùng class_weight khi bỏ SMOTE."},
            {"criterion": "Hiểu bản chất khái niệm & kiến trúc hệ thống", "score": 8.5, "evidence": "Phân biệt rõ data leakage nhưng hơi lúng túng ở bước cross-validation."},
            {"criterion": "Tính trung thực & khớp vai trò đóng góp nhóm", "score": 9.0, "evidence": "Trả lời trôi chảy phần giao tiếp dữ liệu sang API của thành viên B."},
        ], ensure_ascii=False),
        diagnosis_label=DiagnosisLabel.genuine_mastery,
        misconceptions_json=json.dumps([
            {"concept": "SMOTE & Data Leakage trong Cross-Validation", "severity": "low", "note": "Cần đặt SMOTE bên trong từng fold của Pipeline."}
        ], ensure_ascii=False),
        summary_text="Sinh viên làm chủ tốt bài đồ án, phản xạ tự nhiên (trung bình 1.9s), hiểu bản chất đánh đổi Precision-Recall khi bị bẻ lái giả định chi phí giữ chân khách hàng.",
        proof_card_code="VV-2026-PTIT-8841",
        lecturer_approved=True,
        lecturer_final_score=8.8,
        lecturer_comment="Làm thật, tư duy phản biện tốt. Đã duyệt điểm chính thức.",
        created_at=now - timedelta(days=2),
        completed_at=now - timedelta(days=2, hours=-1),
    )

    s2 = VivaSession(
        assignment_id=a1.id,
        student_id=student2.id,
        organization_id=org_ptit.id,
        mode=VivaMode.verified,
        status=SessionStatus.completed,
        document_filename="BaoCao_Churn_KhanhLinh.pdf",
        document_text="Áp dụng Random Forest và SMOTE trên toàn bộ tập dữ liệu 50.000 dòng đạt Accuracy 94.2%...",
        claim_evidence_json=json.dumps([
            {"chunk_id": "C1", "page_num": 3, "claim": "Áp dụng SMOTE trên toàn bộ dữ liệu trước khi chia 80/20 đạt Accuracy 94.2%.", "quote": "Trang 3: Nhóm chạy SMOTE trên 50.000 mẫu để cân bằng 50-50 rồi mới train_test_split."},
        ], ensure_ascii=False),
        consent_signed=True,
        ekyc_verified=True,
        ekyc_score=0.974,
        anti_cheat_risk_score=12.0,
        anti_cheat_flags_json=json.dumps([], ensure_ascii=False),
        ai_provider_used="gemini",
        overall_score=6.8,
        rubric_scores_json=json.dumps([
            {"criterion": "Làm chủ số liệu & thực nghiệm trong bài nộp", "score": 7.5, "evidence": "Nhớ rõ quy trình tự chạy notebook nhưng dùng sai thước đo Accuracy."},
            {"criterion": "Tư duy phản biện khi bẻ lái giả định (Counterfactual)", "score": 6.0, "evidence": "Nhầm lẫn rằng áp dụng SMOTE trước khi chia tập giúp tập test 'khách quan hơn'."},
            {"criterion": "Hiểu bản chất khái niệm & kiến trúc hệ thống", "score": 6.5, "evidence": "Chưa tách bạch rò rỉ dữ liệu (Data Leakage) với Overfitting."},
            {"criterion": "Tính trung thực & khớp vai trò đóng góp nhóm", "score": 8.0, "evidence": "Tự làm bài, không có dấu hiệu đọc chép AI."},
        ], ensure_ascii=False),
        diagnosis_label=DiagnosisLabel.cognitive_misconception,
        misconceptions_json=json.dumps([
            {"concept": "SMOTE & Data Leakage trong Cross-Validation", "severity": "high", "note": "Áp dụng SMOTE trước train_test_split làm rò rỉ mẫu tổng hợp sang tập test."},
            {"concept": "Accuracy Paradox trên dữ liệu mất cân bằng", "severity": "medium", "note": "Tin rằng Accuracy 94% là tốt dù tỷ lệ churn thực tế chỉ 6%."},
        ], ensure_ascii=False),
        summary_text="Sinh viên TỰ LÀM bài (không sao chép AI) nhưng mắc ngộ nhận khái niệm nghiêm trọng về Data Leakage khi dùng SMOTE trước khi chia train/test. Đã được cung cấp phản ví dụ Socratic.",
        proof_card_code="VV-2026-PTIT-8842",
        lecturer_approved=False,
        created_at=now - timedelta(days=1),
        completed_at=now - timedelta(days=1, hours=-1),
    )

    s3 = VivaSession(
        assignment_id=a1.id,
        student_id=student3.id,
        organization_id=org_ptit.id,
        mode=VivaMode.verified,
        status=SessionStatus.completed,
        document_filename="BaoCao_Churn_MinhHoang.pdf",
        document_text="Triển khai kiến trúc Transformer Tabular đạt AUC 0.96 với độ trễ 15ms...",
        claim_evidence_json=json.dumps([
            {"chunk_id": "C1", "page_num": 5, "claim": "Bảng 3 ghi AUC = 0.96 nhưng không giải thích được nguồn tập validation.", "quote": "Trang 5, Bảng 3: TabTransformer đạt AUC 0.96, vượt XGBoost 8%."},
        ], ensure_ascii=False),
        consent_signed=True,
        ekyc_verified=True,
        ekyc_score=0.951,
        anti_cheat_risk_score=78.5,
        anti_cheat_flags_json=json.dumps([
            {"type": "acoustic_latency_spike", "detail": "Độ trễ im lặng bất thường 9.4s trước khi đọc trôi chảy định nghĩa sách giáo khoa ở câu 2", "severity": "high"},
            {"type": "tab_switch", "detail": "Rời khỏi tab trình duyệt 3 lần trong lúc câu hỏi bẻ lái giả định xuất hiện", "severity": "high"},
            {"type": "second_person_detected", "detail": "SmartVision phát hiện bóng người thứ 2 xuất hiện 4.2 giây trong khung hình", "severity": "medium"},
        ], ensure_ascii=False),
        ai_provider_used="gemini",
        overall_score=3.2,
        rubric_scores_json=json.dumps([
            {"criterion": "Làm chủ số liệu & thực nghiệm trong bài nộp", "score": 3.0, "evidence": "Không biết cột số liệu AUC 0.96 lấy từ tập nào."},
            {"criterion": "Tư duy phản biện khi bẻ lái giả định (Counterfactual)", "score": 2.5, "evidence": "Đứng hình khi đảo ngược ràng buộc độ trễ từ 15ms sang thiết bị biên."},
            {"criterion": "Hiểu bản chất khái niệm & kiến trúc hệ thống", "score": 4.0, "evidence": "Đọc định nghĩa chung chung về Attention nhưng không gắn vào bài nộp."},
            {"criterion": "Tính trung thực & khớp vai trò đóng góp nhóm", "score": 3.0, "evidence": "Cảnh báo gian lận đa tầng mức Cao (78.5/100)."},
        ], ensure_ascii=False),
        diagnosis_label=DiagnosisLabel.surface_ai_copy,
        misconceptions_json=json.dumps([
            {"concept": "Sao chép AI rỗng — Không nắm thực nghiệm bài nộp", "severity": "high", "note": "Cần giảng viên hậu kiểm trực tiếp."},
            {"concept": "Accuracy Paradox trên dữ liệu mất cân bằng", "severity": "medium", "note": "Không phân biệt được AUC và Accuracy."},
        ], ensure_ascii=False),
        summary_text="Cảnh báo Sao chép AI rỗng (Surface AI-Copy): Độ trễ phản xạ bất thường kèm chuyển tab 3 lần và không giải thích được Bảng 3 trang 5 khi bẻ lái giả định.",
        proof_card_code="VV-2026-PTIT-8843",
        lecturer_approved=False,
        created_at=now - timedelta(hours=8),
        completed_at=now - timedelta(hours=7),
    )
    db.add_all([s1, s2, s3])
    db.flush()

    # Sample turns for s1 & s2 so Lecturer can inspect full transcript
    db.add_all([
        VivaTurn(
            session_id=s1.id,
            turn_index=1,
            question_type="counterfactual_mutation",
            question_text="Ở Bảng 2 trang 4, nhóm em chọn tối ưu Recall = 0.91 cho bài toán Churn. Nếu ban giám đốc tăng gấp 5 lần chi phí tặng voucher giữ chân khách hàng, em sẽ giữ Recall hay điều chỉnh ngưỡng phân loại như thế nào?",
            citation_page=4,
            citation_quote="Bảng 2 (Trang 4): XGBoost + SMOTE đạt Precision 0.87, Recall 0.91, F1 0.89.",
            student_answer="Nếu chi phí voucher tăng gấp 5 lần thì False Positive sẽ gây lỗ rất nặng. Em sẽ nâng ngưỡng threshold từ 0.5 lên khoảng 0.7 để ưu tiên Precision, chỉ gửi voucher cho nhóm có xác suất rời bỏ rất cao.",
            response_latency_ms=2100,
            turn_score=9.0,
            diagnosis_tag="genuine_mastery",
            ai_feedback="Tư duy đánh đổi chi phí kinh doanh và ngưỡng xác suất rất sắc bén.",
            audio_duration_sec=18.5,
        ),
        VivaTurn(
            session_id=s2.id,
            turn_index=1,
            question_type="counterfactual_mutation",
            question_text="Trang 3 bài nộp ghi nhóm chạy SMOTE trên toàn bộ 50.000 mẫu rồi mới chia train/test 80/20 và đạt Accuracy 94.2%. Nếu đưa mô hình này chạy trên dữ liệu khách hàng tháng sau (chỉ 5% churn), điều gì sẽ xảy ra với độ chính xác thực tế?",
            citation_page=3,
            citation_quote="Trang 3: Nhóm chạy SMOTE trên 50.000 mẫu để cân bằng 50-50 rồi mới train_test_split.",
            student_answer="Em nghĩ chạy SMOTE trước khi chia thì tập test cũng cân bằng 50-50 nên đánh giá khách quan hơn, tháng sau chắc vẫn quanh 90% ạ.",
            response_latency_ms=1800,
            turn_score=5.5,
            diagnosis_tag="cognitive_misconception",
            socratic_counterexample="Phản ví dụ Socratic: Hãy tưởng tượng em sao chép đề thi thật thành 10 bản gần giống nhau rồi chia một nửa vào đề ôn, một nửa vào đề thi cuối kỳ. Điểm thi cao có nghĩa là em giỏi, hay vì em đã 'lộ đề' từ các điểm tổng hợp SMOTE kề cận?",
            ai_feedback="Phát hiện Ngộ nhận Tư duy về Data Leakage. Cần tách train/test trước rồi chỉ chạy SMOTE trên tập train.",
            audio_duration_sec=14.2,
        ),
    ])

    # 7. Real-looking Transactions for Admin Revenue Dashboard
    txs = [
        Transaction(
            user_id=lecturer.id,
            organization_id=org_ptit.id,
            plan_id=plans[4].id,
            amount_vnd=380000000,
            payment_method="bank_transfer",
            transfer_code="VIVA-PTIT-2026",
            status=TransactionStatus.paid,
            note="Hợp đồng triển khai Campus Annual năm học 2026-2027",
            verified_by_admin_id=admin.id,
            created_at=now - timedelta(days=25),
            paid_at=now - timedelta(days=24),
        ),
        Transaction(
            user_id=lecturer.id,
            organization_id=org_neu.id,
            plan_id=plans[3].id,
            amount_vnd=22500000,
            payment_method="bank_transfer",
            transfer_code="VIVA-NEU-HK1",
            status=TransactionStatus.paid,
            note="Gói Khoa Tài chính - Ngân hàng 500 SV",
            verified_by_admin_id=admin.id,
            created_at=now - timedelta(days=12),
            paid_at=now - timedelta(days=12),
        ),
        Transaction(
            user_id=hr_user.id,
            organization_id=org_hr.id,
            plan_id=plans[2].id,
            amount_vnd=2500000,
            payment_method="vietqr",
            transfer_code="VIVA-HR-1009",
            status=TransactionStatus.paid,
            note="Nạp 100 lượt xác thực ứng viên Backend",
            verified_by_admin_id=admin.id,
            created_at=now - timedelta(days=5),
            paid_at=now - timedelta(days=5),
        ),
        Transaction(
            user_id=student1.id,
            organization_id=org_b2c.id,
            plan_id=plans[0].id,
            amount_vnd=99000,
            payment_method="vietqr",
            transfer_code="VIVA-PRO-8821",
            status=TransactionStatus.pending,
            note="Sinh viên nâng cấp gói Pro Mock Viva qua VietQR",
            created_at=now - timedelta(hours=2),
        ),
    ]
    db.add_all(txs)

    # 8. AI Usage Logs (for Super Admin Cost vs Revenue & Gross Margin ~72%+ analytics)
    ai_logs = [
        AIUsageLog(provider="gemini", operation="claim_extract", session_id=s1.id, organization_id=org_ptit.id, input_tokens=3200, output_tokens=620, latency_ms=1120, estimated_cost_vnd=145.0, citation_valid=True, success=True, created_at=now - timedelta(days=2)),
        AIUsageLog(provider="gemini", operation="question_gen", session_id=s1.id, organization_id=org_ptit.id, input_tokens=1800, output_tokens=340, latency_ms=940, estimated_cost_vnd=82.0, citation_valid=True, success=True, created_at=now - timedelta(days=2)),
        AIUsageLog(provider="gemini", operation="answer_eval", session_id=s1.id, organization_id=org_ptit.id, input_tokens=2100, output_tokens=450, latency_ms=1280, estimated_cost_vnd=98.0, citation_valid=True, success=True, created_at=now - timedelta(days=2)),
        AIUsageLog(provider="gemini", operation="question_gen", session_id=s2.id, organization_id=org_ptit.id, input_tokens=1950, output_tokens=380, latency_ms=1050, estimated_cost_vnd=91.0, citation_valid=True, success=True, created_at=now - timedelta(days=1)),
        AIUsageLog(provider="gemini", operation="answer_eval", session_id=s3.id, organization_id=org_ptit.id, input_tokens=2400, output_tokens=510, latency_ms=1490, estimated_cost_vnd=115.0, citation_valid=True, success=True, created_at=now - timedelta(hours=8)),
    ]
    db.add_all(ai_logs)

    db.add(AuditLog(
        actor_id=admin.id,
        action="SYSTEM_INITIALIZED",
        target_type="system",
        target_id="v1",
        details_json=json.dumps({"message": "Khởi tạo hệ thống VivaVerify AI SaaS đa tenant thành công"}, ensure_ascii=False),
    ))

    db.commit()
