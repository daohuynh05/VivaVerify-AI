# Technical Specification — VivaVerify AI (V1.0)

- **Phiên bản:** v1.0
- **Trạng thái:** Approved *(Đã chốt ngày 2027-01-01)*
- **Tham chiếu PRD:** `docs/01-prd.md`

---

## 1. Tech Stack đã chốt

| Lớp | Công nghệ & Phiên bản | Lý do chọn |
| :--- | :--- | :--- |
| **Frontend** | Next.js `15.1.6` (App Router) + React `19` + TypeScript `5.7` + Tailwind CSS `3.4` + `lucide-react` | Giữ nền build sẵn đang xanh, **xây mới hoàn toàn tầng giao diện (`src/`)** theo kiến trúc component sạch, không dùng `any`, bổ sung `eslint` (`next/core-web-vitals`, `next/typescript`). |
| **Backend API** | Python `3.13` + FastAPI `0.115.6` + Pydantic v2 (`2.10.4`) + Uvicorn `0.34` | Đã có khung chuẩn hóa tốt, hiệu năng cao, Swagger docs tự động, dễ gắn SDK AI Python. |
| **Database & Migration** | SQLAlchemy `2.0.36` + **Alembic** (`render_as_batch=True`) — SQLite (local) / PostgreSQL (production) | Khắc phục lỗi lệch schema khi phát triển tăng trưởng; `render_as_batch=True` chạy mượt trên cả SQLite và PostgreSQL. |
| **Auth & Security** | JWT (`HS256`, `python-jose`) + `bcrypt` + RBAC + Multi-tenant Guard + `WEBHOOK_SECRET` | Tương thích kiến trúc hiện tại, bổ sung kiểm tra ownership/tenant chặt chẽ và bảo vệ webhook thanh toán. |
| **AI & Document Engine** | `AI Provider Adapter` (`google-genai`, `openai`, `httpx` cho VNPT SmartBot, Deterministic Fallback) + `pypdf` | Giữ linh hoạt chuyển đổi nhà cung cấp AI nóng ở Admin, nâng cấp thêm thao tác `rephrase` và lưu `misconception_concept`. |
| **Proctoring (Mở rộng V2)** | `ProctoringAdapter` (V1: `BrowserCameraConsentAdapter`; V2 sẵn sàng cắm `FaceTrackingAdapter` / `VnptEkycAdapter`) | Cho phép mở rộng Face Tracking & Face Recognition ở V2 mà không đổi hợp đồng API lõi. |
| **Testing & QA** | `pytest` (Backend unit + integration + security/multi-tenant regression) · `tsc --noEmit` + `next lint` + `next build` + Browser Check + `CodeRabbit` | Đảm bảo kiểm chứng thực chứng theo kỷ luật TDD & Verification Before Completion. |

---

## 2. Kiến trúc hệ thống & Cấu trúc thư mục

### Phong cách kiến trúc
- **Modular Monolith tách biệt Frontend / Backend** qua REST JSON API.
- **Backend** tuân thủ phân lớp rõ ràng: `routers/` (HTTP + Auth/RBAC) → `services/` (nghiệp vụ, tenant guard, viva engine, billing, proctoring) → `adapters/` (AI Provider, Proctoring) → `models/` (SQLAlchemy ORM + Alembic migrations).
- **Frontend** xây mới hoàn toàn theo cấu trúc **Feature-based + Design System Tokens**: tách nhỏ mỗi cổng thành các component & custom hook chuyên biệt (không page nào vượt ~200–250 dòng), định nghĩa đầy đủ TypeScript types trong `src/types/`.

### Luồng dữ liệu chính
```text
[Browser: Next.js 15 App]
   ├── Landing (/) & Public Proof (/proof/[code])  ──► GET /api/viva/proof/{code}
   ├── Auth (/login)                               ──► POST /api/auth/login|register
   ├── Student Portal (/student)                   ──► Upload PDF -> Camera/Consent -> Socratic Turns -> Proof Card
   ├── Lecturer/HR Portal (/lecturer)              ──► Org Assignments -> Misconception Heatmap -> 1-Click Review
   ├── Billing (/billing)                          ──► Plans -> VietQR Checkout -> SePay Webhook (Signed)
   └── Super Admin (/admin)                        ──► KPIs, Orgs, Users, Tx Approve, AI Settings, ND13 Purge
            │
            ▼ (REST JSON + Bearer JWT)
[FastAPI Backend]
   ├── Security & Tenant Guard (JWT + RBAC + Org/Owner isolation)
   ├── Services: pdf_parser | viva_engine | billing_service | analytics_service
   ├── Adapters: ai_adapter (Gemini/OpenAI/VNPT/Fallback) | proctoring_adapter (V1 Camera+Consent -> V2 Face Track/Recog)
   └── SQLAlchemy 2.0 + Alembic ──► SQLite (local) / PostgreSQL (production)
```

