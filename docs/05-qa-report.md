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

---

## Vòng 5: Super Admin Control Tower & Nghiệm thu Toàn hệ thống — Trạng thái: PASS
- **Ngày kiểm thử:** 2027-01-01
- **Phạm vi:** `SCR-06` (`/admin` chia 5 tab component độc lập), gỡ bỏ toàn bộ code UI cũ (`Navbar.tsx`, token `vnpt` cũ), khóa chặt ESLint `@typescript-eslint/no-explicit-any: "error"` & `apiFetch<T = unknown>`, kiểm thử E2E trực tiếp trên trình duyệt cho đủ 7 route & 4 vai trò.

### 1. Bằng chứng kiểm tra tự động cuối cùng
| Kiểm tra | Lệnh thực thi | Kết quả | Chi tiết |
| :--- | :--- | :--- | :--- |
| Alembic Migration | `.\.venv\Scripts\alembic.exe current` | **PASS (`exit 0`)** | `8e860e7a6fca (head)` |
| Backend Pytest | `.\.venv\Scripts\python.exe -m pytest -v` | **PASS (`exit 0`)** | **18/18 passed** (Functional + Security/Multi-tenant/Edge cases) |
| Frontend TypeScript | `npx tsc --noEmit` | **PASS (`exit 0`)** | 0 lỗi TypeScript, strict `apiFetch<T = unknown>` |
| Frontend Strict ESLint | `npm run lint` | **PASS (`exit 0`)** | `✔ No ESLint warnings or errors` (`no-explicit-any: error`) |
| Frontend Production Build | `npm run build` | **PASS (`exit 0`)** | 9/9 routes biên dịch & tối ưu sạch |
| Live E2E Browser Check | Trình duyệt thật tại `http://localhost:3000` (1440px & 375px) | **PASS (5/5 luồng)** | 0 console error, 0 failed network request, 0 tràn ngang trên Desktop & Mobile |

### 2. Lỗi phát hiện khi kiểm thử trình duyệt thật & Đã sửa tận gốc
| ID | Mức độ | Phân loại | Mô tả lỗi | Nguyên nhân gốc & Cách sửa | Trạng thái |
| :--- | :--- | :--- | :--- | :--- | :--- |
| QA-501 | Critical | `CODE-BUG` | `/lecturer` và `/admin` rơi vào vòng lặp gọi API liên tục (`ERR_INSUFFICIENT_RESOURCES`) rồi đẩy về `/login`. | `useAuth({ requiredRoles: [...] })` nhận mảng literal mới mỗi lần render khiến `refreshUser` đổi reference và kích hoạt lại `useEffect`. Đã sửa gốc bằng chuỗi nguyên thủy `rolesKey = requiredRoles.join(",")` trong `useAuth.ts` và phụ thuộc `user?.id` / `user?.role` trên các trang; kiểm thử lại trình duyệt xác nhận mỗi API chỉ gọi đúng 1 lần (`200 OK`). | **Fixed & Verified** |
| QA-502 | Low | `CODE-BUG` | Modal VietQR ở `/billing` hơi sát mép dưới trên màn hình `1440x900`. | Giảm chiều cao ảnh QR từ `h-64` xuống `h-48` trong `CheckoutQrModal.tsx`; kiểm thử lại xác nhận các nút cuối nằm thoáng trong khung nhìn (`y = 783..827px`). | **Fixed & Verified** |

### 3. Kết luận nghiệm thu V1.0
- **Quyết định:** **PASS TOÀN HỆ THỐNG** — Toàn bộ 5/5 vòng phát triển đạt 100% Acceptance Criteria, tài liệu `docs/` khớp hoàn toàn với mã nguồn đang chạy. Sẵn sàng sử dụng thực tế!

---

