@echo off
REM ========================================
REM Start ALL services at once
REM ========================================

cd /d "%~dp0"

echo.
echo ╔═══════════════════════════════════════════════════════╗
echo ║        Starting Quiz App - All Services               ║
echo ╚═══════════════════════════════════════════════════════╝
echo.
echo [1/3] Starting Backend (Node.js)...
echo [2/3] Starting TTS Service (Python)...
echo [3/3] Starting Frontend Server (Python HTTP)...
echo.

REM 1. Start Backend (Node.js) in new window
start "Backend - Node.js" cmd /k "cd /d %~dp0backend && npm run dev"

REM Wait 2 seconds
timeout /t 2 /nobreak >nul

REM 2. Start TTS Service (Python - NO VENV) in new window
start "TTS Service - Python" cmd /k "cd /d %~dp0python-tts && python main.py"

REM Wait 1 second
timeout /t 1 /nobreak >nul

REM 3. Start Frontend Server (Python HTTP) in new window
start "Frontend - HTTP Server" cmd /k "cd /d %~dp0 && python -m http.server 8080"

echo.
echo ╔═══════════════════════════════════════════════════════╗
echo ║               ALL SERVICES STARTED!                   ║
echo ╠═══════════════════════════════════════════════════════╣
echo ║  Backend:   http://localhost:3000                     ║
echo ║  TTS:       http://localhost:5000                     ║
echo ║  Frontend:  http://localhost:8080                     ║
echo ╚═══════════════════════════════════════════════════════╝
echo.
echo You can close this window now.
echo.
pause

