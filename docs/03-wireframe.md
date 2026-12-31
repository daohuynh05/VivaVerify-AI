# UI/UX & Wireframe Specification — VivaVerify AI (V1.1 — Impeccable Craft)

- **Phiên bản:** v1.1 *(Nâng cấp thẩm mỹ đồng bộ toàn bộ 7 màn hình theo Impeccable Craft Floor)*
- **Trạng thái:** Approved *(Cập nhật ngày 2027-01-01)*
- **Tham chiếu:** `docs/01-prd.md`, `docs/02-tech-spec.md`
- **Chuẩn UI áp dụng:**
  - **Landing Page (`SCR-01`):** `design-taste-frontend` + `taste-copywriting` + `impeccable` (Mode: Persuade)
  - **6 Cổng SaaS & Chứng thư (`SCR-02` → `SCR-07`):** `ui-ux-pro-max` + `taste-copywriting` + `impeccable` (Mode: Operate / Certificate)

---

## 1. Design Brief & Design Tokens (Hướng A — Nâng cấp Học thuật & Chứng thư Hiện đại)

- **Art Direction:** Nâng từ mức "gọn sạch cơ bản" lên thẩm mỹ **Hồ sơ Khảo thí & Chứng thư Học thuật (Academic Folio & Verification Ledger)**: giữ nguyên tinh thần Light Mode tin cậy, bổ sung chiều sâu bề mặt giấy lưu trữ (`#F6F7F5`), điểm neo Navy học thuật (`#0B192C`) tạo nhịp thị giác cao độ ở các điểm nhấn chiến lược, và chữ tiêu đề serif chuẩn mực (`Newsreader` hỗ trợ đầy đủ dấu tiếng Việt) ghép cặp với `Be Vietnam Pro` + `JetBrains Mono`.
- **Chế độ màu:** **Light Mode chuẩn duy nhất** (tối ưu đọc báo cáo, thi vấn đáp không mỏi mắt và in/chia sẻ Chứng thư).
- **Thiết bị ưu tiên:** Desktop-first cho các cổng làm việc (`/lecturer`, `/admin`, `/student` phòng thi 2 cột), responsive đầy đủ xuống Tablet (`768px`) và Mobile (`375px`), kèm thanh điều hướng di động đầy đủ trong `AppShell`.
- **Ngôn ngữ:** Tiếng Việt tự nhiên, súc tích (`taste-copywriting`).

### Bảng Design Tokens (`globals.css` & `tailwind.config.ts`)
- **Surfaces & Elevation:**
  - `--bg-canvas`: `#F6F7F5` *(nền giấy lưu trữ ấm nhẹ, giảm lạnh xám mặc định)*
  - `--bg-surface`: `#FFFFFF` *(bề mặt hồ sơ/bảng/chứng thư)*
  - `--bg-subtle`: `#EEF1F5` *(vùng trích dẫn, nền phụ)*
  - `--bg-navy`: `#0B192C` *(điểm neo học thuật tương phản cao cho khối nhấn/chứng thực/auth dossier)*
  - `--shadow-card`: `0 1px 2px rgba(11, 25, 44, 0.04), 0 4px 12px -2px rgba(11, 25, 44, 0.03)`
  - `--shadow-elevated`: `0 2px 6px rgba(11, 25, 44, 0.05), 0 14px 32px -8px rgba(11, 25, 44, 0.09)`
- **Typography & Ink (đảm bảo tương phản WCAG AA ≥ 4.5:1):**
  - `--ink-primary`: `#0B192C` *(mực xanh đen học thuật)*
  - `--ink-secondary`: `#475569` *(mô tả, nhãn phụ)*
  - `--ink-muted`: `#64748B` *(metadata, thời gian)*
  - `--border-subtle`: `#E2E6EC` *(viền mảnh 1px)*
  - `--border-strong`: `#CBD2DC` *(viền input / focus hover)*
- **Brand & Semantic Colors:**
  - `--primary`: `#1D4ED8` *(Cobalt Academic — nút chính, link, active tab)* · Hover: `#1E40AF`
  - `--verified`: `#047857` *(Emerald — Làm chủ thật `genuine_mastery`, Chứng thư đã duyệt, Paid)* · Surface: `#ECFDF5`
  - `--warning`: `#B45309` *(Amber — Ngộ nhận tư duy `cognitive_misconception`, Chờ duyệt)* · Surface: `#FFFBEB`
  - `--danger`: `#BE123C` *(Crimson — Cảnh báo sao chép AI `surface_ai_copy`, lỗi hệ thống, cờ gian lận cao)* · Surface: `#FFF1F2`
