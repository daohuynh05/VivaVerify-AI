# VivaVerify AI — Nền tảng SaaS Vấn đáp Socratic Tiếng Việt & Xác thực Năng lực Thật

Hệ thống sản phẩm đầu cuối (End-to-End SaaS) kiến trúc Microservices **Next.js (App Router) + FastAPI (Python) + SQLAlchemy (SQLite local / PostgreSQL production)** tích hợp **AI Provider Adapter** (Gemini API / OpenAI / VNPT AI Sovereign / Local Fallback), quản trị đa tổ chức (Multi-tenant) và thanh toán VietQR tự động.

## 1. Cấu trúc Dự án
- `backend/` — FastAPI Microservice: Auth JWT + RBAC, AI Provider Adapter (`app/adapters/ai_adapter.py`), PDF Claim-Evidence Graph (`app/services/pdf_parser.py`), Socratic Counterfactual Engine (`app/services/viva_engine.py`), Billing VietQR & Webhook (`app/routers/billing.py`), Super Admin Control Tower (`app/routers/admin.py`).
- `frontend/` — Next.js 15 + Tailwind CSS:
  - `/` — Landing Page thương mại & Tra cứu Chứng thư công khai
  - `/login` — Đăng nhập / Đăng ký + Chuyển nhanh 4 vai trò Demo
  - `/student` — Cổng Sinh viên / Ứng viên (Upload PDF, Consent NĐ 13, Webcam eKYC, Vấn đáp giọng nói `vi-VN`, SmartUX Mock vs Verified)
  - `/lecturer` — Cổng Giảng viên & HR (Tạo học phần, Bản đồ Ngộ nhận Tập thể Heatmap, Duyệt Proof Card 45s 1-click)
  - `/admin` — Trung tâm Super Admin (Doanh thu, Biên lợi nhuận gộp, Duyệt VietQR, Quản lý Tenant/User, Chuyển đổi AI Provider live, AI Token Logs & NĐ 13 Purge)
  - `/billing` — Bảng giá B2B Đại học / B2C Sinh viên Pro / B2B HR Tech & Thanh toán mã VietQR thật
  - `/proof/[code]` — Trang Chứng thư Xác thực Năng lực công khai chia sẻ cho Nhà tuyển dụng / Hội đồng

## 2. Chạy nhanh trên máy (Local Development)

### Cách 1: 1 lệnh PowerShell
```powershell
.\start-local.ps1
```

### Cách 2: Chạy thủ công 2 cửa sổ terminal
**Backend (http://localhost:8000 | Swagger Docs: http://localhost:8000/docs):**
```powershell
cd backend
.\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
```

**Frontend (http://localhost:3000):**
```powershell
cd frontend
npm run dev
```

## 3. Tài khoản Demo Khởi tạo Sẵn
| Vai trò | Email | Mật khẩu | Cổng truy cập |
|---|---|---|---|
| **Super Admin** | `admin@vivaverify.vn` | `admin123` | `/admin` |
| **Giảng viên PTIT** | `giangvien@ptit.edu.vn` | `gv123456` | `/lecturer` |
| **HR Tech Recruiter** | `hr@fsoft.com.vn` | `hr123456` | `/lecturer` |
| **Sinh viên PTIT** | `sinhvien@ptit.edu.vn` | `sv123456` | `/student` |

## 4. Cắm API Key Thương mại (Gemini / OpenAI / VNPT AI)
Sao chép `backend/.env.example` thành `backend/.env` và điền key tương ứng:
```env
AI_PROVIDER=auto
GEMINI_API_KEY=AIza...
# Hoặc OPENAI_API_KEY=sk-...
# Hoặc VNPT_ACCESS_TOKEN=... (khi triển khai lên hạ tầng Sovereign VNPT Cloud)
```
Ngoài ra, Super Admin có thể chuyển đổi nóng AI Provider và cấu hình tài khoản ngân hàng nhận tiền VietQR ngay tại `/admin` → tab **AI Provider & Thanh toán**.

## 5. Triển khai Production (Docker Compose + PostgreSQL)
```bash
docker compose up -d --build
```
