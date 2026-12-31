# PRD — VivaVerify AI (Bản Chuẩn Hóa V1.0)

- **Phiên bản:** v1.0
- **Trạng thái:** Approved *(Đã chốt ngày 2027-01-01)*
- **Loại sản phẩm:** Web SaaS (B2B Đại học / B2B HR Tech / B2C Sinh viên) + Landing Page thương mại + Backend API + AI App
- **Có giao diện (UI):** Có *(Thiết kế lại mới hoàn toàn qua pha `it-ui-wireframe`)*

---

## 1. Mục tiêu & Bài toán

### Vấn đề cần giải quyết
Trong bối cảnh AI sinh văn bản/mã nguồn phổ biến, giảng viên đại học và nhà tuyển dụng kỹ thuật khó xác định sinh viên/ứng viên **thực sự hiểu bản chất bài nộp** hay chỉ sao chép AI. Các công cụ phát hiện văn bản AI hiện nay dễ sai lệch (false positive) và không chẩn đoán được ngộ nhận tư duy.

### Giải pháp VivaVerify AI
Nền tảng **Vấn đáp Socratic tiếng Việt & Xác thực Năng lực Thật**:
1. Đọc bài nộp thực tế (PDF / TXT / Markdown / mã nguồn), bóc tách **Claim-Evidence Graph** có trích dẫn số trang chính xác.
2. Đặt câu hỏi vấn đáp Socratic theo từng lượt (nền tảng → bẻ lái giả định Counterfactual → phản biện sâu / Cross-Viva nhóm), chống ảo giác trích dẫn.
3. Phân tách rạch ròi 3 trạng thái: **Làm chủ thật (`genuine_mastery`)**, **Tự làm nhưng có ngộ nhận tư duy (`cognitive_misconception`)**, và **Cảnh báo sao chép AI rỗng (`surface_ai_copy`)**.
4. Cấp **Chứng thư Năng lực công khai (Proof Card)** kèm tổng hợp **Bản đồ Ngộ nhận (Misconception Heatmap)** để giảng viên/HR hậu kiểm 1-click.

### Tiêu chí thành công của đợt chuẩn hóa V1.0
- Bảo mật & cách ly dữ liệu **Multi-tenant chặt chẽ** (không còn lỗ hổng IDOR, cách ly tổ chức, xác thực webhook thanh toán).
- Toàn bộ 6 phân hệ cốt lõi chạy ổn định end-to-end không còn lỗi logic/state/nộp trùng.
- Giao diện mới sạch, tách module rõ ràng, đạt chuẩn thẩm mỹ (`taste-skill` cho Landing Page, `ui-ux-pro-max` cho các cổng SaaS) và hỗ trợ đầy đủ 5 trạng thái UI + responsive Desktop/Mobile.
- Kiến trúc mở sẵn cổng tích hợp cho giai đoạn 2 (**Face Tracking & Face Recognition** trong eKYC/Proctoring).

---

## 2. Đối tượng sử dụng & Phân quyền (Actors)