- **Typography (Google Fonts hỗ trợ dấu tiếng Việt đầy đủ):**
  - **Editorial & Certificate Display:** `Newsreader` (`500`, `600`, `700`) — `font-display`, dùng cho H1 trang chủ, tiêu đề Chứng thư `/proof/[code]`, tiêu đề kết quả vấn đáp & phân đoạn chiến lược (`text-wrap: balance`).
  - **UI & Body:** `Be Vietnam Pro` (`400`, `500`, `600`, `700`) — `font-sans`, `line-height: 1.55` cho văn bản đọc.
  - **Code / Mã Chứng thư / Số liệu:** `JetBrains Mono` (`400`, `500`, `600`) — dùng cho mã `VV-YYYY-XXXXXX`, `[Trang X]`, `VIVAXXXXXX`, điểm số (`tabular-nums`).
- **Browser Surfaces & Craft Floor Rules:**
  - Đồng bộ `::selection`, `caret-color`, scrollbar mảnh và `focus-visible` theo bảng màu sản phẩm.
  - **Không dùng** eyebrow/kicker phía trên tiêu đề, **không** lồng thẻ bên trong thẻ (nested cards — thay bằng vạch kẻ hairline `divide-y`), **không** để raw `snake_case` enum hiển thị cho người dùng cuối, **không** lặp lưới 3–4 thẻ giống hệt nhau trên Landing.
  - **Spacing, Radius & Motion:** Bo góc `8px` (`rounded-lg`) cho input/button, `12px` (`rounded-xl`) cho card/panel, `16px` (`rounded-2xl`) cho Proof Card & modal; touch target tối thiểu `44×44px` trên mobile; chuyển động ngắn `150–200ms` mượt mà, tôn trọng `prefers-reduced-motion`.

---

## 2. Sitemap & User Flows

| Mã | Tên màn hình | Route | Vai trò truy cập | Liên kết PRD | Chuẩn UI |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `SCR-01` | Landing Page & Tra cứu Chứng thư | `/` | Public / Tất cả | FR-11, FR-07 | `taste-skill` |
| `SCR-02` | Đăng nhập & Đăng ký Multi-tenant | `/login` | Guest | FR-01 | `ui-ux-pro-max` |
| `SCR-03` | Cổng Sinh viên & Phòng thi Focus Mode | `/student` | `student`, `super_admin` | FR-02 → FR-07 | `ui-ux-pro-max` |
| `SCR-04` | Cổng Giảng viên / HR & Heatmap | `/lecturer` | `lecturer`, `hr_recruiter`, `org_admin`, `super_admin` | FR-02, FR-08 | `ui-ux-pro-max` |
| `SCR-05` | Bảng giá & Thanh toán VietQR | `/billing` | Authenticated (xem gói: Public) | FR-09 | `ui-ux-pro-max` |
| `SCR-06` | Trung tâm Quản trị Super Admin | `/admin` | `super_admin` | FR-10 | `ui-ux-pro-max` |
| `SCR-07` | Chứng thư Năng lực Công khai | `/proof/[code]` | Public | FR-07 | `ui-ux-pro-max` |

```text
[SCR-01: Landing /] ──(Tra cứu mã VV-...)──► [SCR-07: Chứng thư Công khai]
        │
   (Đăng nhập / Dùng thử)
        ▼
[SCR-02: Login / Register]
        ├── Role: Student ────────► [SCR-03: Cổng Sinh viên] ──(Hết quota)──► [SCR-05: Billing]
        │                              ├─ Chọn bài & Tải PDF
        │                              ├─ Đồng thuận NĐ 13 & Camera
        │                              ├─ Phòng thi Focus Mode (2 cột)
        │                              └─ Kết quả & Link [SCR-07: Proof Card]
        ├── Role: Lecturer / HR ──► [SCR-04: Cổng Giảng viên/HR] ──(Nâng gói B2B)──► [SCR-05: Billing]
        │                              ├─ Tạo học phần & Mã truy cập
        │                              ├─ Bản đồ Ngộ nhận (Heatmap)
        │                              └─ Ngăn kéo Duyệt Proof Card 1-Click
        └── Role: Super Admin ────► [SCR-06: Super Admin Control Tower]
```

---

## 3. Đặc tả Wireframe chi tiết từng màn hình

