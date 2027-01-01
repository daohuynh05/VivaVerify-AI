# UI Exploration Brief & Prompts (Stitch / v0) — VivaVerify AI

- **Tham chiếu:** `docs/01-prd.md`, `docs/02-tech-spec.md`
- **Ảnh mẫu phong cách đã lưu:** `docs/ui-references/style-reference-01.png`
- **Định vị 3 trục đã chốt với người dùng (Bước A1):**
  - **Tính cách & Chế độ màu:** Phương án B — Ấm áp, tinh tế chuẩn giáo dục – hồ sơ; nền sáng ấm (Warm Light Mode), không dùng màu xanh lạnh công nghiệp hay nền tối nặng.
  - **Mật độ thông tin:** Thoáng và gọn gàng (nhiều khoảng thở ở vùng tác vụ chính, thẻ chỉ số gọn nhẹ, thông tin phụ xếp thành cột mảnh hoặc ngăn kéo trượt).
  - **Ảnh mẫu đính kèm:** Có (`style-reference-01.png`) — dùng đính kèm trực tiếp khi chạy trên **Stitch** hoặc **v0**.

---

## Phần 1: Master Context Prompt (Dán đầu tiên vào Stitch hoặc v0 + đính kèm `style-reference-01.png`)

> **Cách dùng nhanh:**
> - **Trên Stitch:** Đính kèm ảnh `style-reference-01.png` → Dán **Master Context Prompt** bên dưới → Dán lần lượt từng prompt ở **Phần 2 (Golden Screens)**.
> - **Trên v0:** Đính kèm ảnh `style-reference-01.png` → Dán **Master Context Prompt** (bao gồm dòng `Tech Stack Constraint` ở cuối) + **1 prompt Golden Screen** trong cùng lượt đầu để v0 sinh giao diện React + `shadcn/ui` bấm thử được ngay.

```text
Product: VivaVerify AI — Nền tảng Vấn đáp Socratic tiếng Việt & Xác thực Năng lực Thật từ chính bài nộp (PDF, báo cáo đồ án, mã nguồn) dành cho Sinh viên, Giảng viên Đại học và Tuyển dụng kỹ thuật (HR Tech).
Language: 100% Tiếng Việt tự nhiên, súc tích, chuẩn học thuật hiện đại — TUYỆT ĐỐI KHÔNG dùng Lorem ipsum hay nhãn tiếng Anh thừa.

Visual Direction & Reference Image Guidance (attached):
- TAKE from the attached reference:
  1. Warm, calming tactile EdTech aesthetic: warm oatmeal/parchment outer canvas (#EDEBE4) with floating soft alabaster/cream cards and main workspace surfaces (#FBFBF9 / #FFFFFF) separated by delicate warm hairlines (#E5E2D9).
  2. Generous soft rounded corners (large 20–24px workspace panels, 14–16px KPI cards & list items, full pill buttons and status tags).
  3. Warm deep charcoal (#1E2329) for primary ink, active circular navigation icon, and solid pill primary CTA buttons — calm authority without harsh neon blue or heavy drop shadows.
  4. Soft, low-saturation pastel semantic pills: soft mint green (Hoàn thành / Làm chủ thật / Đã duyệt), soft peach/apricot (Đang dở / Ngộ nhận tư duy), soft sky/teal (Chế độ Mock / Cấp độ), and soft rose (Cảnh báo sao chép AI / Rủi ro cao).
  5. Slim left vertical icon rail navigation on authenticated workspace portals (/student, /lecturer, /admin), compact horizontal stat cards along the top, spacious central focus surface, and light right-side activity/history rail where helpful.
  6. Friendly, airy humanist sans-serif typography with full Vietnamese diacritics support (e.g., Be Vietnam Pro / Plus Jakarta Sans) and tabular monospace numbers (JetBrains Mono) only for scores, timers, page citations, and certificate codes.

- DO NOT TAKE from the attached reference:
  1. Do NOT copy any English placeholder subjects (Bookkeeping, Anatomy, Video Search, YouTube thumbnails, Flash Cards, Fred Flintstone, Prof. Smith).
  2. Do NOT turn the oral exam into multiple-choice A/B/C/D quizzes — VivaVerify is a Socratic voice + written reasoning oral defense grounded in page citations from the student's submission.
  3. Do NOT invent fake metrics not in VivaVerify's domain (keep real VivaVerify metrics: lượt Mock/Verified, điểm trên 10, tiến độ câu hỏi, số phiên, điểm trung bình, cảnh báo liêm chính).
  4. Do NOT put the slim left icon rail on the public Landing Page (/) or the printable Public Proof Certificate (/proof/[code]); those use the same warm parchment palette, typography, soft pills, and charcoal buttons in a public web / certificate layout.

Sitemap (7 Screens):
- SCR-01 (/): Landing Page thương mại & Tra cứu Chứng thư công khai
- SCR-02 (/login): Đăng nhập & Đăng ký Multi-tenant (Sinh viên, Giảng viên, HR)
- SCR-03 (/student): Cổng Sinh viên (Workspace nộp bài & Phòng thi Focus Mode) [GOLDEN SCREEN 1]
- SCR-04 (/lecturer): Cổng Giảng viên / HR (Học phần, Bản đồ Ngộ nhận & Duyệt Proof Card 1-Click) [GOLDEN SCREEN 2]
- SCR-05 (/billing): Bảng giá theo phân khúc & Thanh toán VietQR
- SCR-06 (/admin): Trung tâm Quản trị Super Admin
- SCR-07 (/proof/[code]): Chứng thư Năng lực Công khai (tối ưu in ấn)

Hard UX Constraints (DO NOT violate):
- Light warm mode only; crisp text contrast (>= 4.5:1) for long reading and oral exam focus.
- No purple/blue AI gradients, no glowing neon accents, no nested boxes inside boxes, no emoji icons (use clean thin-stroke Lucide icons), no raw snake_case technical labels.
- Keep Vietnamese button labels short (2–4 words, verb + object).

(Include this line when running on v0:)
Tech Stack Constraint: Build with Next.js (App Router), Tailwind CSS, shadcn/ui (Radix UI primitives for Select, Tabs, Dialog, Sheet/Drawer, Table, Badge, Button), Lucide icons, and Recharts for data visualizations.
```

