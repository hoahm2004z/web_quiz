@echo off
echo ========================================
echo Testing TTS Service
echo ========================================
echo.

cd /d "%~dp0python-tts"

echo Step 1: Starting TTS Service...
echo.
python main.py

pause

