@echo off
title AI-Driven Fake News Detection System Setup
color 0B
echo ==============================================================
echo      AI-Driven Fake News Detection System - Setup & Run
echo ==============================================================
echo.

:: 1. Check Python installation
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python is not installed or not added to your system PATH.
    echo Please install Python 3.9+ from https://www.python.org/downloads/
    echo (Make sure to check "Add Python to PATH" during installation)
    echo.
    pause
    exit /b 1
)

:: 2. Check and install uv package manager
where uv >nul 2>&1
if %errorlevel% neq 0 (
    echo [INFO] uv is not installed. Installing the uv package manager...
    powershell -ExecutionPolicy Bypass -Command "irm https://astral.sh/uv/install.ps1 | iex"
    
    :: Add uv to PATH for this session
    set "PATH=%USERPROFILE%\.local\bin;%PATH%"
    
    where uv >nul 2>&1
    if %errorlevel% neq 0 (
        echo [WARNING] uv installation succeeded but could not be added to PATH automatically.
        echo Falling back to standard python virtual environment...
        goto fallback
    )
)

echo [OK] uv is ready.
echo.

:: 3. Run uv sync to install dependencies
echo ==============================================================
echo [1/3] Syncing project virtual environment and packages...
echo ==============================================================
call uv sync
if %errorlevel% neq 0 (
    echo [WARNING] uv sync failed. Falling back to standard virtual environment...
    goto fallback
)
echo [OK] Dependencies synced.
echo.

:: 4. Download NLP / NLTK files
echo ==============================================================
echo [2/3] Downloading NLP NLTK resources...
echo ==============================================================
call uv run python scripts/download_nltk.py
echo.

:: 5. Launch app
echo ==============================================================
echo [3/3] Starting the Flask App Gateway...
echo ==============================================================
echo Server starting at http://127.0.0.1:5000
echo Admin credentials: admin / admin123
echo.
echo Opening browser...
start http://127.0.0.1:5000
call uv run python app.py
goto end

:fallback
echo.
echo ==============================================================
echo [FALLBACK] Setting up standard virtual environment...
echo ==============================================================
if not exist .venv (
    python -m venv .venv
)
call .venv\Scripts\activate
echo Installing packages...
pip install -r requirements.txt
if %errorlevel% neq 0 (
    pip install flask scikit-learn nltk pandas numpy joblib bcrypt
)
echo.
echo Downloading NLP NLTK resources...
python scripts/download_nltk.py
echo.
echo Starting the Flask App...
echo Server starting at http://127.0.0.1:5000
start http://127.0.0.1:5000
python app.py
goto end

:end
pause
