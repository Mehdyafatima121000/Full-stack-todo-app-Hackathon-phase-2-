@echo off
echo Starting Todo App - Backend and Frontend
echo.

REM Change to the backend directory using absolute path
cd /d %~dp0backend

REM Check if backend/main.py exists before starting
if not exist "main.py" (
    echo Error: main.py not found in backend directory!
    echo Please make sure you are running this script from the correct project directory.
    pause
    exit /b 1
)

REM Open a new terminal window for the Backend
start cmd /k "cd /d %~dp0backend && uvicorn main:app --reload --port 8000"

REM Wait 5 seconds to allow the backend to start
timeout /t 5 /nobreak >nul

REM Change to the frontend directory using absolute path
cd /d %~dp0frontend

REM Check if package.json exists in the frontend directory
if exist package.json (
    echo Starting frontend...
    npm run dev
) else (
    echo Error: package.json not found in frontend directory.
    echo Please make sure the frontend is properly set up.
    pause
)