### SCR-01: Landing Page Thương mại & Tra cứu Chứng thư (`/`)
- **Mục tiêu:** Khách hiểu trong 3 giây VivaVerify AI làm gì (vấn đáp Socratic bám sát trích dẫn bài nộp để phân biệt *Hiểu thật / Ngộ nhận / Chép AI*), có thể tra cứu ngay một mã Chứng thư thật hoặc vào dùng thử.
- **Wireframe bố cục (Desktop — theo `taste-skill`, nhịp kể chuyện đa dạng, không lặp lưới 3 card):**
```text
+------------------------------------------------------------------------------+
| [VivaVerify AI]      Cách hoạt động   Cho Trường & HR   Bảng giá   [Đăng nhập]|
+------------------------------------------------------------------------------+
| HERO (2 cột bất đối xứng 7:5)                                                |
|  Xác thực năng lực thật qua             +----------------------------------+ |
|  vấn đáp Socratic từ chính bài nộp.     | MẪU CHỨNG THƯ (Minh họa)         | |
|  Đọc báo cáo PDF, đặt câu hỏi bẻ lái    | Mã: VV-2027-DEMO01  [ĐÃ XÁC THỰC]| |
|  giả định theo số trang và phân tách    | Điểm: 8.6/10 · Làm chủ thật      | |
|  ngộ nhận tư duy với sao chép AI.       | Trích dẫn: [Trang 4] Bảng 2...   | |
|  [Bắt đầu dùng thử] [Xem chứng thư mẫu] +----------------------------------+ |
|                                                                              |
|  Tra cứu Chứng thư công khai: [ Nhập mã VV-2027-...      ] [Tra cứu ngay]    |
+------------------------------------------------------------------------------+
| SECTION 2: Vấn đề thực tế (1 khối đối chiếu rõ: AI Detector vs VivaVerify)   |
+------------------------------------------------------------------------------+
| SECTION 3: Trình diễn quy trình 4 bước (Nộp PDF -> Hỏi bẻ lái -> Chẩn đoán  |
|            3 trạng thái -> Proof Card 45s) có minh họa trích dẫn cụ thể      |
+------------------------------------------------------------------------------+
| SECTION 4: Phân tách 3 trạng thái chẩn đoán (bảng so sánh ngữ nghĩa rõ)      |
|  [Làm chủ thật]  |  [Ngộ nhận tư duy + Phản ví dụ]  |  [Sao chép AI rỗng]    |
+------------------------------------------------------------------------------+
| SECTION 5: Dành cho Đại học & Doanh nghiệp HR (2 cột chuyển đổi rõ giá trị)  |
+------------------------------------------------------------------------------+
| SECTION 6: Quyền riêng tư NĐ 13/2023/NĐ-CP & Kiến trúc AI Adapter linh hoạt  |
+------------------------------------------------------------------------------+
| SECTION 7: Bảng giá tóm tắt + CTA dẫn sang /billing & /login                 |
+------------------------------------------------------------------------------+
| FOOTER: Thông tin dự án, liên kết điều hướng, ghi chú dữ liệu minh họa       |
+------------------------------------------------------------------------------+
```
- **5 Trạng thái UI:**
  - `Default`: Đầy đủ nội dung; ô tra cứu Chứng thư sẵn sàng.
  - `Loading`: Nút *"Tra cứu ngay"* hiện trạng thái đang chuyển trang.
  - `Empty`: Nhập rỗng vào ô tra cứu → báo inline *"Vui lòng nhập mã Chứng thư (ví dụ VV-2027-A1B2C3)."*
  - `Error`: Chuyển tới `/proof/[code]` hiển thị trạng thái không tìm thấy rõ ràng.
  - `Success`: Mở thẳng Chứng thư tương ứng.
- **Responsive:** Mobile (`375px`) xếp Hero 1 cột, menu gộp vào drawer gọn, ô tra cứu full-width nút 44px.

---

