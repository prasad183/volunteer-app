@echo off
echo ========================================
echo Starting Volunteer App Backend Server
echo ========================================
echo.

cd /d %~dp0

echo Checking environment variables...
if not exist .env (
    echo ERROR: .env file not found!
    echo Please create .env file from .env.example
    pause
    exit /b 1
)

echo.
echo Installing dependencies (if needed)...
call npm install

echo.
echo Starting server...
echo.
call npm run dev

pause

