@echo off
REM Auto-run TTS Service - System Python only
echo ========================================
echo Starting TTS Service...
echo [Using system Python]
echo ========================================

REM Navigate to project root
cd /d "%~dp0.."

REM Run the TTS service with system Python
python python-tts\main.py

REM Keep window open if error occurs
if errorlevel 1 (
    echo.
    echo ========================================
    echo ERROR: Service failed to start
    echo ========================================
    pause
)

