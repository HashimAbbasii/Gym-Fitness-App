@echo off
cd /d "%~dp0"
set "GYM_AI=D:\Development\GymAI"
set "UV_CACHE_DIR=%GYM_AI%\cache"
set "UV_PYTHON_INSTALL_DIR=%GYM_AI%\python"
set "PIP_CACHE_DIR=%GYM_AI%\pip"
set "TORCH_HOME=%GYM_AI%\torch"
set "HF_HOME=%GYM_AI%\huggingface"
set "TEMP=%GYM_AI%\tmp"
set "TMP=%TEMP%"
set "PATH=%GYM_AI%;%PATH%"
call .venv\Scripts\activate.bat
cmd /k