| Vai trò (`role`) | Mô tả | Quyền chính | Phạm vi dữ liệu (Tenant Isolation) |
| :--- | :--- | :--- | :--- |
| **Guest** *(Khách)* | Người truy cập chưa đăng nhập | Xem Landing Page (`/`), tra cứu & xem Chứng thư công khai (`/proof/[code]`), đăng ký / đăng nhập (`/login`). | Chỉ dữ liệu công khai (Proof Card theo mã chính xác, bảng giá gói cước). |
| **Student** *(Sinh viên / Ứng viên — `student`)* | Người dự thi / luyện tập vấn đáp | Xem học phần thuộc tổ chức mình hoặc truy cập bằng `access_code`; tạo phiên Mock/Verified Viva; bật camera & ký đồng thuận NĐ 13; trả lời bằng giọng nói/gõ chữ; xin diễn đạt lại tối đa 1 lần/câu; xem kết quả & Proof Card của mình; mua gói B2C/nạp lượt. | **Chỉ xem & thao tác trên các phiên thi của chính mình** (`student_id == self`). Chỉ thấy học phần cùng `organization_id`, học phần B2C công khai, hoặc tìm theo `access_code` chính xác. |
| **Lecturer / HR Recruiter** (`lecturer`, `hr_recruiter`, `org_admin`) | Giảng viên đại học hoặc Nhà tuyển dụng kỹ thuật | Tự đăng ký tạo tổ chức dùng thử (20 lượt Verified); tạo & quản lý học phần/bài kiểm tra (rubric, số câu, nhóm/cá nhân); xem **Bản đồ Ngộ nhận** theo học phần; xem chi tiết & duyệt/chấm điểm 1-click Proof Card; mua gói B2B cho tổ chức. | **Cách ly chặt theo `organization_id`**: chỉ thấy, quản lý, xem analytics và duyệt phiên thi thuộc tổ chức của mình. |
| **Super Admin** (`super_admin`) | Quản trị nền tảng VivaVerify AI | Xem KPI doanh thu/biên lợi nhuận/AI health; quản lý tổ chức, người dùng, gói cước; duyệt/từ chối giao dịch VietQR đang chờ; chuyển đổi AI Provider & cấu hình VietQR; xem AI Usage Logs, Audit Logs; chạy xóa dữ liệu thô quá hạn theo NĐ 13/2023/NĐ-CP. | Toàn hệ thống. |

---

## 3. Yêu cầu chức năng (Functional Requirements)

