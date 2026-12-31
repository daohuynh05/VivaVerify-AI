# QA & Test Report — VivaVerify AI (V1.0)

## Vòng 1: Khóa Bảo mật Backend, Alembic & Nền Frontend Design System — Trạng thái: PASS
- **Ngày kiểm thử:** 2027-01-01
- **Tài liệu đối chiếu:** `docs/01-prd.md`, `docs/02-tech-spec.md`, `docs/03-wireframe.md`, `docs/04-roadmap.md`

### 1. Kết quả kiểm tra tự động (Verification Before Completion)
| Kiểm tra | Lệnh thực thi | Kết quả | Ghi chú |
| :--- | :--- | :--- | :--- |
| Alembic Migration | `.\.venv\Scripts\alembic.exe upgrade head` & `current` | **PASS** (`exit 0`) | Revision `8e860e7a6fca (head)` chạy sạch với `render_as_batch=True` trên SQLite. |
| Backend Pytest (Full + Security TDD) | `.\.venv\Scripts\python.exe -m pytest -v` | **PASS** (`exit 0`) | **18/18 passed** (12 suite gốc + 6 suite bảo mật/edge cases mới; đã qua vòng RED → GREEN). |
| Frontend Typecheck | `npx tsc --noEmit` | **PASS** (`exit 0`) | 0 lỗi TypeScript trên toàn dự án. |
| Frontend ESLint | `npm run lint` | **PASS** (`exit 0`) | 0 error; 16 file nền mới (`types/`, `lib/`, `hooks/`, `components/ui/`, `components/layout/`) có **0 warning**. Warning còn lại chỉ nằm ở 6 trang demo cũ sẽ bị thay hoàn toàn ở Vòng 2–5. |
| Frontend Production Build | `npm run build` | **PASS** (`exit 0`) | Biên dịch & tạo static/dynamic routes sạch 9/9 trang. |
| CodeRabbit Code Review | `Get-Command coderabbit` | **N/A (Manual QA Audit)** | CodeRabbit CLI chưa cài trên máy; đã thực hiện audit thủ công đối chiếu toàn bộ diff với `docs/02-tech-spec.md`. |

### 2. Đối chiếu Acceptance Criteria (Vòng 1)
- [x] **AC-01 (Alembic):** `alembic upgrade head` tạo đủ 10 bảng, `misconception_concept`, `proctoring_metadata_json`, `UniqueConstraint(session_id, turn_index)` và các composite indexes.
- [x] **AC-02 (Bảo mật & Edge Cases — TDD):**
  - IDOR (`GET /api/viva/sessions/{id}`, `POST /rephrase/{turn_id}`) trả `403`.
  - Multi-tenant (`GET /assignments`, `GET /assignments/{id}/analytics`, `POST /sessions/{id}/review`) cách ly chặt theo `organization_id` (`403` khi truy cập chéo).
  - Webhook `/api/billing/webhook/sepay` thiếu/sai `WEBHOOK_SECRET` trả `401`; replay idempotent không cộng trùng quota.
  - Admin chặn reject giao dịch đã `paid` (`400`) và chặn tự khóa chính mình (`400`).
  - Chặn nộp trùng `turn_id` (`409`), chặn `verified` chưa ký đồng thuận (`400`), chặn `mock` khi `allow_mock=false` (`400`), file sai định dạng (`400`), file >10MB (`413`).
  - Public Proof Card (`/api/viva/proof/{code}`) ẩn `document_text`, `student_email`, `claims`, `anti_cheat_flags`.
  - `ProctoringAdapter` (`browser_camera_consent_v1`) lưu `proctoring_metadata_json` sẵn sàng cho V2 Face Tracking & Face Recognition.
  - `rephrase` gọi `AI Provider Adapter` (`operation="rephrase"`) và Heatmap gom nhóm theo `misconception_concept` thực.
- [x] **AC-03 (Frontend Foundation):** ESLint Next 15 FlatConfig, font `Be Vietnam Pro` + `JetBrains Mono`, Design Tokens Hướng A (`globals.css`, `tailwind.config.ts`), `src/types/`, `src/lib/`, `src/hooks/useAuth.ts`, bộ UI primitives (`components/ui/`) và layout (`PublicHeader`, `AppShell`) build & lint xanh 100%.