### SCR-02: Đăng nhập & Đăng ký Multi-tenant (`/login`)
- **Mục tiêu:** Đăng nhập nhanh hoặc đăng ký đúng vai trò (`student` / `lecturer` / `hr_recruiter`), tự động hiện trường *"Tên trường / Doanh nghiệp"* khi chọn Giảng viên hoặc HR (kèm thông báo rõ được cấp ngay 20 lượt Verified dùng thử).
- **Wireframe bố cục (Desktop — chia 2 cột 5:7 cân bằng, tối giản):**
```text
+------------------------------------------------------------------------------+
| ← Về trang chủ                                               [VivaVerify AI] |
+------------------------------------------------------------------------------+
| +-------------------------+  +---------------------------------------------+ |
| | Chào mừng trở lại       |  | [ Đăng nhập ]  [ Tạo tài khoản ]            | |
| |                         |  |                                             | |
| | - Sinh viên: 5 lượt     |  | Email:    [_______________________________] | |
| |   Mock + 2 Verified     |  | Mật khẩu: [_______________________________] | |
| | - Giảng viên & HR:      |  |                                             | |
| |   Tạo tổ chức riêng     |  | (Khi ở tab Đăng ký:)                        | |
| |   kèm 20 lượt Verified  |  | Vai trò: (o) Sinh viên ( ) Giảng viên ( ) HR| |
| |                         |  | Họ tên:   [_______________________________] | |
| | [Tài khoản Demo nhanh]  |  | Tên tổ chức (nếu GV/HR): [________________] | |
| | (Gắn nhãn rõ "Môi       |  |                                             | |
| |  trường thử nghiệm")    |  | [ Đăng nhập vào hệ thống ]                  | |
| | SV | GV | HR | Admin    |  | (Hiển thị lỗi inline ngay trên nút nếu sai) | |
| +-------------------------+  +---------------------------------------------+ |
+------------------------------------------------------------------------------+
```
- **5 Trạng thái UI:** `Default`, `Loading` (disable form + spinner trong nút), `Empty` (validate inline email/mật khẩu ≥ 6 ký tự), `Error` (banner đỏ hiển thị đúng `detail` từ backend), `Success` (chuyển hướng đúng cổng theo `role`).
- **Responsive:** Mobile ẩn cột mô tả dài hoặc thu gọn thành thanh tóm tắt phía dưới form, ưu tiên form đăng nhập ngay màn hình đầu tiên.

---

### SCR-03: Cổng Sinh viên & Phòng thi Vấn đáp (`/student`)
- **Mục tiêu:** Quản lý 2 chế độ rõ ràng:
  1. **Chế độ Cổng làm việc (Workspace Mode):** Chọn học phần (hoặc nhập `access_code`), chọn Mock/Verified, tải PDF/dán bài, xem lịch sử các phiên đã thi & hạn mức quota.
  2. **Chế độ Phòng thi Tập trung (Focus Exam Mode — đã chốt):** Khi phiên đang `uploaded` (Bước Đồng thuận & Camera) hoặc `in_progress` (Đang vấn đáp), **ẩn thanh menu thừa** và chia **2 cột trên Desktop** để chống xao nhãng.

- **Wireframe A — Chế độ Cổng làm việc (Workspace Mode):**
```text
+------------------------------------------------------------------------------+
| [VivaVerify AI]   Phòng thi của tôi   Gói cước    [Mock: 5 | Verified: 2] [SV]|
+------------------------------------------------------------------------------+
| BẮT ĐẦU PHIÊN VẤN ĐÁP MỚI (7 cột)          | LỊCH SỬ PHIÊN CỦA TÔI (5 cột)  |
| 1. Chọn học phần / Nhập mã lớp [Tra mã]    | +----------------------------+ |
|    [Dropdown học phần thuộc tổ chức mình]  | | Đồ án Học máy · Verified   | |
| 2. Chế độ: [Luyện Mock] [Thi Verified]     | | 8.6/10 · Làm chủ thật      | |
|    (Khóa Mock nếu học phần tắt allow_mock) | | [Xem chi tiết] [Chứng thư] | |
| 3. Vai trò trong nhóm (chỉ hiện nếu nhóm)  | +----------------------------+ |
| 4. Nộp bài: [Kéo thả PDF/TXT <= 10MB]      | +----------------------------+ |
|    hoặc [Chuyển sang dán văn bản]          | | Đang dở (Câu 2/4)          | |
|    (Nút "Dùng báo cáo mẫu" chỉ ở chế độ    | | [Tiếp tục phiên thi]       | |
|     Mock để sinh viên thử nhanh)           | +----------------------------+ |
| [Tạo phiên & Sinh câu hỏi đầu tiên]        |                                |
+------------------------------------------------------------------------------+
```

