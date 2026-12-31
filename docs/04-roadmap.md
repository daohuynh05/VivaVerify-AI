# Roadmap & Backlog — VivaVerify AI (V1.0 Chuẩn Hóa)

- **Trạng thái:** Approved *(Đã chốt ngày 2027-01-01)*
- **Tham chiếu:** `docs/01-prd.md`, `docs/02-tech-spec.md`, `docs/03-wireframe.md`, `docs/decisions.md`
- **Vòng hiện tại:** **Hoàn tất toàn bộ 5/5 Vòng (V1.0 Ready)**

---

## 1. Tổng quan 5 Vòng Phát Triển Tăng Trưởng

| Vòng | Tên vòng | Ưu tiên | Phạm vi (`FR-xx` / Màn hình) | Phụ thuộc | Trạng thái |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Vòng 1** | **Khóa Bảo mật Backend, Alembic & Nền Frontend Design System** | **P0** | Toàn bộ bảo mật/logic lõi `FR-01`→`FR-10` (Backend) + ESLint, Fonts, Design Tokens, `types/`, `lib/`, `components/ui/`, `layout/` (Frontend) | Không | **Done** |
| **Vòng 2** | **Landing Page (`taste-skill`), Đăng nhập/Đăng ký & Chứng thư Công khai** | **P0** | `FR-01`, `FR-07`, `FR-11` · `SCR-01` (`/`), `SCR-02` (`/login`), `SCR-07` (`/proof/[code]`) | Vòng 1 | **Done** |
| **Vòng 3** | **Cổng Sinh viên & Phòng thi Vấn đáp Focus Mode** | **P0** | `FR-02`, `FR-03`, `FR-04`, `FR-05`, `FR-06`, `FR-07` · `SCR-03` (`/student`) | Vòng 2 | **Done** |
| **Vòng 4** | **Cổng Giảng viên/HR (Heatmap + Duyệt 1-Click) & Thanh toán VietQR** | **P1** | `FR-02`, `FR-08`, `FR-09` · `SCR-04` (`/lecturer`), `SCR-05` (`/billing`) | Vòng 3 | **Done** |
| **Vòng 5** | **Super Admin Control Tower & Nghiệm thu Toàn hệ thống (QA + CodeRabbit)** | **P1** | `FR-10` · `SCR-06` (`/admin`) + Kiểm thử E2E trình duyệt (Desktop & Mobile) + CodeRabbit Audit toàn repo | Vòng 4 | **Done** |

---

## 2. Chi tiết từng vòng & Tiêu chí nghiệm thu (Acceptance Criteria)

### Vòng 1: Khóa Bảo mật Backend, Alembic & Nền Frontend Design System
- **Mục tiêu:** Vá triệt để toàn bộ lỗ hổng bảo mật/multi-tenant/logic trên Backend kèm test TDD chống hồi quy, thiết lập Alembic migration sạch, và dựng nền tảng Design System + UI primitives sạch cho Frontend mới.
- **Danh sách công việc:**
  - **Backend (`TDD` + `Context7`):**
    - [ ] Cài đặt & cấu hình **Alembic** (`render_as_batch=True`), tạo migration ban đầu thêm `viva_turns.misconception_concept`, `UniqueConstraint(session_id, turn_index)`, `viva_sessions.proctoring_metadata_json` và các index theo `docs/02-tech-spec.md`.
    - [ ] Bổ sung `WEBHOOK_SECRET`, `MAX_UPLOAD_MB=10` và guard môi trường `production` trong `config.py` + `.env.example`.
    - [ ] Tạo `app/adapters/proctoring_adapter.py` (V1 Camera + Consent NĐ 13, interface sẵn cho V2 Face Tracking & Recognition).
    - [ ] Vá toàn bộ bảo mật & Multi-tenant:
      - Chống IDOR ở `GET /api/viva/sessions/{id}` và `POST /api/viva/sessions/{id}/rephrase/{turn_id}`.
      - Cách ly chặt `organization_id` ở `GET /api/assignments`, `GET /api/assignments/{id}/analytics`, `POST /api/viva/sessions/{id}/review`.
      - Xác thực `WEBHOOK_SECRET` + idempotency ở `POST /api/billing/webhook/sepay`.
      - Chặn Reject giao dịch đã `paid` và chặn Super Admin tự khóa mình ở `admin.py`.
    - [ ] Vá toàn bộ bug logic Backend:
      - Chống nộp trùng `turn_id` (`409 Conflict`), chặn nộp khi phiên đã `completed`/`reviewed`, bắt buộc `consent_signed=true` ở chế độ `verified`.
      - Giới hạn file upload `<= 10MB`, whitelist định dạng, báo lỗi `400` khi PDF scan rỗng; chặn tạo phiên `mock` khi `allow_mock=false`.
      - Nâng cấp `rephrase` gọi `AI Provider Adapter` thật (kèm fallback).
      - Lưu `misconception_concept` thật vào từng `VivaTurn` và sửa `finalize_viva_session` + Lecturer Heatmap gom đúng theo khái niệm ngộ nhận.
      - Tạo Public-safe serializer cho `GET /api/viva/proof/{code}` (ẩn email, `document_text`, log nội bộ).
      - Khử N+1 query ở `assignments.py`, `billing.py`, `admin.py`, `viva.py` bằng eager loading / aggregation.
    - [ ] Viết bộ test mới `backend/tests/test_security_and_edges.py` phủ hết các ca bảo mật & edge-case.
  - **Frontend Foundation:**
    - [ ] Cấu hình ESLint Next.js 15 (`eslint.config.mjs` với `next/core-web-vitals`, `next/typescript`) và script `npm run lint`.
    - [ ] Nạp font `Be Vietnam Pro` + `JetBrains Mono` (`next/font/google`) trong `layout.tsx`, cài bộ Design Tokens Hướng A trong `globals.css` và `tailwind.config.ts`.
    - [ ] Tạo `src/types/` (TypeScript types đầy đủ, không `any`), `src/lib/` (`api.ts` có auto-logout 401, `auth.ts`, `format.ts`), `src/hooks/useAuth.ts`.
    - [ ] Tạo bộ UI primitives tái sử dụng sạch trong `src/components/ui/` (`Button`, `Card`, `Badge`, `Alert`, `EmptyState`, `Skeleton`, `Modal`, `Tabs`) và `src/components/layout/` (`PublicHeader`, `AppShell`).
