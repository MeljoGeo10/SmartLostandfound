Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "   Starting Smart Lost & Found AI Recovery System" -ForegroundColor Cyan
Write-Host "========================================================" -ForegroundColor Cyan

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "`n[1/3] Starting Python AI Service on port 5001..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$scriptDir\ai-service'; python server.py"

Start-Sleep -Seconds 1

Write-Host "[2/3] Starting Backend API on port 5000..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$scriptDir\backend'; npm.cmd start"

Start-Sleep -Seconds 2

Write-Host "[3/3] Starting Frontend Dev Server on port 3000..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$scriptDir\frontend'; npm.cmd run dev"

Write-Host "`nAll 3 services launched successfully!" -ForegroundColor Cyan
Write-Host "Access the application at: http://localhost:3000" -ForegroundColor Yellow