| Mã | Phân hệ | Mô tả chi tiết & Luồng xử lý | Edge Cases & Quy tắc nghiệp vụ bắt buộc |
| :--- | :--- | :--- | :--- |
| **FR-01** | **Auth & Onboarding Multi-tenant** | Đăng ký, đăng nhập JWT, lấy thông tin `/me`. Khi `lecturer` hoặc `hr_recruiter` tự đăng ký kèm tên tổ chức → tự động khởi tạo `Organization` dùng thử (`Free Trial`, 20 lượt Verified) và gắn user vào tổ chức đó. Sinh viên mới mặc định gắn tổ chức `b2c-public` với 5 lượt Mock + 2 lượt Verified. | - Trùng email → trả `400`.<br>- Tài khoản bị khóa (`is_active=false`) → chặn login & mọi API (`403`).<br>- Không cho tự đăng ký role `super_admin` hoặc `org_admin`.<br>- Mật khẩu tối thiểu 6 ký tự, validate email chuẩn. |
| **FR-02** | **Quản lý Học phần & Cách ly Tổ chức** | Giảng viên/HR tạo học phần (`title`, `course_code`, `assignment_type`, `rubric`, `max_questions` 2–8, `time_limit_minutes` 3–15, `allow_mock`, `is_group`), tự sinh `access_code` duy nhất. Sinh viên xem danh sách học phần hợp lệ hoặc tra theo `access_code`. | - Giảng viên/HR chỉ thấy & quản lý học phần thuộc `organization_id` của mình.<br>- Sinh viên chỉ thấy học phần thuộc tổ chức mình + B2C công khai; nếu nhập `access_code` đúng vẫn mở được bài thi tương ứng.<br>- Tổng trọng số rubric hợp lệ (mặc định 4 tiêu chí tổng 100%). |
| **FR-03** | **Khởi tạo Phiên Viva & Trích xuất Tài liệu** | Sinh viên chọn học phần, chế độ (`mock` hoặc `verified`), khai báo vai trò nhóm (nếu `is_group`), tải file PDF/TXT/MD/code hoặc dán văn bản → hệ thống kiểm tra & trừ hạn mức (quota), bóc tách trang & tạo Claim-Evidence Graph (tối đa 6 luận điểm có số trang), sinh ngay Câu hỏi 1 có trích dẫn. | - Hết quota → trả `402` với thông điệp hướng dẫn nâng cấp, không tạo phiên rỗng.<br>- Giới hạn dung lượng file upload **tối đa 10MB**; chỉ nhận định dạng hợp lệ (`.pdf`, `.txt`, `.md`, `.py`, `.ts`, `.js`, `.json`, `.csv`, `.docx` chưa hỗ trợ thì báo rõ `400`).<br>- PDF scan không có lớp chữ hoặc rỗng → thông báo rõ lỗi trích xuất thay vì tạo câu hỏi vô nghĩa.<br>- Học phần tắt `allow_mock` → chặn tạo phiên `mock` (`400`). |
| **FR-04** | **Đồng thuận NĐ 13 & Cổng Camera (Proctoring V1 — Mở rộng sẵn cho V2)** | Trước khi vào trả lời câu hỏi, sinh viên phải tick đồng thuận xử lý dữ liệu theo NĐ 13/2023/NĐ-CP và qua bước kiểm tra camera hiện diện (cho phép fallback có cảnh báo nếu thiết bị không có camera ở chế độ Mock; bắt buộc bật camera hoặc ghi cờ cảnh báo rõ ở chế độ Verified). Lưu metadata qua tầng `ProctoringAdapter` sẵn sàng cắm **Face Tracking & Face Recognition** ở V2. | - **Server bắt buộc kiểm tra `consent_signed == true`** (và trạng thái phiên hợp lệ) trước khi cho phép gọi `/answer` ở chế độ `verified`.<br>- Trạng thái phiên chuyển đúng máy trạng thái: `uploaded` → `in_progress` → `completed` → `reviewed`. |
| **FR-05** | **Phiên Vấn đáp Socratic & Chấm điểm AI** | Sinh viên nghe câu hỏi (TTS `vi-VN` bật/tắt được), trả lời bằng giọng nói (Web Speech API) hoặc gõ trực tiếp. Server ghi nhận độ trễ, telemetry chống gian lận (`tab_switch`, `acoustic_latency_spike`), gọi `AI Provider Adapter` chấm điểm lượt, phân loại 3 nhãn chẩn đoán, sinh phản ví dụ Socratic (khi có ngộ nhận) và sinh **khái niệm ngộ nhận thực (`misconception_concept`)** lưu vào từng `VivaTurn`, sau đó sinh câu hỏi kế tiếp hoặc chốt phiên khi đủ `max_questions`. | - **Chống nộp trùng (Idempotency):** Nếu `turn` đã có `student_answer`, trả `409 Conflict` (không chấm đúp, không sinh trùng câu hỏi).<br>- Phiên đã `completed`/`reviewed` không cho nộp thêm câu trả lời.<br>- Zero-Hallucination Citation Guard: số trang trích dẫn luôn phải tồn tại trong tập trang của bài nộp.<br>- Khi không có API key hoặc LLM lỗi → tự động chuyển sang Deterministic Local Fallback và ghi nhận log lỗi vào `AIUsageLog`. |
| **FR-06** | **Diễn đạt lại Câu hỏi (Fair Pedagogy Rephrase)** | Sinh viên được phép bấm *"Xin hỏi lại cách khác"* **tối đa 1 lần cho mỗi câu hỏi** mà không bị trừ điểm. Hệ thống gọi `AI Provider Adapter` (hoặc fallback thông minh khi offline) để diễn đạt lại câu hỏi dễ hiểu hơn nhưng vẫn giữ nguyên số trang trích dẫn và mục tiêu kiểm tra. | - **Kiểm tra quyền sở hữu chặt (`session.student_id == current_user.id`)**.<br>- Chỉ cho diễn đạt lại câu hỏi chưa trả lời và `rephrase_used == false`; lần 2 trả `400`. |
| **FR-07** | **Tổng hợp Kết quả & Chứng thư Công khai (Proof Card)** | Khi hoàn tất lượt hỏi cuối, hệ thống tính điểm tổng, điểm theo từng tiêu chí rubric, chẩn đoán tổng thể, tổng hợp danh sách **ngộ nhận thực theo `misconception_concept`**, sinh mã `VV-YYYY-XXXXXX` duy nhất và lịch xóa dữ liệu thô sau `retention_days` (mặc định 30 ngày). Trang `/proof/[code]` cho phép bất kỳ ai có mã xem Chứng thư công khai (chỉ hiển thị thông tin chứng thực, không lộ dữ liệu nhạy cảm cá nhân hay nội dung bài nộp thô). | - Mã không tồn tại → trả `404` và hiển thị Empty/Error state thân thiện.<br>- Không để lộ email sinh viên, raw document text hay thông tin nội bộ tổ chức ở endpoint công khai `/api/viva/proof/{code}`. |
| **FR-08** | **Bản đồ Ngộ nhận & Duyệt Proof Card 1-Click (Lecturer/HR)** | Giảng viên/HR chọn học phần để xem phân bố 3 nhãn chẩn đoán, **Heatmap nhóm theo `misconception_concept` thực tế** (kèm số sinh viên mắc phải & mức độ), danh sách phiên thi và mở chi tiết từng phiên (xem từng lượt hỏi–đáp, trích dẫn, cờ chống gian lận) để chốt điểm cuối cùng, ghi nhận xét và duyệt Proof Card 1-click. | - Chỉ xem & duyệt được học phần/phiên thuộc `organization_id` của mình (`403` nếu truy cập chéo tổ chức).<br>- Điểm giảng viên chốt luôn bị giới hạn trong `[0.0, 10.0]`.<br>- Chỉ duyệt được phiên đã `completed` hoặc `reviewed` (không duyệt phiên đang bỏ dở `uploaded`). |
| **FR-09** | **Thanh toán VietQR & Webhook Tự động (Billing)** | Hiển thị bảng giá theo 3 phân khúc (`b2c_student`, `b2b_edu`, `b2b_hr`). Người dùng tạo đơn checkout sinh mã chuyển khoản `VIVAXXXXXX` + ảnh QR thật từ `img.vietqr.io`, theo dõi lịch sử giao dịch. Endpoint webhook `/api/billing/webhook/sepay` tự động xác nhận `paid` và cộng quota/Pro ngay khi nhận tiền. | - **Bắt buộc xác thực `WEBHOOK_SECRET`** (qua header `X-Webhook-Secret` / `Authorization` hoặc `secret_token` khớp cấu hình server) — sai hoặc thiếu trả `401/403`.<br>- **Chống cộng trùng (Idempotency):** Giao dịch đã `paid` hoặc `rejected` không cộng quota lần 2.<br>- Số tiền chuyển nhỏ hơn giá gói → trả `400`. |
| **FR-10** | **Trung tâm Quản trị Super Admin** | Xem KPI tổng quan (doanh thu, MRR/ARR, chi phí AI ước tính, biên lợi nhuận, độ trễ AI, tỷ lệ citation hợp lệ, tỷ lệ gắn cờ gian lận); CRUD tổ chức, cập nhật user/quota/role/trạng thái khóa, tạo/bật-tắt gói cước, duyệt/từ chối giao dịch `pending`, đổi nóng AI Provider & thông tin nhận VietQR, xem AI Usage Logs & Audit Logs, chạy lệnh hủy dữ liệu thô quá hạn theo NĐ 13. | - Chỉ `super_admin` mới truy cập được (`403` với mọi role khác).<br>- **Không cho phép Reject giao dịch đã `paid`** (trả `400`) và không cho Approve giao dịch đã `rejected` nếu không mở lại rõ ràng.<br>- Không cho Super Admin tự khóa tài khoản của chính mình. |
| **FR-11** | **Landing Page Thương mại & Tra cứu Chứng thư (`/`)** | Giới thiệu giá trị cốt lõi của VivaVerify AI theo chuẩn thẩm mỹ `taste-skill` (chống AI slop, ngôn ngữ sắc gọn), tích hợp ô tra cứu nhanh mã Chứng thư công khai dẫn sang `/proof/[code]` và CTA đăng nhập/dùng thử. | - Responsive hoàn chỉnh 375px–1440px, không chứa số liệu bịa đặt vô căn cứ (gắn nhãn rõ dữ liệu minh họa nếu có). |

