@echo off
echo ================================
echo    Starting AI-LCA Platform
echo ================================
echo.

REM Check if Python is available
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Python is not installed or not in PATH
    pause
    exit /b 1
)

REM Check if Node.js is available
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    pause
    exit /b 1
)

REM Check if npm is available
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: npm is not installed or not in PATH
    pause
    exit /b 1
)

echo Installing Python dependencies...
pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo ERROR: Failed to install Python dependencies
    pause
    exit /b 1
)

echo Installing FastAPI dependencies...
pip install fastapi uvicorn python-multipart
if %errorlevel% neq 0 (
    echo ERROR: Failed to install FastAPI dependencies
    pause
    exit /b 1
)

echo.
echo Installing Node.js server dependencies...
cd website\server
npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install server dependencies
    cd ..\..
    pause
    exit /b 1
)

echo.
echo Installing Node.js client dependencies...
cd ..\client
npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install client dependencies
    cd ..\..
    pause
    exit /b 1
)

cd ..\..

echo.
echo ================================
echo   Starting Application Services
echo ================================
echo.

echo Starting FastAPI backend on port 8001...
start "FastAPI Backend" cmd /k "python fastapi_backend.py"

echo Waiting 5 seconds for backend to start...
timeout /t 5 /nobreak >nul

echo Starting Node.js server and React client...
cd website\server
start "LCA Platform" cmd /k "npm run dev:full"

cd ..\..

echo.
echo ================================
echo     All Services Started!
echo ================================
echo.
echo FastAPI Backend: http://localhost:8001
echo React Frontend: http://localhost:5173
echo Node.js Server: http://localhost:3001
echo.
echo Press any key to exit...
pause >nul