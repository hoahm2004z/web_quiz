@echo off
REM Quick launcher for TTS Service - No venv needed
cd /d "%~dp0"

echo Starting TTS Service...
python python-tts\main.py

pause