---

## Phần 2: Prompt Khám phá Golden Screens (Chạy TRƯỚC để chốt 1 gu thống nhất)

> **Gợi ý thứ tự chạy:** Chạy trước **`SCR-03a` (`/student` Workspace)** và **`SCR-03b` (`/student` Focus Exam Room)** + **`SCR-04` (`/lecturer` Dashboard)** — 3 màn này bám sát nhất cấu trúc ảnh mẫu bạn gửi và định hình toàn bộ linh hồn sản phẩm.

### Golden Screen 1A: `SCR-03a — Cổng Sinh viên (Workspace Nộp bài & Theo dõi)` (`/student`)
```text
Design Screen: Cổng Sinh viên — Workspace (/student) using the exact warm oatmeal canvas, floating alabaster panels, slim left icon rail, soft pastel pills, and deep charcoal pill CTA from the attached reference.

Goal (Job-to-be-done): Sinh viên nhìn nhanh hạn mức thi của mình, chọn học phần, nộp tệp PDF/mã nguồn để bắt đầu phiên vấn đáp Socratic mới, hoặc bấm tiếp tục ngay phiên đang làm dở.

Information Hierarchy (you choose the cleanest spacious composition — do NOT force rigid pixel coordinates):
- PRIMARY (focal point): Khối "Bắt đầu phiên vấn đáp mới" thoáng, gọn gàng ở trung tâm — gồm chọn học phần (hoặc nhập nhanh mã lớp), chọn chế độ Luyện tập (Mock) vs Thi xác thực (Verified), khu vực kéo-thả tệp PDF/TXT/Code (tối đa 10MB) hoặc chuyển sang Dán văn bản, và nút chính màu than đậm "Tạo phiên & Sinh câu hỏi".
- SECONDARY (supporting context):
  1. Dải thẻ chỉ số gọn trên cùng: Lượt Mock còn lại (14 lượt), Lượt Verified còn lại (3 lượt), Điểm trung bình (8.6/10), Phiên đã hoàn thành (4 phiên).
  2. Khối bên phải "Lịch sử phiên của tôi" có bộ lọc gọn (Đang dở | Tất cả), hiển thị danh sách phiên với nhãn pastel dịu (Verified / Mock, GV đã duyệt / Đang thi), điểm số và nút "Tiếp tục" hoặc "Chứng thư".
- TERTIARY (keep light & unobtrusive): Slim left icon rail (Phòng thi, Gói cước, Hỗ trợ, Ảnh đại diện sinh viên ở đáy), ô phụ nhập vai trò nhóm (Cross-Viva) chỉ hiện khi chọn đồ án nhóm.

Realistic Vietnamese Content:
- Học phần mẫu: "[INT440] Đồ án Học máy Ứng dụng: Dự báo Rời bỏ Khách hàng (Churn Prediction)" (4 câu · 10 phút)
- Phiên lịch sử 1: "Đồ án Học máy Ứng dụng" · Verified · Đã duyệt · 8.8/10 · 01/01/2027
- Phiên lịch sử 2: "Hệ thống Phân tán Microservices" · Mock · Đang dở (Câu 2/4) · nút "Tiếp tục"
- Phiên lịch sử 3: "Kiểm thử Kỹ thuật Backend HR" · Verified · Ngộ nhận tư duy · 7.1/10

Hard Constraints:
- Keep it calm, airy, and uncluttered so students feel focused rather than overwhelmed.
- Use custom styled dropdown/select (never raw OS select look) and clear drag-and-drop upload zone.
```

