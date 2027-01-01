param(
    [Parameter(Mandatory = $true)]
    [string]$DatabaseUrl,

    [string]$ResourceGroup = "rg-vivaverify",
    [string]$Location = "southeastasia",
    [string]$EnvironmentName = "env-vivaverify",
    [string]$AppName = "vivaverify-api",
    [string]$FrontendUrl = "http://localhost:3000",
    [string]$CorsOrigins = "",
    [string]$GeminiApiKey = "",
    [string]$AiProvider = "auto",
    [string]$SecretKey = "",
    [string]$WebhookSecret = ""
)

$ErrorActionPreference = "Stop"

function New-RandomHex([int]$Bytes = 32) {
    $buffer = New-Object byte[] $Bytes
    [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($buffer)
    return ([System.BitConverter]::ToString($buffer) -replace "-", "").ToLowerInvariant()
}

if (-not (Get-Command az -ErrorAction SilentlyContinue)) {
    throw "Chưa tìm thấy Azure CLI (az). Cài đặt tại https://aka.ms/installazurecliwindows"
}

Write-Host "[1/5] Kiểm tra phiên đăng nhập Azure CLI..." -ForegroundColor Cyan
$account = az account show --output json 2>$null
if ($LASTEXITCODE -ne 0 -or -not $account) {
    Write-Host "Chưa đăng nhập Azure. Mở trình duyệt để đăng nhập..." -ForegroundColor Yellow
    az login | Out-Null
}

if ([string]::IsNullOrWhiteSpace($SecretKey)) {
    $SecretKey = New-RandomHex 32
    Write-Host "Đã tự sinh SECRET_KEY bảo mật 64 ký tự." -ForegroundColor Green
}
if ([string]::IsNullOrWhiteSpace($WebhookSecret)) {
    $WebhookSecret = New-RandomHex 24
    Write-Host "Đã tự sinh WEBHOOK_SECRET bảo mật 48 ký tự." -ForegroundColor Green
}

Write-Host "[2/5] Cài đặt/cập nhật extension containerapp và tạo Resource Group ($ResourceGroup / $Location)..." -ForegroundColor Cyan
az extension add --name containerapp --upgrade --only-show-errors | Out-Null
az provider register --namespace Microsoft.App --wait | Out-Null
az provider register --namespace Microsoft.OperationalInsights --wait | Out-Null
az group create --name $ResourceGroup --location $Location --output none

Write-Host "[3/5] Build từ xa & triển khai FastAPI Backend lên Azure Container Apps (không cần Docker local)..." -ForegroundColor Cyan
$repoRoot = Split-Path -Parent $PSScriptRoot
$backendDir = Join-Path $repoRoot "backend"

az containerapp up `
    --name $AppName `
    --resource-group $ResourceGroup `
    --location $Location `
    --environment $EnvironmentName `
    --source $backendDir `
    --ingress external `
    --target-port 8000 `
    --output none

Write-Host "[4/5] Cấu hình Secrets, biến môi trường Production & Scale-to-Zero..." -ForegroundColor Cyan
$secrets = @(
    "database-url=$DatabaseUrl",
    "secret-key=$SecretKey",
    "webhook-secret=$WebhookSecret"
)
if (-not [string]::IsNullOrWhiteSpace($GeminiApiKey)) {
    $secrets += "gemini-api-key=$GeminiApiKey"
}

az containerapp secret set `
    --name $AppName `
    --resource-group $ResourceGroup `
    --secrets @secrets `
    --output none

$envVars = @(
    "APP_ENV=production",
    "DATABASE_URL=secretref:database-url",
    "SECRET_KEY=secretref:secret-key",
    "WEBHOOK_SECRET=secretref:webhook-secret",
    "FRONTEND_URL=$FrontendUrl",
    "CORS_ORIGINS=$CorsOrigins",
    "AI_PROVIDER=$AiProvider"
)
if (-not [string]::IsNullOrWhiteSpace($GeminiApiKey)) {
    $envVars += "GEMINI_API_KEY=secretref:gemini-api-key"
}

az containerapp update `
    --name $AppName `
    --resource-group $ResourceGroup `
    --min-replicas 0 `
    --max-replicas 3 `
    --cpu 0.5 `
    --memory 1.0Gi `
    --set-env-vars @envVars `
    --output none

Write-Host "[5/5] Lấy URL HTTPS của Backend..." -ForegroundColor Cyan
$fqdn = az containerapp show `
    --name $AppName `
    --resource-group $ResourceGroup `
    --query "properties.configuration.ingress.fqdn" `
    --output tsv

$apiUrl = "https://$fqdn"
Write-Host ""
Write-Host "=====================================================" -ForegroundColor Green
Write-Host "Backend VivaVerify AI đã sẵn sàng tại:" -ForegroundColor Green
Write-Host "  API URL:     $apiUrl" -ForegroundColor White
Write-Host "  Healthcheck: $apiUrl/api/health" -ForegroundColor White
Write-Host "  Swagger UI:  $apiUrl/docs" -ForegroundColor White
Write-Host "=====================================================" -ForegroundColor Green
Write-Host ""
Write-Host "Bước tiếp theo — Deploy Frontend lên Cloudflare Workers:" -ForegroundColor Yellow
Write-Host "  .\deploy\deploy-cloudflare-frontend.ps1 -ApiUrl `"$apiUrl`"" -ForegroundColor White