### Cấu trúc thư mục chuẩn sau chuẩn hóa

```text
VerifyViva/
├── docs/
│   ├── 01-prd.md
│   ├── 02-tech-spec.md
│   ├── 03-wireframe.md
│   ├── 04-roadmap.md
│   ├── 05-qa-report.md
│   └── decisions.md
├── backend/
│   ├── alembic/                      # [MỚI] Quản lý DB migrations (render_as_batch=True)
│   ├── alembic.ini                   # [MỚI]
│   ├── app/
│   │   ├── main.py
│   │   ├── core/
│   │   │   ├── config.py             # Bổ sung WEBHOOK_SECRET, MAX_UPLOAD_MB, prod secret guard
│   │   │   ├── database.py
│   │   │   ├── security.py           # JWT + RBAC + Tenant/Ownership helpers
│   │   │   └── seed.py
│   │   ├── models/
│   │   │   └── models.py             # Bổ sung misconception_concept, proctoring_metadata_json, unique constraint
│   │   ├── adapters/
│   │   │   ├── ai_adapter.py         # Bổ sung support cho rephrase & thống nhất JSON parser
│   │   │   └── proctoring_adapter.py # [MỚI] Interface mở sẵn cho Face Tracking & Face Recognition V2
│   │   ├── services/
│   │   │   ├── pdf_parser.py         # Kiểm tra file size/type & PDF scan rỗng
│   │   │   └── viva_engine.py        # Lưu misconception_concept thật, rephrase LLM, chấm điểm rubric chính xác
│   │   └── routers/
│   │       ├── auth.py
│   │       ├── assignments.py        # Lọc chặt organization_id + bỏ N+1
│   │       ├── viva.py               # Khóa IDOR, chặn nộp trùng turn_id, check consent/ekyc
│   │       ├── billing.py            # Xác thực WEBHOOK_SECRET + idempotency
│   │       └── admin.py              # Chặn reject giao dịch đã paid + bỏ N+1
│   └── tests/
│       ├── test_full_suite.py
│       └── test_security_and_edges.py # [MỚI] Test IDOR, multi-tenant, webhook auth, duplicate answer, upload limit
└── frontend/                          # [XÂY MỚI HOÀN TOÀN TẦNG UI TRONG src/]
    ├── eslint.config.mjs              # [MỚI] Next 15 FlatConfig (core-web-vitals + typescript)
    └── src/
        ├── types/                     # TypeScript interfaces đầy đủ (không dùng any)
        ├── lib/                       # api.ts, auth.ts, format.ts
        ├── hooks/                     # useAuth.ts, useWebcam.ts, useVoiceViva.ts, useAntiCheat.ts
        ├── components/
        │   ├── ui/                    # Button, Card, Badge, Modal, EmptyState, Alert, Skeleton, Tabs
        │   ├── layout/                # AppShell, PublicHeader, Sidebar
        │   ├── landing/               # Các section Landing Page theo chuẩn taste-skill
        │   ├── student/               # AssignmentPicker, UploadStep, ConsentCameraStep, VivaRoom, SessionResult
        │   ├── lecturer/              # AssignmentList, CreateAssignmentModal, MisconceptionHeatmap, SessionReviewDrawer
        │   ├── billing/               # PlanGrid, CheckoutQrModal, TransactionTable
        │   └── admin/                 # OverviewKpis, OrgManager, UserManager, TransactionApprovals, AiSettingsPanel, LogsPanel
        └── app/                       # Route entries mỏng (~40-100 dòng mỗi page)
            ├── page.tsx               # Landing Page + Tra cứu Chứng thư (taste-skill)
            ├── login/page.tsx
            ├── student/page.tsx
            ├── lecturer/page.tsx
            ├── billing/page.tsx
            ├── admin/page.tsx
            └── proof/[code]/page.tsx
```