---

### Golden Screen 1B: `SCR-03b — Phòng thi Vấn đáp Socratic (Focus Exam Mode)` (`/student` khi đang thi)
```text
Design Screen: Phòng thi Vấn đáp Socratic — Chế độ Tập trung (/student — in_progress) matching the same warm parchment & alabaster design language (inspired by the calm spacious feel of the bottom-left audio replay and bottom-right focused question screens in the reference).

Goal (Job-to-be-done): Sinh viên tập trung tuyệt đối đọc/nghe câu hỏi bẻ lái giả định từ trích dẫn bài nộp của mình, trả lời bằng giọng nói tiếng Việt hoặc gõ lập luận, và gửi bài nhanh gọn.

Information Hierarchy (you choose the best calm, distraction-free layout):
- PRIMARY (focal point): Sân khấu câu hỏi trung tâm rộng rãi trên nền kem sáng — gồm nhãn loại câu hỏi pastel ("Bẻ lái giả định"), câu hỏi Socratic rõ nét dễ đọc, thanh phát âm thanh nghe lại câu hỏi (gọn đẹp kiểu audio bar trong ảnh mẫu) + nút phụ "Xin hỏi cách khác (1/1)", khu vực nhập lập luận kết hợp nút ghi âm giọng nói lớn "Bắt đầu nói (vi-VN)" và nút pill màu than đậm "Gửi câu trả lời".
- SECONDARY (supporting context):
  1. Khối "Trích dẫn từ bài nộp" nổi bật số trang [Trang 4] cùng đoạn trích ngắn đang được hỏi.
  2. Khối gọn hiển thị tiến độ 4 lượt hỏi (Câu 1 ✓ 8.5 · Câu 2 đang hỏi · Câu 3–4 chờ) và khung giám sát camera nhỏ gọn kèm chỉ báo liêm chính (Rủi ro: Thấp · Rời tab: 0).
- TERTIARY (tuck neatly): Phản hồi Socratic của lượt trước (nếu có) xếp gọn phía dưới không làm loãng câu hỏi hiện tại; đồng hồ đếm thời gian & nút Thoát ở góc trên.

Realistic Vietnamese Content:
- Tiêu đề phiên: "Đồ án Học máy Ứng dụng: Dự báo Rời bỏ Khách hàng" · Badge: VERIFIED · Câu 2 / 4 · 03:42
- Trích dẫn [Trang 4]: "Mô hình XGBoost + SMOTE đạt Precision = 0.87, Recall = 0.91 trên tập dữ liệu 50.000 thuê bao với tỷ lệ rời bỏ 6.2%."
- Câu hỏi Socratic: "Dựa trên kết quả Precision 0.87 và Recall 0.91 ở Trang 4, nếu triển khai thực tế vào phân khúc có tỷ lệ rời bỏ chỉ còn 1%, chỉ số nào sẽ suy giảm mạnh nhất và bạn điều chỉnh ngưỡng quyết định ra sao?"

Hard Constraints:
- Hide the main navigation icon rail in Focus Exam Mode so there are zero distractions.
- Maintain warm low-glare tones and spacious breathing room to reduce exam anxiety.
```

---