## Nâng cấp Thẩm mỹ Impeccable (Đợt 1: Design System, `/`, `/login` & Đợt 2: `/student`) — Trạng thái: PASS
- **Ngày kiểm thử:** 2027-01-01
- **Tài liệu đối chiếu:** `docs/03-wireframe.md` (v1.1), `docs/decisions.md` (`DEC-13`)
- **Phạm vi đã hoàn thành theo yêu cầu dừng sau `/student`:**
  - **Đợt 1 (Commit `dd4ced0`):** Nền Design System (`layout.tsx`, `globals.css`, `tailwind.config.ts`, `Button`, `Card`, `Badge`, `Modal`, `AppShell` kèm thanh điều hướng mobile, `PublicHeader`), Landing Page (`/`), `ProofLookupBar`, và trang đăng nhập/đăng ký (`/login`).
  - **Đợt 2:** Toàn bộ 6 tệp của Cổng Sinh viên & Phòng thi Focus Mode (`student/page.tsx`, `UploadStep.tsx`, `SessionHistoryList.tsx`, `ConsentCameraStep.tsx`, `VivaRoom.tsx`, `SessionResult.tsx`).

### 1. Bằng chứng kiểm tra tự động & Trình duyệt trực tiếp
| Kiểm tra | Lệnh / Đối tượng | Kết quả | Chi tiết |
| :--- | :--- | :--- | :--- |
| Impeccable Craft Detector | `impeccable.cmd detect --json --changed` | **PASS (`exit 0`)** | Trả về `[]` (0 anti-pattern, 0 cảnh báo slop). |
| TypeScript & Strict ESLint | `npx tsc --noEmit` & `npm run lint` | **PASS (`exit 0`)** | 0 lỗi TypeScript, `✔ No ESLint warnings or errors`. |
| Production Build | `npm run build` | **PASS (`exit 0`)** | 9/9 routes dựng sạch, font variable `Newsreader` + `Be Vietnam Pro` + `JetBrains Mono` tải mượt. |
| Browser QA — `/` & `/login` | Desktop `1440×900` & Mobile `375×812` | **PASS** | 0 console error, 0 lỗi mạng, 0 tràn ngang; 4 nút tài khoản thử nghiệm trên `/login` hiển thị đủ email không cắt chữ. |
| Browser QA — `/student` (4 trạng thái) | `http://localhost:3000/student` (`1440×900` & `375×812`) | **PASS** | Đạt cả 4 trạng thái: Workspace Mode, Bước Đồng thuận NĐ 13 & Camera, Phòng thi Focus Mode 2 cột, Kết quả & Rubric + Transcript; Mobile `375px` (`html/body 369.3px <= 375px`, `0` phần tử tràn ngang, 0 console error, 0 HTTP >= 400). |

### 2. Lỗi phát hiện & Đã xử lý trong 2 đợt nâng cấp
| ID | Mức độ | Phân loại | Mô tả | Cách xử lý & Xác nhận | Trạng thái |
| :--- | :--- | :--- | :--- | :--- | :--- |
| QA-IMP-01 | Low | `CODE-BUG` | `impeccable detect` cảnh báo lớp nền lưới trang trí (`codex-grid-background`) trên `globals.css`. | Gỡ bỏ `.bg-archival-grid` và `.bg-navy-grid`; chạy lại `impeccable detect` trả về `[]`. | **Fixed & Verified** |
| QA-IMP-02 | Low | `CODE-BUG` | Email trên 4 nút đăng nhập mẫu ở `/login` bị cắt đuôi (`...`) trong lưới 2 cột. | Chuyển sang bố cục 1 cột gọn trên bảng Navy trái; kiểm tra lại trình duyệt hiển thị đủ 100% email. | **Fixed & Verified** |
| QA-IMP-03 | Medium | `CODE-BUG` | `Newsreader` (variable font có trục `opsz`) gây lỗi bộ nạp `@next/font/google` khi khai báo mảng `weight` tĩnh sau khi xóa sạch `.next/`. | Bỏ mảng `weight` tĩnh trên `Newsreader` trong `layout.tsx`; `npm run build` chạy sạch 31s không retry. | **Fixed & Verified** |
| QA-IMP-04 | High | `CODE-BUG` | Trên Mobile `375×812`, `/student` bị tràn ngang ra `601px` do grid column thiếu `min-w-0` khiến `<select>` học phần phình theo độ dài `<option>`. | Thêm `min-w-0` cho các cột grid trên `/student` (`student/page.tsx`, `ConsentCameraStep.tsx`, `VivaRoom.tsx`) và `max-w-full min-w-0 truncate` trên `<select>`; kiểm tra lại `375×812` xác nhận `overflowCount = 0` (`<select> 287.55px`). | **Fixed & Verified** |

---