---

## 3. Thiết kế dữ liệu & Thay đổi Schema (Data Model)

Giữ nguyên 10 bảng hiện có (`organizations`, `users`, `pricing_plans`, `transactions`, `assignments`, `viva_sessions`, `viva_turns`, `ai_usage_logs`, `system_settings`, `audit_logs`) và **nâng cấp có kiểm soát qua Alembic**:

| Bảng | Thay đổi / Bổ sung | Mục đích |
| :--- | :--- | :--- |
| `viva_turns` | Thêm cột `misconception_concept: String(200), nullable=True` | Lưu đúng tên khái niệm ngộ nhận do AI/heuristic chẩn đoán để **Lecturer Heatmap** gom nhóm chính xác thay vì gom theo mã câu hỏi. |
| `viva_turns` | Thêm `UniqueConstraint("session_id", "turn_index", name="uq_viva_turn_session_idx")` | Chống tuyệt đối sinh trùng lượt hỏi khi request nộp bài bị gọi đồng thời/nhấn đúp. |
| `viva_sessions` | Thêm cột `proctoring_metadata_json: Text, default="{}"` | Lưu trạng thái kiểm tra camera V1 (`camera_available`, `consent_version`, `device_info`) và sẵn cấu trúc JSON cho V2 (`face_tracking_events`, `face_match_confidence`, `provider`). |
| `viva_sessions` | Index trên `(assignment_id, created_at)` và `(student_id, created_at)` | Tăng tốc tải danh sách phiên & analytics, kết hợp `joinedload`/`selectinload` loại bỏ N+1 query. |
| `transactions` | Index trên `(user_id, created_at)` và `(status, created_at)` | Tăng tốc lịch sử giao dịch & bảng duyệt Admin. |

---

## 4. Hợp đồng API & Quy tắc Bảo mật (API Contract)

Tất cả endpoint giữ nguyên prefix `/api/...` để tương thích luồng nghiệp vụ, đồng thời siết chặt phân quyền & hợp đồng như sau:

