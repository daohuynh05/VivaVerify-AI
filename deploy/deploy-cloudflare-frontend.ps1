param(
    [Parameter(Mandatory = $true)]
    [string]$ApiUrl,

    [string]$AzureResourceGroup = "rg-vivaverify",
    [string]$AzureAppName = "vivaverify-api",
    [switch]$SkipAuthCheck
)

$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
$frontendDir = Join-Path $repoRoot "frontend"
$cleanApiUrl = $ApiUrl.Trim().TrimEnd("/")

Set-Location $frontendDir

if (-not $SkipAuthCheck) {
    Write-Host "[1/3] Kiểm tra đăng nhập Cloudflare Wrangler..." -ForegroundColor Cyan
    npx wrangler whoami 2>$null
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Chưa đăng nhập Cloudflare. Mở trình duyệt để xác thực Wrangler..." -ForegroundColor Yellow
        npx wrangler login
    }
}

Write-Host "[2/3] Build Next.js 15 cho Cloudflare Workers với NEXT_PUBLIC_API_URL=$cleanApiUrl ..." -ForegroundColor Cyan
$env:NEXT_PUBLIC_API_URL = $cleanApiUrl
$env:NEXT_TELEMETRY_DISABLED = "1"
npm run cf:deploy

Write-Host ""
Write-Host "[3/3] Hoàn tất deploy Frontend lên Cloudflare Workers!" -ForegroundColor Green
Write-Host "Hãy copy URL https://vivaverify-web.<subdomain>.workers.dev ở trên và cập nhật CORS cho Azure Backend bằng lệnh:" -ForegroundColor Yellow
Write-Host "  az containerapp update --name $AzureAppName --resource-group $AzureResourceGroup --set-env-vars `"FRONTEND_URL=https://vivaverify-web.<subdomain>.workers.dev`"" -ForegroundColor White