### 3. Danh sách lỗi & Phân loại vòng lặp
| ID | Mức độ | Phân loại (`CODE-BUG` / `DOCS-FIRST`) | Mô tả lỗi | Hành động | Trạng thái |
| :--- | :--- | :--- | :--- | :--- | :--- |
| QA-101 | Medium | `CODE-BUG` | `apiFetch<T = unknown>` làm vỡ type check ở 3 trang demo cũ chưa thay; biến `setNewOrgFee` thừa ở `admin/page.tsx` cũ gây lỗi ESLint. | Giữ default generic `T = any` tạm đến Vòng 5 + bỏ setter thừa ở `admin/page.tsx`; chạy lại `tsc`/`lint`/`build` PASS `exit 0`. | Fixed |

### 4. Kết luận nghiệm thu Vòng 1
- **Quyết định:** **PASS** — Đóng **Vòng 1 (`Done`)**, sẵn sàng mở **Vòng 2: Landing Page (`taste-skill`), Đăng nhập/Đăng ký & Chứng thư Công khai (`SCR-01`, `SCR-02`, `SCR-07`)**.

---

## Vòng 2: Landing Page (`taste-skill`), Đăng nhập/Đăng ký & Chứng thư Công khai — Trạng thái: PASS
- **Ngày kiểm thử:** 2027-01-01
- **Phạm vi:** `SCR-01` (`/`), `SCR-02` (`/login`), `SCR-07` (`/proof/[code]`)
- **Kết quả tự động:** `npx tsc --noEmit` (`exit 0`), `npm run lint` (`exit 0`, **0 warning** trên toàn bộ file Vòng 2), `npm run build` (`exit 0`, 9/9 routes).
- **Đối chiếu Wireframe & Spec:** Landing Page tuân thủ `taste-skill` (chống AI slop, bảng đối chiếu thực tế, gắn nhãn rõ mẫu minh họa, tra cứu Chứng thư công khai); `/login` hỗ trợ tự đăng ký GV/HR tạo tổ chức dùng thử 20 lượt Verified; `/proof/[code]` tối ưu `@media print`, sao chép link, hiển thị Public-safe không lộ dữ liệu nhạy cảm.
- **Kết luận:** **PASS** — Đóng Vòng 2, đẩy Git và mở Vòng 3.

---

## Vòng 3: Cổng Sinh viên & Phòng thi Vấn đáp Focus Mode — Trạng thái: PASS
- **Ngày kiểm thử:** 2027-01-01
- **Phạm vi:** `SCR-03` (`/student`), tách file 892 dòng cũ thành 3 custom hooks (`useWebcam`, `useVoiceViva`, `useAntiCheat`) + 5 component (`UploadStep`, `ConsentCameraStep`, `VivaRoom`, `SessionResult`, `SessionHistoryList`) + `student/page.tsx` (118 dòng).
- **Kết quả tự động:** `npx tsc --noEmit` (`exit 0`), `npm run lint` (`exit 0`, **0 warning** trên toàn bộ 9 file Vòng 3), `npm run build` (`exit 0`).
- **Đối chiếu Wireframe & Spec:** Sửa dứt điểm bug `selectedAssignmentId = 1`, hỗ trợ tra mã `access_code`, xử lý `402` dẫn sang `/billing`, `409` tự đồng bộ lại, Focus Exam Mode 2 cột ẩn menu thừa, xử lý dịu nhẹ khi trình duyệt không có mic/camera.
- **Kết luận:** **PASS** — Đóng Vòng 3, đẩy Git và mở Vòng 4.

---

## Vòng 4: Cổng Giảng viên/HR (Heatmap + Duyệt 1-Click) & Thanh toán VietQR — Trạng thái: PASS
- **Ngày kiểm thử:** 2027-01-01
- **Phạm vi:** `SCR-04` (`/lecturer`: `CreateAssignmentModal`, `MisconceptionHeatmap`, `SessionReviewDrawer`, `lecturer/page.tsx`) và `SCR-05` (`/billing`: `CheckoutQrModal`, `billing/page.tsx`).
- **Kết quả tự động:** `npx tsc --noEmit` (`exit 0`), `npm run lint` (`exit 0`, **0 warning** trên toàn bộ 6 file Vòng 4), `npm run build` (`exit 0`).
- **Đối chiếu Wireframe & Spec:** Giảng viên/HR chỉ thấy dữ liệu tổ chức mình, sao chép nhanh `access_code`, Heatmap gom đúng theo `misconception_concept` thực, duyệt Proof Card trong Drawer 560px không mất ngữ cảnh; Billing phân 3 phân khúc, Modal VietQR có nút sao chép từng trường & fallback khi ảnh QR lỗi.
- **Kết luận:** **PASS** — Đóng Vòng 4, đẩy Git và mở Vòng 5.