- **Wireframe B — Bước Đồng thuận NĐ 13 & Camera (Focus Mode):**
```text
+------------------------------------------------------------------------------+
| [Focus Mode] Đồ án Học máy · Chế độ Verified              [Hủy về danh sách] |
+------------------------------------------------------------------------------+
| CỘT TRÁI: Kiểm tra Camera (5 cột)         | CỘT PHẢI: Đồng thuận NĐ 13 (7c) |
| +---------------------------------------+ | Cam kết dữ liệu cá nhân theo    |
| |        [Khung Preview Webcam]         | | Nghị định 13/2023/NĐ-CP:        |
| |   Trạng thái: Đã bật / Chưa bật       | | - Bài nộp xóa thô sau 30 ngày   |
| +---------------------------------------+ | - Ghi nhận trạng thái chuyển tab|
| [Bật kiểm tra Camera]                     | - Sẵn sàng nâng cấp eKYC V2     |
| (Cảnh báo rõ nếu thiết bị không có cam)   | [x] Tôi đồng ý và sẵn sàng thi  |
|                                           | [Xác nhận & Bắt đầu Câu 1]      |
+------------------------------------------------------------------------------+
```

- **Wireframe C — Phòng thi Vấn đáp (Focus Exam Mode — 2 cột Desktop):**
```text
+------------------------------------------------------------------------------+
| [VERIFIED] Đồ án Học máy  |  Câu 2 / 4  |  ⏱ 04:12  |  [🔊 TTS: Bật] [Thoát]|
+------------------------------------------------------------------------------+
| CỘT TRÁI (4 cột — Cố định khi cuộn)       | CỘT PHẢI (8 cột — Tác vụ chính) |
| +---------------------------------------+ | [Bẻ lái giả định · Trang 4]     |
| | TRÍCH DẪN TỪ BÀI NỘP CỦA BẠN          | | "Dựa trên kết quả Precision     |
| | [Trang 4] "Mô hình XGBoost + SMOTE    | | 0.87 ở Trang 4, nếu tỷ lệ rời   |
| | đạt Precision = 0.87, Recall = 0.91..."| | bỏ giảm còn 1%, chỉ số nào..."  |
| +---------------------------------------+ |                                 |
| | GIÁM SÁT PHIÊN THI                    | | [🔊 Nghe lại] [Xin hỏi cách khác|
| | [Khung camera nhỏ 16:9]               | |                (còn 1/1 lần)]   |
| | Chuyển tab: 0 lần · Rủi ro: Thấp      | |                                 |
| +---------------------------------------+ | +-----------------------------+ |
| | TIẾN ĐỘ CÁC LƯỢT                      | | | Trả lời bằng giọng nói hoặc | |
| | [✓] Câu 1 (8.5) · [●] Câu 2 · [ ] 3-4 | | | gõ trực tiếp tại đây...     | |
| +---------------------------------------+ | +-----------------------------+ |
|                                           | [🎙 Bắt đầu nói (vi-VN)]  [Gửi] |
|                                           |                                 |
|                                           | (Sau khi gửi / ở Mock mode:)    |
|                                           | Nhận xét lượt trước + Phản ví dụ|
+------------------------------------------------------------------------------+
```
- **5 Trạng thái UI:**
  - `Default`: Hiển thị rõ danh sách học phần hợp lệ (không hardcode `id = 1`), quota thực tế, phiên đang làm.
  - `Loading`: Skeleton cho danh sách phiên; trạng thái *"Đang bóc tách bài nộp & tạo câu hỏi trích dẫn..."* khi tạo phiên; khóa nút Gửi ngay khi đang chấm điểm (chống double-submit).
  - `Empty`: Khi chưa có học phần trong tổ chức → hướng dẫn nhập `access_code` từ giảng viên; khi chưa có phiên thi → lời nhắc bắt đầu lượt Mock đầu tiên.
  - `Error`: Xử lý rõ `402` (hết quota + nút đi tới `/billing`), `400/413` (file >10MB hoặc PDF scan rỗng), `409` (lượt đã nộp, tự đồng bộ lại phiên), trình duyệt không hỗ trợ Mic/Camera (báo dịu nhẹ và giữ luồng gõ chữ mượt).
  - `Success`: Chuyển ngay sang màn **Kết quả Phiên thi** gồm điểm tổng, nhãn chẩn đoán, bảng rubric, các lượt hỏi–đáp, phản ví dụ Socratic và nút sao chép / mở Chứng thư `/proof/[code]`.
