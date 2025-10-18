@echo off
echo ================================================
echo    CHAY DATABASE MIGRATION
echo ================================================
echo.

echo Dang chay migrations trong backend container...
docker-compose exec backend npm run migrate up

echo.
echo [OK] Migration hoan thanh.
echo.
pause

