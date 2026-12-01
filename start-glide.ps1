Write-Host "=== Glide v2.0 Full-Stack Launcher (.NET 10 + PostgreSQL + React 19) ===" -ForegroundColor Cyan

# 1. Check PostgreSQL 18 service
$pgSvc = Get-Service -Name "postgresql*" -ErrorAction SilentlyContinue | Select-Object -First 1
if ($pgSvc -and $pgSvc.Status -ne "Running") {
    Write-Host "PostgreSQL servisi ($($pgSvc.Name)) baslatiliyor..." -ForegroundColor Yellow
    try {
        Start-Service $pgSvc.Name -ErrorAction Stop
        Write-Host "PostgreSQL baslatildi." -ForegroundColor Green
    } catch {
        Write-Host "UYARI: PostgreSQL servisini baslatmak icin PowerShell'i Yonetici olarak calistirin veya services.msc uzerinden '$($pgSvc.Name)' servisini baslatin." -ForegroundColor Red
    }
}

# 2. Launch Backend (.NET 10 WebAPI on http://localhost:5205) + Frontend (Vite on http://localhost:5173)
Set-Location "$PSScriptRoot\frontend"
npm run dev:full