- **Responsive:** Mobile (`375px`) xếp dọc: thanh tiến độ + đồng hồ dính trên cùng → câu hỏi & trích dẫn thu gọn mở được → nút Mic lớn ≥ 48px + ô trả lời → camera thu nhỏ dạng badge trạng thái.

---

### SCR-04: Cổng Giảng viên & HR (`/lecturer`)
- **Mục tiêu:** Quản lý học phần của **đúng tổ chức mình**, xem **Bản đồ Ngộ nhận (Misconception Heatmap)** nhóm theo khái niệm thật, và duyệt/chấm điểm Proof Card trong 45 giây qua **Drawer trượt bên phải** (không mất ngữ cảnh danh sách).
- **Wireframe bố cục (Desktop):**
```text
+------------------------------------------------------------------------------+
| [VivaVerify AI]   Học phần & Chấm bài   Gói B2B    [Org: PTIT · 18/20]  [GV] |
+------------------------------------------------------------------------------+
| SIDEBAR HỌC PHẦN (3 cột)    | CHI TIẾT HỌC PHẦN & ANALYTICS (9 cột)          |
| [+ Tạo học phần mới]        | Đồ án Học máy · Mã truy cập: [ML101-A8F2 📋]   |
|                             | +------------+ +------------+ +--------------+ |
| [●] Đồ án Học máy           | | Tổng phiên | | Điểm TB    | | Cảnh báo cao | |
|     14 phiên · TB 7.8       | |     14     | |   7.8/10   | |      2       | |
| [ ] Kiểm tra Backend HR     | +------------+ +------------+ +--------------+ |
|     6 phiên · TB 8.1        |                                                |
|                             | PHÂN BỐ CHẨN ĐOÁN & BẢN ĐỒ NGỘ NHẬN (2 cột)    |
|                             | [Hiểu thật: 9] [Ngộ nhận: 3] [Chép AI: 2]      |
|                             | Heatmap (theo khái niệm thật):                 |
|                             | ▓▓▓▓▓▓▓▓ Data Leakage với SMOTE (4 SV · Cao)   |
|                             | ▓▓▓▓▓    Đánh đổi Precision/Recall (3 SV · TB) |
|                             |                                                |
|                             | DANH SÁCH PHIÊN THI [Lọc: Tất cả|Chờ duyệt|Cờ] |
|                             | Sinh viên | Chế độ | Điểm AI | Nhãn | Rủi ro   |
|                             | Nguyễn A  | Verif  | 8.6     | Thật | 0  [Xem] |
|                             | Trần B    | Verif  | 4.2     | Cờ   | 65 [Xem] |
+------------------------------------------------------------------------------+
  (Khi bấm [Xem] mở Drawer phải 560px: Xem đủ 4 lượt hỏi-đáp, trích dẫn trang,
   cờ chống gian lận -> Nhập điểm chốt [0-10] + nhận xét -> [Duyệt Proof Card])
```
- **5 Trạng thái UI:** `Default`, `Loading` (skeleton bảng + KPI), `Empty` (chưa có học phần → CTA tạo học phần đầu tiên; học phần chưa có sinh viên nộp → hiển thị lớn mã `access_code` kèm nút sao chép để gửi cho lớp), `Error` (báo rõ `403` nếu truy cập sai tổ chức hoặc lỗi mạng + nút thử lại), `Success` (toast *"Đã duyệt Chứng thư cho Nguyễn A (8.5/10)"* và cập nhật ngay hàng trong bảng).
- **Responsive:** Mobile chuyển danh sách học phần thành dropdown chọn ở đầu trang, bảng phiên chuyển sang dạng danh sách thẻ dọc, Drawer mở full-screen.

---

