# Hướng dẫn Triển khai Hybrid: Cloudflare Workers + Azure Container Apps + PostgreSQL

Kiến trúc triển khai chuẩn sản phẩm (**Phương án B**):
- **Frontend (Next.js 15):** Chạy trên **Cloudflare Workers** (`@opennextjs/cloudflare` + `wrangler.jsonc`) — độ trễ thấp, CDN + SSL + WAF miễn phí.
- **Backend (FastAPI + Alembic):** Chạy trên **Azure Container Apps** (region `southeastasia` — Singapore, gần Việt Nam nhất), scale-to-zero tiết kiệm chi phí.
- **Database (PostgreSQL 16):** Dùng **Supabase / Neon Postgres (Free tier \$0)** để triển khai trong 2 phút, hoặc **Azure Database for PostgreSQL – Flexible Server**.

---

## Bước 1: Chuẩn bị chuỗi kết nối PostgreSQL (`DATABASE_URL`)

Chọn 1 trong 2 nguồn:

### Cách 1 (Nhanh nhất & Miễn phí \$0): Neon hoặc Supabase Postgres
1. Tạo 1 project PostgreSQL miễn phí trên **Neon** (`neon.tech`) hoặc **Supabase** (`supabase.com`, chọn region Singapore).
2. Lấy chuỗi kết nối dạng:
   ```text
   postgresql://user:password@host:5432/dbname?sslmode=require
   ```
   *(Backend tự động chuẩn hóa cả `postgres://` sang `postgresql://` và tự chạy `alembic upgrade head` lúc khởi động container.)*

### Cách 2 (Toàn bộ trên Azure): Azure Database for PostgreSQL – Flexible Server
```powershell
az group create --name rg-vivaverify --location southeastasia
az postgres flexible-server create `
  --resource-group rg-vivaverify `
  --name vivaverify-pg-01 `
  --location southeastasia `
  --admin-user vivaadmin `
  --admin-password "<MatKhauManh123!>" `
  --sku-name Standard_B1ms `
  --tier Burstable `
  --storage-size 32 `
  --database-name vivaverify `
  --public-access 0.0.0.0
```
Chuỗi kết nối thu được:
```text
postgresql://vivaadmin:<MatKhauManh123!>@vivaverify-pg-01.postgres.database.azure.com:5432/vivaverify?sslmode=require
```

---

## Bước 2: Deploy FastAPI Backend lên Azure Container Apps (Không cần cài Docker Desktop)

Chạy script đã dựng sẵn tại gốc dự án (Azure sẽ tự build Docker image trên Cloud):

```powershell
.\deploy\deploy-azure-backend.ps1 `
  -DatabaseUrl "postgresql://..." `
  -GeminiApiKey "<GEMINI_API_KEY_CUA_BAN>"
```

Script tự động:
1. Đăng nhập Azure (nếu chưa login), đăng ký provider `Microsoft.App`, tạo Resource Group `rg-vivaverify` (`southeastasia`).
2. Build & deploy `backend/Dockerfile` lên `vivaverify-api` (tự chạy `alembic upgrade head` + nạp seed mẫu lần đầu).
3. Sinh tự động `SECRET_KEY` (64 ký tự) & `WEBHOOK_SECRET` (48 ký tự) lưu an toàn trong **Azure Container App Secrets** với `APP_ENV=production`.
4. Bật scale `0 → 3` replica và in ra đường dẫn HTTPS dạng `https://vivaverify-api.<env>.southeastasia.azurecontainerapps.io`.

Kiểm tra nhanh Backend sống: mở `https://vivaverify-api.<env>.southeastasia.azurecontainerapps.io/api/health` → trả về `"status": "ok", "db_ok": true`.

---

## Bước 3: Deploy Next.js 15 Frontend lên Cloudflare Workers

Chạy script deploy Frontend với URL Backend vừa nhận ở Bước 2:

```powershell
.\deploy\deploy-cloudflare-frontend.ps1 `
  -ApiUrl "https://vivaverify-api.<env>.southeastasia.azurecontainerapps.io"
```

Script tự động:
1. Mở trình duyệt đăng nhập **Cloudflare Wrangler** (chỉ cần làm 1 lần).
2. Build gói Next.js 15 standalone + bundle Worker bằng `@opennextjs/cloudflare` (`npm run cf:deploy`).
3. Xuất bản lên `https://vivaverify-web.<subdomain>.workers.dev`.

---

## Bước 4: Mở CORS cho domain Cloudflare trên Azure Backend

Sau khi có URL Workers (và/hoặc tên miền riêng như `https://vivaverify.vn`), chạy 1 lệnh:

```powershell
az containerapp update `
  --name vivaverify-api `
  --resource-group rg-vivaverify `
  --set-env-vars "FRONTEND_URL=https://vivaverify-web.<subdomain>.workers.dev" "CORS_ORIGINS=https://vivaverify.vn,https://www.vivaverify.vn"
```

---

## Bước 5 (Tùy chọn): Gắn tên miền riêng & CI/CD GitHub Actions

- **Tên miền riêng:**
  - Frontend: Cloudflare Dashboard → **Workers & Pages** → `vivaverify-web` → **Settings → Domains & Routes → Add Custom Domain** (`vivaverify.vn`).
  - Backend: Azure Portal → `vivaverify-api` → **Custom domains** → trỏ CNAME `api.vivaverify.vn` (Cloudflare DNS Proxy bật SSL Full Strict).
- **CI/CD tự động:** File `.github/workflows/deploy-hybrid.yml` đã sẵn sàng — chỉ cần thêm các Secrets (`AZURE_CREDENTIALS`, `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`) và Variable (`NEXT_PUBLIC_API_URL`) trong GitHub Repository Settings.
