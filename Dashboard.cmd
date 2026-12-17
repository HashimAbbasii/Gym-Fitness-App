@echo off
cd /d "%~dp0"
.venv\Scripts\python.exe -c "import urllib.request; assert b'TEMPO' in urllib.request.urlopen('http://127.0.0.1:8741/', timeout=2).read()" 2>nul
if not errorlevel 1 (
    start "" http://127.0.0.1:8741/
    exit /b
)
.venv\Scripts\python.exe trainer.py --open
if errorlevel 1 pause