### SCR-05: Bảng giá & Thanh toán VietQR (`/billing`)
- **Mục tiêu:** Chọn đúng phân khúc (`Sinh viên B2C`, `Đại học B2B`, `Doanh nghiệp HR`), tạo đơn sinh mã VietQR thật để chuyển khoản và theo dõi trạng thái giao dịch.
- **Wireframe bố cục (Desktop):**
```text
+------------------------------------------------------------------------------+
| [VivaVerify AI]   Quay lại cổng làm việc   [Số dư hiện tại: Mock 5 | Verif 2]|
+------------------------------------------------------------------------------+
| Phân khúc: [ Sinh viên (B2C) ]  [ Đại học (B2B) ]  [ Doanh nghiệp HR (B2B) ] |
|                                                                              |
| +----------------------+  +----------------------+  +----------------------+ |
| | Gói A                |  | Gói B (Phổ biến)     |  | Gói C                | |
| | 99.000 ₫ / tháng     |  | ...                  |  | ...                  | |
| | - Hạn mức cụ thể     |  | - Hạn mức cụ thể     |  | - Hạn mức cụ thể     | |
| | [Chọn thanh toán QR] |  | [Chọn thanh toán QR] |  | [Chọn thanh toán QR] | |
| +----------------------+  +----------------------+  +----------------------+ |
|                                                                              |
| LỊCH SỬ GIAO DỊCH CỦA TÔI                                                    |
| Mã CK      | Gói cước        | Số tiền   | Trạng thái | Hành động            |
| VIVA8F2A1C | Sinh viên Pro   | 99.000 ₫  | Chờ TT     | [Mở lại mã QR]       |
+------------------------------------------------------------------------------+
  (Modal VietQR: Ảnh QR thật từ img.vietqr.io + Ngân hàng + STK + Nội dung CK
   có nút sao chép từng trường + nút [Tôi đã chuyển khoản — Kiểm tra trạng thái])
```
- **5 Trạng thái UI:** `Default`, `Loading`, `Empty` (chưa có giao dịch nào), `Error` (ảnh QR lỗi → vẫn hiển thị đủ thông tin STK + nội dung CK thủ công), `Success` (khi `paid` hiển thị banner xanh + cập nhật ngay số dư quota).
- **Responsive:** Thẻ gói xếp 1 cột trên Mobile, bảng lịch sử chuyển thành card giao dịch dễ đọc.

---

### SCR-06: Trung tâm Quản trị Super Admin (`/admin`)
- **Mục tiêu:** Quản trị tập trung theo thanh Tab rõ ràng (tách mỗi tab thành 1 component độc lập, chấm dứt tình trạng file 679 dòng):
  1. `Tổng quan KPI` (Doanh thu, MRR/ARR, Chi phí AI, Biên lợi nhuận, AI Health)
  2. `Duyệt giao dịch` (chỉ cho Duyệt/Từ chối giao dịch `pending`, vô hiệu hóa nút khi đã `paid`/`rejected`)
  3. `Tổ chức & Người dùng` (CRUD tổ chức, cập nhật quota/role/khóa tài khoản — chặn tự khóa chính mình)
  4. `AI Provider & VietQR` (Đổi nóng Gemini/OpenAI/VNPT/Fallback, cấu hình ngân hàng)
  5. `Logs & Tuân thủ NĐ 13` (AI Usage Logs, Audit Logs, nút chạy xóa dữ liệu thô quá hạn có hộp thoại xác nhận)
- **Wireframe bố cục (Desktop):**
```text
+------------------------------------------------------------------------------+
| [VivaVerify AI · Control Tower]   AI đang chạy: [Gemini 2.5 Flash]   [Admin] |
+------------------------------------------------------------------------------+
| Tabs: [Tổng quan] [Giao dịch (2 chờ)] [Tổ chức] [Người dùng] [Cấu hình] [Log]|
+------------------------------------------------------------------------------+
| +---------------+ +---------------+ +---------------+ +--------------------+ |
| | Doanh thu     | | MRR / ARR     | | Chi phí AI    | | Citation hợp lệ    | |
| | 45.000.000 ₫  | | 15.000.000 ₫  | | 124.500 ₫     | | 99.4% · 820ms      | |
| +---------------+ +---------------+ +---------------+ +--------------------+ |
| [Nội dung chi tiết theo Tab đang chọn — bảng có tìm kiếm, lọc & phân trang]  |
+------------------------------------------------------------------------------+
```
- **5 Trạng thái UI:** `Default`, `Loading`, `Empty`, `Error` (non-admin bị chặn và điều hướng rõ), `Success` (toast xác nhận từng thao tác duyệt/cập nhật/xóa NĐ 13).

---

