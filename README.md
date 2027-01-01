# VivaVerify AI — Nền tảng Vấn đáp Socratic Tiếng Việt & Xác thực Năng lực Thật

![Next.js 15](https://img.shields.io/badge/Next.js-15.1.6-1E2329?style=flat-square&logo=nextdotjs)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-3B5239?style=flat-square&logo=fastapi)
![SQLAlchemy + Alembic](https://img.shields.io/badge/SQLAlchemy_2.0-Alembic-5B5C51?style=flat-square)
![Radix UI + Tailwind](https://img.shields.io/badge/Radix_UI-Tailwind_CSS-3B5239?style=flat-square)
![ND13 Compliant](https://img.shields.io/badge/N%C4%90_13%2F2023%2FN%C4%90--CP-Privacy_Ready-1E2329?style=flat-square)
[![Live Demo](https://img.shields.io/badge/Live_Demo-Cloudflare_Workers-3B5239?style=flat-square&logo=cloudflare)](https://vivaverify-ai.liptwo0.workers.dev/)

> **Trải nghiệm trực tiếp (Live Production):**
> - **Ứng dụng Web:** https://vivaverify-ai.liptwo0.workers.dev/
> - **Chứng thư công khai mẫu:** https://vivaverify-ai.liptwo0.workers.dev/proof/VV-2026-PTIT-8841
> - **API Docs (Azure Container Apps):** https://vivaverify-api.salmonhill-d441fe0e.eastasia.azurecontainerapps.io/docs
> *(Lưu ý: Backend chạy chế độ scale-to-zero trên Azure Container Apps nên request đầu tiên sau thời gian nghỉ có thể mất ~5–10 giây để khởi động.)*

**VivaVerify AI** là nền tảng SaaS vấn đáp Socratic tiếng Việt dành cho **Đại học (Giảng viên & Sinh viên)** và **Tuyển dụng kỹ thuật (HR Tech)**. Thay vì dự đoán xác suất câu chữ bằng máy dò AI dễ báo nhầm, hệ thống đọc trực tiếp báo cáo PDF hoặc mã nguồn bài nộp, đặt câu hỏi bẻ lái giả định bám sát từng số trang và phân tách rạch ròi 3 trạng thái:

- **Làm chủ kiến thức thật** — Lập luận nhân quả nhất quán khi giả định thực nghiệm thay đổi → Đề xuất cấp **Chứng thư Năng lực công khai (Proof Card)**.
- **Ngộ nhận tư duy** — Tự làm bài nhưng nhầm nguyên lý biên → Cấp **phản ví dụ Socratic gợi mở** và tổng hợp vào **Bản đồ Ngộ nhận Tập thể (Heatmap)** cho giảng viên.
- **Cảnh báo sao chép AI rỗng** — Trả lời tách rời số liệu bài nộp hoặc phát sinh rủi ro liêm chính cao → Gắn cờ ưu tiên để giảng viên/HR hậu kiểm trực tiếp.

---

## Trình diễn chức năng thực tế

### 1. Landing Page thương mại & Tra cứu Chứng thư Công khai (`/`, `/proof/[code]`)
Khách hàng, Hội đồng chấm thi hoặc Nhà tuyển dụng có thể tra cứu ngay Chứng thư năng lực theo mã định danh (`VV-YYYY-XXXXXX`), xem điểm tổng kết, nhận xét giảng viên, bảng điểm Rubric và in trực tiếp (`@media print`) mà không làm lộ nội dung bài nộp gốc hay email cá nhân theo Nghị định 13/2023/NĐ-CP.

![Landing Page và Tra cứu Chứng thư Công khai](docs/assets/demos/01-landing-and-proof.gif)

---

### 2. Cổng Sinh viên & Phòng thi Vấn đáp Focus Mode (`/student`)
- Quản lý hạn mức **Mock Viva** (tự luyện) & **Verified Viva** (thi xác thực), chọn học phần bằng Radix Select hoặc tra cứu mã lớp (`access_code`), tải PDF/TXT/Code (tối đa 10MB) hoặc dán văn bản.
- **Bước Đồng thuận NĐ 13 & Camera hiện diện** (tầng `ProctoringAdapter` V1 mở sẵn cho V2 Face Tracking & Face Recognition).
- **Phòng thi Focus Mode** ẩn hoàn toàn thanh điều hướng thừa, tích hợp thanh đọc câu hỏi **Waveform TTS (`vi-VN`)**, trả lời bằng giọng nói (Web Speech API) hoặc gõ lập luận, quyền **Xin hỏi cách khác (`1/1`)** không trừ điểm, trích dẫn `[Trang X]` cố định và bộ đếm tiến độ 4 lượt.

![Cổng Sinh viên và Phòng thi Vấn đáp Focus Mode](docs/assets/demos/02-student-viva-focus.gif)

---

### 3. Cổng Giảng viên / HR, Bản đồ Ngộ nhận & Duyệt Proof Card 1-Click (`/lecturer`)
- Giảng viên và HR tự đăng ký khởi tạo tổ chức độc lập kèm **20 lượt Verified dùng thử**, cách ly dữ liệu chặt theo `organization_id` (Multi-tenant).
- Tạo học phần/vị trí đánh giá (hỗ trợ đồ án nhóm Cross-Viva), sao chép nhanh mã lớp (`access_code`), xem **Phân bố chẩn đoán** và **Bản đồ Ngộ nhận Tập thể (Heatmap)** gom nhóm theo khái niệm thực tế.
- Mở **Ngăn kéo trượt phải (Review Drawer)** để xem đủ các lượt hỏi–đáp trích dẫn, tín hiệu liêm chính, nhập điểm chốt và **Duyệt Proof Card trong 45 giây**.

![Cổng Giảng viên, Bản đồ Ngộ nhận và Duyệt Proof Card 1-Click](docs/assets/demos/03-lecturer-heatmap-review.gif)

---

### 4. Thanh toán VietQR tự động & Trung tâm Quản trị Super Admin (`/billing`, `/admin`)
- Phân khúc bảng giá rõ ràng cho **Sinh viên (B2C)**, **Đại học (B2B)** và **Doanh nghiệp HR (B2B)**; sinh mã QR chuyển khoản thật qua `img.vietqr.io` kèm xác thực webhook bảo mật (`hmac.compare_digest` + chống cộng trùng idempotent).
- **Super Admin Control Tower** quản trị tập trung KPI doanh thu/MRR/chi phí AI, duyệt giao dịch thủ công, quản lý tổ chức & người dùng, chuyển nóng **AI Provider (Gemini / OpenAI / VNPT AI / Fallback)** và chạy lệnh hủy văn bản bài nộp quá hạn theo NĐ 13.

![Thanh toán VietQR và Trung tâm Super Admin](docs/assets/demos/04-billing-and-admin.gif)

---

## Tính năng kỹ thuật & Bảo mật nổi bật

| Nhóm tính năng | Chi tiết triển khai |
| :--- | :--- |
| **Multi-tenant & RBAC chặt chẽ** | Phân quyền JWT 5 vai trò (`student`, `lecturer`, `hr_recruiter`, `org_admin`, `super_admin`); chặn IDOR (`403`) trên toàn bộ endpoint phiên thi, rephrase, analytics và review chéo tổ chức. |
| **Claim-Evidence Graph & Zero-Hallucination Guard** | Bóc tách tối đa 6 luận điểm kèm số trang thật từ PDF/TXT/Code (`<= 10MB`), khóa số trang trích dẫn luôn nằm trong tập trang hợp lệ của bài nộp. |
| **Chống nộp trùng (Idempotency)** | Khóa `UniqueConstraint(session_id, turn_index)` ở DB và trả `409 Conflict` khi double-submit câu trả lời; webhook thanh toán chống cộng trùng quota. |
| **AI Provider Adapter linh hoạt** | Hỗ trợ chuyển đổi nóng giữa **Gemini**, **OpenAI**, **VNPT AI Sovereign** và **Deterministic Local Fallback** khi chưa có API key; lưu đầy đủ `AIUsageLog` token & chi phí ước tính. |
| **Kiến trúc Proctoring mở rộng V2** | Tầng `ProctoringAdapter` V1 ghi nhận hiện diện camera trình duyệt & đồng thuận NĐ 13 bắt buộc server-side, mở sẵn schema `proctoring_metadata_json` cho V2 Face Tracking & Face Recognition. |
| **Design System Warm Organic EdTech** | Đóng băng tại `docs/03-design-system.md` (xem trực tiếp tại `/design-system`): Radix UI primitives (`Select`, `RadioGroup`, `Tabs`, `Dialog`), `Recharts`, `Be Vietnam Pro` + `JetBrains Mono`, responsive không tràn ngang ở `375px` và `1440px`. |

---

## Kiến trúc hệ thống & Cấu trúc thư mục

```text
[Next.js 15 Frontend :3000]  ──(REST + JWT)──►  [FastAPI Backend :8000]
  ├─ Public: /, /login, /proof/[code]             ├─ Auth & Multi-tenant RBAC
  ├─ Portals: /student, /lecturer, /admin         ├─ PDF Claim-Evidence Parser
  ├─ Billing: /billing (VietQR)                   ├─ Socratic Engine & AI Adapter (Gemini/OpenAI/VNPT/Fallback)
  └─ Showcase: /design-system                     ├─ ProctoringAdapter (V1 Camera/NĐ13 -> V2 Face eKYC)
                                                  └─ SQLAlchemy 2.0 + Alembic (SQLite local / PostgreSQL prod)
```

```text
VerifyViva/
├── backend/
│   ├── alembic/                 # Migration schema chuẩn (render_as_batch=True)
│   ├── app/
│   │   ├── adapters/            # AI Provider Adapter & ProctoringAdapter
│   │   ├── routers/             # auth, assignments, viva, billing, admin
│   │   ├── services/            # pdf_parser, viva_engine, seed
│   │   ├── models.py            # 10 bảng SQLAlchemy + constraints/indexes
│   │   └── security.py          # JWT, password hashing, RBAC guards
│   └── tests/                   # 18 automated tests (Functional + Security TDD)
├── frontend/
│   └── src/
│       ├── app/                 # /, /login, /student, /lecturer, /billing, /admin, /proof/[code], /design-system
│       ├── components/          # ui (Radix primitives), layout (WorkspaceShell, PublicHeader), domain components
│       ├── hooks/               # useAuth, useWebcam, useVoiceViva, useAntiCheat
│       └── lib/                 # api.ts, auth.ts, cn.ts
├── docs/
│   ├── 01-prd.md                # Đặc tả yêu cầu nghiệp vụ & phân quyền
│   ├── 02-tech-spec.md          # Kiến trúc, ERD & API contract
│   ├── 03a-ui-brief-prompt.md   # Prompt khám phá UI gửi Stitch / Figma Make
│   ├── 03-design-system.md      # Design System & Component chuẩn đã đóng băng
│   ├── 04-roadmap.md            # Lộ trình 5 vòng tăng trưởng
│   ├── 05-qa-report.md          # Báo cáo kiểm định & kiểm thử trình duyệt
│   ├── decisions.md             # Nhật ký quyết định kiến trúc (ADR & Decision Log)
│   └── assets/demos/            # 4 ảnh GIF trình diễn chức năng
├── docker-compose.yml           # Triển khai Production (PostgreSQL + Backend + Frontend)
└── start-local.ps1              # Khởi chạy nhanh toàn hệ thống trên Windows
```

---

## Cài đặt & Chạy nhanh trên máy (Local Development)

### Yêu cầu môi trường
- **Python** `3.11+` (khuyến nghị `3.13`)
- **Node.js** `20+` & `npm`

### Cách 1: Khởi chạy 1 lệnh bằng PowerShell (Windows)
```powershell
.\start-local.ps1
```

### Cách 2: Chạy thủ công từng dịch vụ

**1. Backend (`http://localhost:8000` | Swagger UI: `http://localhost:8000/docs`):**
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\pip.exe install -r requirements.txt
Copy-Item .env.example .env
.\.venv\Scripts\alembic.exe upgrade head
.\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
```

**2. Frontend (`http://localhost:3000`):**
```powershell
cd frontend
npm install
npm run dev
```

---

## Tài khoản Demo khởi tạo sẵn

Khi khởi động lần đầu, hệ thống tự động nạp dữ liệu mẫu (học phần PTIT, các phiên vấn đáp, Chứng thư công khai mẫu `VV-2026-PTIT-8841` và bảng giá 5 gói cước):

| Vai trò | Email | Mật khẩu | Cổng truy cập |
| :--- | :--- | :--- | :--- |
| **Sinh viên PTIT** | `sinhvien@ptit.edu.vn` | `sv123456` | `/student` |
| **Giảng viên PTIT** | `giangvien@ptit.edu.vn` | `gv123456` | `/lecturer` |
| **HR Tech Recruiter** | `hr@fsoft.com.vn` | `hr123456` | `/lecturer` |
| **Super Admin** | `admin@vivaverify.vn` | `admin123` | `/admin` |

> Bạn cũng có thể đăng ký mới tài khoản **Giảng viên** hoặc **Tuyển dụng HR** tại `/login` (tab **Đăng ký**) để hệ thống tự động khởi tạo tổ chức độc lập kèm **20 lượt Verified miễn phí**.

---

## Cấu hình AI Provider & Thanh toán VietQR

Chỉnh sửa `backend/.env` (tham khảo `backend/.env.example`):

```env
APP_ENV=development
SECRET_KEY=vivaverify-change-this-secret-in-production
WEBHOOK_SECRET=vivaverify-webhook-secret-change-in-production
MAX_UPLOAD_MB=10
DATABASE_URL=sqlite:///./vivaverify.db
FRONTEND_URL=http://localhost:3000

# AI Provider: auto | gemini | openai | vnpt | fallback
AI_PROVIDER=auto
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash

# Thông tin nhận chuyển khoản VietQR
VIETQR_BANK_ID=MB
VIETQR_ACCOUNT_NO=0388999988
VIETQR_ACCOUNT_NAME=CONG TY CO PHAN VIVAVERIFY AI
```

Super Admin cũng có thể chuyển đổi nóng AI Provider và cấu hình tài khoản ngân hàng VietQR trực tiếp trên giao diện `/admin` → tab **AI Provider & VietQR**.

---

## Kiểm thử & Xác minh chất lượng

```powershell
# Backend: kiểm tra migration & chạy đủ 18 test (chức năng + bảo mật Multi-tenant/IDOR/Webhook)
cd backend
.\.venv\Scripts\alembic.exe current
.\.venv\Scripts\python.exe -m pytest -v

# Frontend: kiểm tra kiểu TypeScript strict, ESLint và production build
cd frontend
npx tsc --noEmit
npm run lint
npm run build
```

---

## Triển khai Production (Docker Compose + PostgreSQL)

```bash
docker compose up -d --build
```

> Lưu ý bảo mật: Khi đặt `APP_ENV=production`, backend sẽ từ chối khởi động nếu `SECRET_KEY` hoặc `WEBHOOK_SECRET` vẫn dùng giá trị mặc định.

---

## Tài liệu dự án (`docs/`)

- [PRD — Yêu cầu nghiệp vụ & Phân quyền](docs/01-prd.md)
- [Tech Spec — Kiến trúc, ERD & API Contract](docs/02-tech-spec.md)
- [Design System & Bộ Component chuẩn (Frozen v2.0)](docs/03-design-system.md)
- [Roadmap — Lộ trình 5 vòng phát triển](docs/04-roadmap.md)
- [QA & Test Report — Kết quả kiểm định E2E](docs/05-qa-report.md)
- [Hybrid Cloud Deployment — Cloudflare Workers + Azure Container Apps](docs/06-deployment-hybrid.md)
- [Decision Log — Nhật ký quyết định kiến trúc](docs/decisions.md)