### Golden Screen 2: `SCR-04 — Cổng Giảng viên & HR (Học phần, Heatmap & Duyệt 1-Click)` (`/lecturer`)
```text
Design Screen: Cổng Giảng viên & Tuyển dụng HR (/lecturer) matching the warm oatmeal canvas, slim left icon rail, soft alabaster panels, and crisp clean table style (inspired by the top-right "Welcome Back, Prof. Smith!" dashboard in the reference).

Goal (Job-to-be-done): Giảng viên hoặc HR xem nhanh tình hình nắm vững kiến thức của lớp/ứng viên, phát hiện ngay các khái niệm cả lớp hay ngộ nhận (Heatmap), và mở ngăn kéo duyệt Proof Card trong 45 giây mà không rời bảng danh sách.

Information Hierarchy (you choose the cleanest layout):
- PRIMARY (focal point): Khu vực làm việc trung tâm với lời chào ngắn ("Chào mừng trở lại, TS. Nguyễn Minh"), thanh chọn học phần + nút sao chép nhanh mã lớp [ML101-A8F2] + nút pill màu than đậm "+ Tạo học phần", và Bảng "Danh sách phiên thi" sắc nét có bộ lọc nhanh (Tất cả | Chờ duyệt | Có cờ cảnh báo) cùng nút "Xem & Duyệt".
- SECONDARY (supporting context):
  1. Dải thẻ KPI gọn trên cùng: Tổng phiên vấn đáp (28), Điểm trung bình (8.1/10), Chờ duyệt (5), Cảnh báo liêm chính (2), Quota tổ chức (18/20 lượt).
  2. Khối "Phân bố chẩn đoán & Bản đồ Ngộ nhận Tập thể (Heatmap)" trình bày trực quan bằng biểu đồ/thanh mức độ gọn gàng (nhóm theo khái niệm thật như "Data Leakage khi dùng SMOTE", "Đánh đổi Precision/Recall khi lệch lớp").
- TERTIARY (slide-over drawer when reviewing): Ngăn kéo trượt bên phải (Sheet/Drawer) hiển thị 4 lượt hỏi-đáp trích dẫn, cờ chống gian lận, ô nhập điểm chốt (0–10), nhận xét và nút "Duyệt Proof Card" 1-click.

Realistic Vietnamese Content:
- Học phần đang xem: "[INT440] Đồ án Học máy Ứng dụng" · Mã lớp: ML101-A8F2 · Tổ chức: Học viện Công nghệ Bưu chính Viễn thông (PTIT)
- Dữ liệu Heatmap:
  1. "Rò rỉ dữ liệu (Data Leakage) khi áp dụng SMOTE trước khi chia tập Test" — 6 sinh viên · Mức cao (pastel rose)
  2. "Nhầm lẫn giữa Precision và Recall khi tỷ lệ lớp dương giảm xuống 1%" — 4 sinh viên · Trung bình (pastel peach)
- Dữ liệu Bảng phiên thi:
  1. Nguyễn Văn An (B21DCCN001) | Verified | 8.8/10 | Làm chủ thật (mint) | Rủi ro 0 | Đã duyệt
  2. Trần Thị Bình (B21DCCN042) | Verified | 6.9/10 | Ngộ nhận tư duy (peach) | Rủi ro 10 | Chờ duyệt
  3. Lê Hoàng Nam (B21DCCN108) | Verified | 4.2/10 | Cảnh báo chép AI (rose) | Rủi ro 65 | Chờ duyệt

Hard Constraints:
- Keep the table scannable and calm with generous row padding and soft pastel badges (never loud red/green blocks).
- Ensure organization isolation badge/quota is subtly visible without cluttering the header.
```

---

## Phần 3: Prompt các màn hình còn lại (Tùy chọn chạy thêm trên Stitch / v0 theo đúng gu đã chốt)

> **Lưu ý:** Sau khi chốt xong Golden Screens ở Phần 2, bạn có thể chạy thêm **`SCR-01` (Landing Page)** và **`SCR-07` (Chứng thư Công khai)** trên Stitch/v0 để khóa luôn thẩm mỹ trang công khai; còn `/login`, `/billing`, `/admin` có thể để Bước B–C nhân bản trực tiếp bằng `shadcn/ui` cho đồng bộ tuyệt đối và nhanh hơn.

