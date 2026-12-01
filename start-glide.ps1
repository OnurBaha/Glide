Write-Host "=== Glide v2.0 Full-Stack Launcher (.NET 10 + PostgreSQL + React 19) ===" -ForegroundColor Cyan

# 1. Start dedicated PostgreSQL container on port 5433 (zero conflict with port 5432)
Set-Location $PSScriptRoot
Write-Host "PostgreSQL Docker konteyneri baslatiliyor (port 5433)..." -ForegroundColor Yellow
docker compose up -d
if ($LASTEXITCODE -ne 0) {
    Write-Host "HATA: Docker Desktop calismiyor olabilir. Once Docker Desktop'i acip tekrar deneyin." -ForegroundColor Red
    exit 1
}

# 2. Launch Backend (.NET 10 WebAPI on http://localhost:5205) + Frontend (Vite on http://localhost:5173)
Set-Location "$PSScriptRoot\frontend"
npm run dev:full