- **Acceptance Criteria (QA/Tester đối chiếu):**
  - [x] `alembic upgrade head` chạy thành công trên SQLite sạch và không làm vỡ dữ liệu seed.
  - [x] `pytest -v` pass 100% cả `test_full_suite.py` lẫn `test_security_and_edges.py` (IDOR trả `403`, cross-tenant trả `403`, webhook sai secret trả `401`, nộp trùng turn trả `409`, file >10MB trả `413`, reject tx `paid` trả `400`).
  - [x] Frontend chạy xanh `npx tsc --noEmit`, `npm run lint`, và `npm run build` (`exit 0`).

---

### Vòng 2: Landing Page (`taste-skill`), Đăng nhập/Đăng ký & Chứng thư Công khai
- **Mục tiêu:** Xây mới hoàn toàn 3 màn hình public/onboarding (`SCR-01`, `SCR-02`, `SCR-07`) sạch sẽ, đúng chuẩn thẩm mỹ đã chốt và bỏ toàn bộ code UI cũ của 3 trang này.
- **Tham chiếu Spec:** `FR-01`, `FR-07`, `FR-11` | **Wireframe:** `SCR-01`, `SCR-02`, `SCR-07`
- **Danh sách công việc:**
  - [ ] Dựng mới Landing Page `/` (`src/components/landing/*` + `src/app/page.tsx`) theo `design-taste-frontend` + `taste-copywriting`, tích hợp ô tra cứu Chứng thư công khai dẫn sang `/proof/[code]`.
  - [ ] Dựng mới `/login` (`src/app/login/page.tsx`) hỗ trợ đăng nhập, đăng ký 3 vai trò (`student` / `lecturer` / `hr_recruiter`), tự hiện ô tên tổ chức (20 lượt Verified dùng thử) và khu vực đăng nhập thử nghiệm gắn nhãn rõ.
  - [ ] Dựng mới `/proof/[code]` (`src/app/proof/[code]/page.tsx`) theo giao diện Chứng thư học thuật, tối ưu in ấn `@media print`, sao chép liên kết, đủ 5 trạng thái UI.
- **Acceptance Criteria (QA/Tester đối chiếu):**
  - [ ] `tsc --noEmit`, `npm run lint`, `npm run build` đều PASS (`exit 0`).
  - [ ] Kiểm tra trực tiếp trên trình duyệt ở `1440px` và `375px`: không tràn ngang, không lỗi console, tra cứu Chứng thư thật mở đúng trang `/proof/[code]`, mã sai hiện Empty/404 thân thiện, đăng ký mới `lecturer`/`hr_recruiter` tạo tổ chức thành công và chuyển đúng cổng.

---

### Vòng 3: Cổng Sinh viên & Phòng thi Vấn đáp Focus Mode
- **Mục tiêu:** Thay thế hoàn toàn file 892 dòng cũ bằng hệ component & custom hooks sạch cho `/student` (`SCR-03`), chạy mượt trọn vẹn luồng Nộp bài → Đồng thuận NĐ 13 & Camera → Vấn đáp Focus Mode 2 cột → Kết quả & Proof Card.
- **Tham chiếu Spec:** `FR-02`, `FR-03`, `FR-04`, `FR-05`, `FR-06`, `FR-07` | **Wireframe:** `SCR-03`
- **Danh sách công việc:**
  - [ ] Tạo custom hooks sạch: `useWebcam.ts`, `useVoiceViva.ts` (TTS + Web Speech `vi-VN` có fallback), `useAntiCheat.ts` (theo dõi `tab_switch` và dọn listener sạch khi unmount).
  - [ ] Tạo các component theo bước: `AssignmentPicker`, `UploadStep` (chọn học phần + tra `access_code` + kéo thả PDF/TXT <= 10MB + sửa triệt để bug `selectedAssignmentId`), `ConsentCameraStep`, `VivaRoom` (Focus Exam Mode 2 cột Desktop / xếp dọc Mobile, nút Rephrase 1 lần, khóa double-submit), `SessionResult`.
  - [ ] Viết lại `src/app/student/page.tsx` mỏng, gọn, đủ 5 trạng thái UI (kể cả lỗi `402` dẫn sang `/billing`, `409` tự đồng bộ lại).