---

## 4. Yêu cầu phi chức năng (Non-Functional Requirements)

- **NFR-01 (Bảo mật & Multi-tenant):**
  - Mọi endpoint bảo vệ phải kiểm tra cả **Authentication (JWT)**, **RBAC (role)** lẫn **Ownership / Organization Isolation**.
  - Ở môi trường `production`, ứng dụng từ chối khởi động nếu `SECRET_KEY` hoặc `WEBHOOK_SECRET` vẫn dùng giá trị mặc định.
  - Không trả stack trace nội bộ ra client; mọi lỗi trả format JSON thống nhất.
- **NFR-02 (Dữ liệu & Migration):**
  - Hỗ trợ SQLite cho local dev và PostgreSQL cho production thông qua **Alembic** (`render_as_batch=True`), không làm hỏng DB khi nâng cấp schema.
  - Loại bỏ truy vấn N+1 ở các danh sách quản trị, bảng giao dịch và analytics học phần.
- **NFR-03 (Tuân thủ NĐ 13/2023/NĐ-CP & Mở rộng Proctoring):**
  - Ghi nhận thời điểm đồng thuận (`consent_accepted_at`), có cơ chế ẩn danh/xóa `document_text` sau `retention_days` nhưng giữ nguyên Chứng thư đã cấp.
  - Kiến trúc Proctoring tách thành interface `ProctoringAdapter` để V2 cắm **Face Tracking & Face Recognition** không phải phá vỡ schema hay API cũ.