| Endpoint | Method | Quyền truy cập & Tenant Isolation | Validation & Hành vi chuẩn hóa |
| :--- | :--- | :--- | :--- |
| `/api/health` | `GET` | Public | Trả `{status, service, version, db_ok}`. |
| `/api/auth/register` | `POST` | Public | Chỉ cho phép `student`, `lecturer`, `hr_recruiter`; `password >= 6` ký tự. `lecturer`/`hr_recruiter` tự tạo org dùng thử 20 Verified. |
| `/api/auth/login` | `POST` | Public | Trả JWT + `user` đã serialize; chặn user `is_active=false`. |
| `/api/auth/me` | `GET` | Authenticated | Trả hồ sơ & quota mới nhất. |
| `/api/assignments` | `GET` | Authenticated | **Multi-tenant chặt:** `super_admin` thấy tất cả; `lecturer`/`hr_recruiter`/`org_admin` chỉ thấy học phần thuộc `organization_id` của mình; `student` thấy học phần thuộc tổ chức mình + `b2c-public`, hoặc tìm theo `access_code` chính xác. |
| `/api/assignments` | `POST` | `super_admin`, `org_admin`, `lecturer`, `hr_recruiter` | Tự gắn `organization_id = current_user.organization_id`. |
| `/api/assignments/{id}/analytics` | `GET` | `super_admin`, `org_admin`, `lecturer`, `hr_recruiter` | **Check `a.organization_id == current_user.organization_id`** (trừ `super_admin`). Heatmap gom theo `misconception_concept` thật. Dùng eager loading bỏ N+1. |
| `/api/viva/my-sessions` | `GET` | Authenticated | Chỉ trả phiên của `current_user.id` (eager load `assignment`, `turns`). |
| `/api/viva/sessions` | `POST` | Authenticated | Check file size `<= 10MB`, định dạng hợp lệ, PDF có text trích xuất được; check `allow_mock`; trừ quota atomic; sinh câu 1. |
| `/api/viva/sessions/{id}` | `GET` | Authenticated | **Chống IDOR:** Chỉ cho phép `session.student_id == current_user.id`, hoặc `lecturer`/`hr_recruiter`/`org_admin` cùng `organization_id`, hoặc `super_admin`. |
| `/api/viva/sessions/{id}/ekyc` | `POST` | Owner / `super_admin` | Gọi `ProctoringAdapter.verify_session(...)`; lưu `consent_signed`, `ekyc_verified`, `proctoring_metadata_json`; chuyển status `uploaded` → `in_progress`. |
| `/api/viva/sessions/{id}/answer` | `POST` | Owner / `super_admin` | **Check bắt buộc:** `session.status` chưa `completed`/`reviewed`; nếu `mode == verified` bắt buộc `consent_signed == true`; **chống nộp trùng:** nếu `turn.student_answer` đã có → trả `409 Conflict`. Lưu `misconception_concept`. |
| `/api/viva/sessions/{id}/rephrase/{turn_id}` | `POST` | **Owner / `super_admin`** *(vá IDOR)* | Check `rephrase_used == false` & `turn.student_answer is None`; gọi `AI Provider Adapter` (`operation="rephrase"`) với fallback thông minh khi offline. |
| `/api/viva/sessions/{id}/review` | `POST` | `super_admin`, `org_admin`, `lecturer`, `hr_recruiter` | **Check cùng `organization_id`** (trừ `super_admin`); chỉ duyệt khi phiên đã `completed`/`reviewed`. |
| `/api/viva/proof/{proof_code}` | `GET` | Public | **Public-safe serializer:** Chỉ trả thông tin chứng thư (tên sinh viên, mã SV, học phần, tổ chức, điểm, chẩn đoán, rubric, tóm tắt, xác nhận giảng viên, trạng thái liêm chính tổng quát) — **không trả** `document_text`, email hay nội bộ hệ thống. |
| `/api/billing/plans` | `GET` | Public | Danh sách gói đang `is_active=true`. |
| `/api/billing/checkout` | `POST` | Authenticated | Tạo giao dịch `pending` + link VietQR thật. |
| `/api/billing/my-transactions` | `GET` | Authenticated | Eager load `plan`, bỏ N+1. |
| `/api/billing/webhook/sepay` | `POST` | **Webhook Secret Required** | Bắt buộc khớp `settings.WEBHOOK_SECRET` (header `X-Webhook-Secret` hoặc `payload.secret_token`); sai/thiếu → `401`. Idempotent nếu đã `paid`/`rejected`. |
| `/api/admin/*` | `GET/POST/PATCH` | `super_admin` only | Chặn Reject giao dịch đã `paid` (`400`); chặn tự khóa chính mình (`400`); bỏ N+1 query ở `organizations`, `users`, `transactions`. |

---

## 5. Xử lý lỗi, Validation & Bảo mật

- **Format lỗi thống nhất:** FastAPI chuẩn `{ "detail": "<Thông báo tiếng Việt rõ nghĩa>" }` kèm mã HTTP đúng ngữ nghĩa (`400` Bad Request, `401` Unauthorized, `402` Payment Required, `403` Forbidden, `404` Not Found, `409` Conflict, `413` Payload Too Large, `422` Validation Error).
- **Quản lý biến môi trường:** Cập nhật `backend/.env.example` bổ sung `WEBHOOK_SECRET`, `MAX_UPLOAD_MB=10`; cảnh báo / chặn khởi động nếu chạy `APP_ENV=production` với `SECRET_KEY` hoặc `WEBHOOK_SECRET` mặc định.
- **Bảo mật phía Frontend:** Tự động xóa session & điều hướng về `/login` khi gặp `401 Unauthorized` (trừ khi đang ở `/login` hoặc `/proof/[code]`); phân quyền route guard theo role ngay trong `useAuth` hook.

---

## 6. Chiến lược kiểm thử & Triển khai

- **Backend:**
  - Chạy migration: `.\.venv\Scripts\alembic.exe upgrade head`
  - Chạy test: `.\.venv\Scripts\python.exe -m pytest -v`
- **Frontend:**
  - Typecheck: `npx tsc --noEmit`
  - Lint: `npm run lint`
  - Build: `npm run build`
- **QA & Visual Verification:**
  - Review code tự động bằng `CodeRabbit` trước khi chốt vòng.
  - Kiểm tra thực tế trên trình duyệt ở 2 kích thước **Desktop (1440px)** và **Mobile (375px)** cho mọi màn hình mới.