### `SCR-01 — Landing Page Thương mại & Tra cứu Chứng thư` (`/`)
```text
Match the exact warm oatmeal canvas (#EDEBE4), soft alabaster floating surfaces (#FBFBF9), warm charcoal pill buttons (#1E2329), pastel semantic tags, and friendly humanist typography from the approved Golden Screens — adapted into a public commercial Landing Page (no left icon rail; use a clean floating top navigation bar).

Goal: Khách (Giảng viên, HR, Sinh viên) hiểu trong 3 giây VivaVerify AI xác thực năng lực thật qua vấn đáp Socratic bám sát số trang bài nộp, có thể tra cứu ngay mã Chứng thư công khai hoặc bấm dùng thử miễn phí.

Information Hierarchy:
- PRIMARY (above the fold): Tiêu đề lớn tiếng Việt "Xác thực năng lực thật qua vấn đáp Socratic từ chính bài nộp.", mô tả ngắn 2 dòng, 2 nút CTA ("Bắt đầu dùng thử miễn phí" màu than đậm + "Trải nghiệm tài khoản mẫu"), thanh tra cứu Chứng thư công khai nổi bật (nhập mã VV-2027-...), đi kèm 1 bản xem trước Chứng thư / Phòng thi Socratic đẹp mắt mang đúng phong cách ấm áp của hệ thống.
- SECONDARY:
  1. Bảng so sánh gọn: Máy dò văn bản AI truyền thống vs VivaVerify AI.
  2. Quy trình 4 bước (Nộp PDF → Hỏi bẻ lái giả định → Chẩn đoán 3 trạng thái → Duyệt Proof Card 1-Click).
  3. Giải thích trực quan 3 nhãn chẩn đoán pastel (Làm chủ thật · Ngộ nhận tư duy · Cảnh báo sao chép AI).
  4. Khối giá trị riêng cho Đại học & Giảng viên (20 lượt Verified dùng thử) và Doanh nghiệp HR Tech.
- TERTIARY: Cam kết bảo vệ dữ liệu NĐ 13/2023/NĐ-CP & Kiến trúc AI Adapter, CTA cuối trang dẫn sang /billing và /login, footer gọn.
```

### `SCR-07 — Chứng thư Năng lực Công khai` (`/proof/[code]`)
```text
Match the exact warm parchment & alabaster visual system, refined typography, soft pastel status pills, and charcoal buttons from the approved Golden Screens — designed as an official, calm, print-friendly Digital Verification Certificate (no left icon rail; clean top action bar with "Sao chép liên kết" and "In chứng thư").

Goal: Nhà tuyển dụng hoặc Hội đồng chấm thi quét trong 10 giây để xác minh ứng viên/sinh viên thực sự làm chủ kiến thức bài nộp.

Information Hierarchy:
- PRIMARY: Thẻ Chứng thư trung tâm trang nhã hiển thị tên người được xác thực (Nguyễn Văn An · B21DCCN001 · PTIT), mã chứng thư (VV-2027-PTIT88), dấu xác nhận "Đã được Giảng viên / HR duyệt" (pastel mint), điểm tổng kết nổi bật (8.8 / 10) và nhãn chẩn đoán "Làm chủ Kiến thức Thật".
- SECONDARY: Tên học phần/đề tài, tóm tắt đánh giá, nhận xét của Giảng viên/HR, trạng thái liêm chính & đồng thuận NĐ 13, và bảng điểm chi tiết 4 tiêu chí Rubric kèm thanh tiến độ mượt.
- TERTIARY: Chân trang ghi chú tuân thủ NĐ 13/2023/NĐ-CP (ẩn nội dung bài nộp thô và thông tin liên hệ cá nhân).
```

### `SCR-02`, `SCR-05`, `SCR-06` (`/login`, `/billing`, `/admin`)
> Không bắt buộc vẽ riêng trên Stitch/v0 — khi chốt xong Bước A2 & Bước B, hệ thống sẽ nhân bản trực tiếp từ Design System (`docs/03-design-system.md`) và bộ `shadcn/ui` đã đóng băng để bảo đảm 100% đồng nhất. Nếu muốn vẽ thêm trên Stitch/v0, chỉ cần dán Master Context Prompt + mô tả ngắn 3 dòng theo cùng cấu trúc Primary/Secondary/Tertiary.

---

## Bước tiếp theo (Bước A2 — Bạn gửi kết quả về)
1. Đính kèm ảnh mẫu **`docs/ui-references/style-reference-01.png`** cùng **Master Context Prompt** + **Prompt Golden Screen** lên **Stitch** hoặc **v0**.
2. Chạy thử và tinh chỉnh trực quan đến khi thấy đúng gu ưng mắt.
3. Gửi lại cho mình trong chat (hoặc thả vào `docs/ui-references/`):
   - **Ảnh chụp màn hình** các bản bạn đã chọn.
   - **Code JSX/HTML** (nếu chạy bằng v0 hoặc Stitch có xuất code) — có code kèm ảnh sẽ giúp Bước B cài `shadcn/ui` và dựng lại giữ được 90–95% độ tinh xảo nguyên bản.