- **NFR-04 (Hiệu năng & Chất lượng mã nguồn):**
  - Frontend chia nhỏ theo domain/component (không còn page 600–900 dòng, không dùng `any` tràn lan ở dữ liệu API).
  - Bắt buộc có `pytest` (backend) + `tsc --noEmit` + `next lint` + `next build` (frontend) chạy xanh trước khi đóng mỗi vòng.
- **NFR-05 (Trải nghiệm người dùng & Responsive):**
  - Ngôn ngữ chính: **Tiếng Việt** tự nhiên, rõ ràng (`taste-copywriting`).
  - Mọi màn hình SaaS hỗ trợ đủ **5 trạng thái UI** (`Default`, `Loading`, `Empty`, `Error`, `Success`) và không vỡ layout ở Mobile (375px) lẫn Desktop (1440px).

---

## 5. Phạm vi loại trừ (Out of Scope cho V1.0)

- **Face Tracking thời gian thực & Face Recognition đối chiếu khuôn mặt thật (eKYC sinh trắc học V2):** Đã thiết kế sẵn cổng `ProctoringAdapter` và trường `proctoring_metadata_json`, nhưng **chưa tích hợp** model nhận diện khuôn mặt hoặc API VNPT eKYC thật ở V1.0.
- **Thu âm & lưu trữ tệp audio/video gốc lên Object Storage (S3/R2):** V1.0 chỉ dùng Web Speech API (STT/TTS) trên trình duyệt và lưu transcript + metadata độ trễ.
- **Tích hợp LTI 1.3 trực tiếp với Moodle/Canvas:** Giữ sẵn cột `lti_client_id` trong bảng `organizations` cho giai đoạn sau.
- **Xác thực email qua SMTP thật / Quên mật khẩu qua email:** Tạm ngoài phạm vi V1.0 (có thể mở vòng V1.1 nếu cần deploy công khai).