### SCR-07: Chứng thư Năng lực Công khai (`/proof/[code]`)
- **Mục tiêu:** Trang chia sẻ cho Nhà tuyển dụng / Hội đồng chấm thi — thiết kế trang trọng như **Chứng thư xác thực số**, tối ưu in ấn (`@media print`) và tuyệt đối không lộ dữ liệu nhạy cảm cá nhân.
- **Wireframe bố cục (Desktop):**
```text
+------------------------------------------------------------------------------+
| [VivaVerify AI · Xác thực Chứng thư]        [Sao chép liên kết] [In chứng thư]|
+------------------------------------------------------------------------------+
| +--------------------------------------------------------------------------+ |
| | CHỨNG THƯ XÁC THỰC NĂNG LỰC THẬT                 Mã: VV-2027-A1B2C3      | |
| | Trạng thái: [✓ ĐÃ ĐƯỢC GIẢNG VIÊN DUYỆT]         Ngày cấp: 01/01/2027    | |
| |--------------------------------------------------------------------------| |
| | Người được xác thực: Nguyễn Văn A (MSSV: B21DCCN001)                     | |
| | Học phần / Bài thi:  Đồ án Học máy · PTIT                                | |
| |                                                                          | |
| | ĐIỂM CHỐT: 8.6 / 10     |  CHẨN ĐOÁN: Làm chủ Kiến thức Thật             | |
| | LIÊM CHÍNH: Rủi ro thấp |  CHẾ ĐỘ: Verified Viva (4 lượt hỏi trích dẫn)  | |
| |--------------------------------------------------------------------------| |
| | CHI TIẾT RUBRIC (thanh điểm từng tiêu chí kèm nhận xét ngắn)             | |
| | TÓM TẮT ĐÁNH GIÁ & NHẬN XÉT GIẢNG VIÊN                                   | |
| +--------------------------------------------------------------------------+ |
+------------------------------------------------------------------------------+
```
- **5 Trạng thái UI:** `Default`, `Loading`, `Empty/404` (*"Không tìm thấy Chứng thư với mã này — kiểm tra lại ký tự mã hoặc quay về tra cứu"*), `Error`, `Success` (sao chép liên kết thành công).

---

## 4. Micro-copy cốt lõi (`taste-copywriting`)

- **Hero Headline (`/`):** *"Xác thực năng lực thật qua vấn đáp Socratic từ chính bài nộp."*
- **Hero Subhead (`/`):** *"VivaVerify AI đọc báo cáo PDF, đặt câu hỏi bẻ lái giả định theo đúng số trang và phân tách ngộ nhận tư duy với sao chép AI."*
- **Nhãn nút chuẩn (động từ + đối tượng, 2–4 từ):**
  - `Bắt đầu dùng thử`, `Tra cứu Chứng thư`, `Tạo phiên vấn đáp`, `Gửi câu trả lời`, `Xin hỏi cách khác`, `Duyệt Proof Card`, `Tạo mã VietQR`.
- **Empty State mẫu:**
  - Sinh viên chưa có phiên: *"Bạn chưa có phiên vấn đáp nào. Chọn một học phần bên trái và thử lượt Mock đầu tiên."*
  - Giảng viên chưa có bài nộp: *"Chưa có sinh viên nào hoàn thành học phần này. Chia sẻ mã truy cập `ML101-A8F2` để bắt đầu."*
- **Thông báo lỗi mẫu (rõ nguyên nhân + hành động khắc phục):**
  - Hết quota (`402`): *"Bạn đã hết lượt thi Verified Viva. Mở trang Gói cước để nạp thêm lượt hoặc dùng thử chế độ Mock."*
  - File quá dung lượng (`413`): *"Tệp tải lên vượt quá 10MB. Hãy nén tệp PDF hoặc dán trực tiếp nội dung văn bản."*
  - Nộp trùng (`409`): *"Câu trả lời cho lượt này đã được ghi nhận. Hệ thống đang tải lại câu hỏi hiện tại."*

---

## 5. Checklist kiểm định trực quan cho QA (`it-qa-tester`)

- [ ] Toàn bộ 7 route render sạch không tràn ngang ở `375px` (Mobile) và `1440px` (Desktop).
- [ ] Không còn lỗi console, không còn cảnh báo React hydration, không gọi API thừa khi chưa đăng nhập.
- [ ] Đủ 5 trạng thái (`Default`, `Loading`, `Empty`, `Error`, `Success`) cho từng cổng chính.
- [ ] Tương phản chữ đạt tối thiểu `4.5:1` trên Light Mode; mọi nút và input có `focus-visible` rõ khi bấm `Tab`.
- [ ] Dấu tiếng Việt hiển thị đồng đều (`Be Vietnam Pro` + `JetBrains Mono`), số liệu dùng `tabular-nums`, không chứa gradient tím/neon hay chữ placeholder vô nghĩa.
- [ ] Phòng thi `/student` ẩn thanh điều hướng thừa khi `in_progress`, cột trái cố định trích dẫn & camera mượt, không vỡ khi trình duyệt không có mic/camera.
