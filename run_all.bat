@echo off
TITLE Smart Lost and Found - Service Launcher
echo ========================================================
echo    Starting Smart Lost and Found AI System
echo ========================================================

echo [1/3] Starting Python AI Service on port 5001...
start "AI Service (Port 5001)" cmd /k "cd /d ""%~dp0ai-service"" && python server.py"

echo [2/3] Starting Backend API on port 5000...
start "Backend API (Port 5000)" cmd /k "cd /d ""%~dp0backend"" && npm.cmd start"

timeout /t 2 >nul

echo [3/3] Starting Frontend Dev Server on port 3000...
start "Frontend (Port 3000)" cmd /k "cd /d ""%~dp0frontend"" && npm.cmd run dev"

echo.
echo All services launched!
echo Access the application at: http://localhost:3000
echo.
