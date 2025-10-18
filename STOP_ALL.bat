@echo off
REM ========================================
REM Stop ALL services
REM ========================================

echo.
echo Stopping all services...
echo.

REM Kill Node.js processes
taskkill /F /IM node.exe 2>nul

REM Kill Python processes (be careful if you have other Python apps running)
taskkill /F /FI "WINDOWTITLE eq Backend - Node.js*" 2>nul
taskkill /F /FI "WINDOWTITLE eq TTS Service - Python*" 2>nul
taskkill /F /FI "WINDOWTITLE eq Frontend - HTTP Server*" 2>nul

echo.
echo All services stopped!
echo.
pause