## Đại tu Toàn bộ 7 Màn hình theo Thiết kế Figma Make (`it-team-workflow` v2.0 — Warm Organic EdTech) — Trạng thái: PASS TOÀN BỘ
- **Ngày kiểm thử:** 2027-01-01
- **Tài liệu đối chiếu:** `docs/03a-ui-brief-prompt.md`, `docs/03-design-system.md` (v2.0 Frozen), `docs/decisions.md` (`DEC-14`)
- **Phạm vi đã thay mới 100% (gỡ sạch giao diện cũ):**
  - Hệ UI Kit chuẩn dựa trên **Radix UI** (`@radix-ui/react-dialog`, `@radix-ui/react-select`, `@radix-ui/react-radio-group`, `@radix-ui/react-tabs`, `@radix-ui/react-slot`) + `recharts` + `clsx` + `tailwind-merge` + `WorkspaceShell` (Slim Left Icon Rail) + `PublicHeader` nổi.
  - Trang Showcase `/design-system` và toàn bộ 7 màn hình sản phẩm: `/`, `/login`, `/student` (4 trạng thái + Waveform TTS player), `/lecturer` (5 KPI Bento + bảng + Heatmap + Radix Review Drawer), `/proof/[code]` (in ấn `@media print`), `/billing` (VietQR Modal), `/admin` (5 tab quản trị).

### 1. Bằng chứng kiểm định mới nhất
| Kiểm tra | Phạm vi | Kết quả | Chi tiết |
| :--- | :--- | :--- | :--- |
| TypeScript & Strict ESLint | `npx tsc --noEmit` & `npm run lint` | **PASS (`exit 0`)** | `0` lỗi TypeScript, `✔ No ESLint warnings or errors`. |
| Production Build | `npm run build` | **PASS (`exit 0`)** | Dựng sạch **10/10 routes** (`/` → `/student`, `/lecturer`, `/proof/[code]`, `/billing`, `/admin`, `/login`, `/design-system`). |
| Live Browser E2E — `/design-system` & `/student` | `1440×900` & `375×812` | **PASS (5/5 kịch bản)** | 0 lỗi console, 0 lỗi mạng HTTP >= 400, 0 tràn ngang; Radix Select/Tabs/Radio/Dialog, Recharts, Waveform TTS & Focus Mode chạy mượt. |
| Live Browser E2E — `/`, `/proof/[code]`, `/login`, `/lecturer`, `/billing`, `/admin` | `1440×900` & `375×812` | **PASS (6/6 routes)** | 0 lỗi console, 0 lỗi mạng HTTP >= 400, 0 tràn ngang trên toàn bộ 7 màn hình; ngăn kéo duyệt bài `/lecturer` hiển thị trọn vẹn trong khung nhìn (`x=860.36px`, `width=580px`, `right=1440.35px`). |

### 2. Lỗi phát hiện khi kiểm thử trực tiếp & Đã sửa dứt điểm
| ID | Mức độ | Phân loại | Mô tả | Nguyên nhân & Cách sửa | Trạng thái |
| :--- | :--- | :--- | :--- | :--- | :--- |
| QA-V2-01 | Low | `CODE-BUG` | Padding ngang nút pill (`Button` size `md`) bị sát chữ. | Class `px-4.5` của Tailwind v4 không có trên Tailwind v3.4.17. Đổi sang `px-4`/`px-5`/`px-6` chuẩn v3. | **Fixed & Verified** |
| QA-V2-02 | Low | `CODE-BUG` | Nhãn thẻ KPI trên mobile `375px` bị cắt đuôi `...`. | Bỏ `truncate` trên `StatCard.tsx`, dùng `text-xs leading-snug sm:text-sm` để xuống 2 dòng thoáng. | **Fixed & Verified** |
| QA-V2-03 | High | `CODE-BUG` | Ngăn kéo `SessionReviewDrawer` trên `/lecturer` bị đứng ngoài mép phải (`x = 1440px`) khi mở ở `1440×900`. | Animation `animate-drawer-in` giữ trạng thái `translateX(100%)` trên môi trường giảm chuyển động/headless. Gỡ keyframe dịch ngang để ngăn kéo cố định chắc chắn tại `fixed inset-y-0 right-0`; kiểm thử lại xác nhận hiển thị đầy đủ tại `x = 860.36px..1440px`. | **Fixed & Verified** |