- **Acceptance Criteria (QA/Tester đối chiếu):**
  - [ ] Sinh viên chạy trọn vẹn luồng Mock & Verified từ đầu tới cuối tạo ra Proof Card xem được tại `/proof/[code]`.
  - [ ] Bấm *"Xin hỏi cách khác"* gọi AI thật và khóa sau lần 1; bấm gửi nhanh 2 lần không bị trùng câu hỏi.
  - [ ] Trình duyệt không có camera/mic vẫn hoàn thành bài thi bằng gõ chữ mượt mà, không crash console.
  - [ ] Kiểm tra trực tiếp trên trình duyệt `1440px` (Focus Mode 2 cột) và `375px` (Mobile), `tsc`/`lint`/`build` đều xanh.

---

### Vòng 4: Cổng Giảng viên/HR & Thanh toán VietQR
- **Mục tiêu:** Thay thế hoàn toàn `lecturer/page.tsx` (497 dòng) và `billing/page.tsx` (334 dòng) bằng kiến trúc component sạch, cách ly đúng tổ chức, hiển thị Heatmap ngộ nhận thật và luồng duyệt 1-click + VietQR mượt mà.
- **Tham chiếu Spec:** `FR-02`, `FR-08`, `FR-09` | **Wireframe:** `SCR-04`, `SCR-05`
- **Danh sách công việc:**
  - [ ] Xây mới `/lecturer` (`src/components/lecturer/*`): `AssignmentSidebar`, `CreateAssignmentModal`, `MisconceptionHeatmap` (gom theo `misconception_concept` thật), `SessionTable` (lọc trạng thái/cờ), `SessionReviewDrawer` (Drawer phải 560px xem đủ lượt hỏi–đáp, trích dẫn, cờ chống gian lận và duyệt 1-click).
  - [ ] Xây mới `/billing` (`src/components/billing/*`): `PlanGrid` (3 tab phân khúc B2C/B2B Edu/B2B HR), `CheckoutQrModal` (ảnh VietQR thật + nút sao chép STK/nội dung CK + fallback khi ảnh lỗi), `TransactionTable`.
- **Acceptance Criteria (QA/Tester đối chiếu):**
  - [ ] Giảng viên/HR tổ chức A chỉ thấy học phần & phiên thi của tổ chức A; tạo học phần mới nhận mã `access_code` sao chép được.
  - [ ] Heatmap hiển thị đúng tên khái niệm ngộ nhận thực; duyệt Proof Card trong Drawer cập nhật điểm chốt & trạng thái ngay trên bảng và trên trang công khai `/proof/[code]`.
  - [ ] Tạo đơn checkout trên `/billing` sinh đúng mã `VIVA...` và hiển thị trong lịch sử giao dịch; kiểm tra Desktop & Mobile + `tsc`/`lint`/`build` xanh.

---

### Vòng 5: Super Admin Control Tower & Nghiệm thu Toàn hệ thống
- **Mục tiêu:** Thay thế hoàn toàn `admin/page.tsx` (679 dòng) bằng 5 tab component độc lập, chạy nghiệm thu tổng thể toàn bộ ứng dụng trên cả 4 vai trò và quét chất lượng bằng CodeRabbit.
- **Tham chiếu Spec:** `FR-10` | **Wireframe:** `SCR-06`
- **Danh sách công việc:**
  - [ ] Xây mới `/admin` (`src/components/admin/*`): `OverviewKpis`, `TransactionApprovals` (khóa nút khi đã `paid`/`rejected`), `OrgManager`, `UserManager` (chặn tự khóa mình), `AiSettingsPanel` (đổi nóng AI Provider & VietQR), `LogsAndCompliancePanel` (AI Logs, Audit Logs, xóa NĐ 13 có modal xác nhận).
  - [ ] Xóa bỏ các file/mã thừa cũ không còn dùng.
  - [ ] Chạy kiểm định toàn hệ thống: `pytest`, `alembic`, `tsc`, `lint`, `build`, kiểm thử trình duyệt đủ 7 route (Desktop & Mobile) và review **CodeRabbit** toàn repo → ghi kết quả vào `docs/05-qa-report.md`.
- **Acceptance Criteria (QA/Tester đối chiếu):**
  - [ ] Toàn bộ 5 tab Super Admin hoạt động thực, dữ liệu đồng bộ ngay sau mỗi thao tác.
  - [ ] Không còn file page nào vượt quá ~200 dòng hoặc dùng `any` tràn lan; không còn lỗi Critical/High từ QA & CodeRabbit.
  - [ ] Tài liệu `docs/` khớp 100% với mã nguồn đang chạy.
