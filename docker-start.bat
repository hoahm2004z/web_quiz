@echo off
echo ================================================
echo    KHOI DONG DU AN QUIZ APP VOI DOCKER
echo ================================================
echo.

REM Kiem tra Docker dang chay
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Docker chua duoc khoi dong!
    echo Vui long khoi dong Docker Desktop va thu lai.
    pause
    exit /b 1
)

echo [1/4] Dung cac container cu (neu co)...
docker-compose down

echo.
echo [2/4] Build lai images...
docker-compose build --no-cache

echo.
echo [3/4] Khoi dong tat ca services...
docker-compose up -d

echo.
echo [4/4] Cho database khoi tao...
timeout /t 10 /nobreak >nul

echo.
echo ================================================
echo    CAC DICH VU DANG CHAY:
echo ================================================
docker-compose ps

echo.
echo ================================================
echo    TRUY CAP UNG DUNG:
echo ================================================
echo Frontend:  http://localhost:8080/frontend/pages/index.html
echo Backend:   http://localhost:3000/health
echo TTS:       http://localhost:5000/health
echo Database:  localhost:5432
echo.
echo ================================================
echo    QUAN LY DOCKER:
echo ================================================
echo - Xem logs:        docker-compose logs -f
echo - Dung services:   docker-compose down
echo - Khoi dong lai:   docker-compose restart
echo ================================================
echo.
pause

