# Khởi chạy nhanh cả Backend (FastAPI :8000) và Frontend (Next.js :3000) trên Windows
Write-Host "Dang khoi dong VivaVerify AI Backend (http://localhost:8000)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\backend'; .\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000"

Write-Host "Dang khoi dong VivaVerify AI Frontend (http://localhost:3000)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\frontend'; npm run dev"
