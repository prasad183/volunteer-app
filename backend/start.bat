@echo off
title Volunteer App Backend Server
color 0A
echo.
echo ========================================
echo   Volunteer App Backend Server
echo ========================================
echo.

cd /d %~dp0

echo [1/3] Checking environment...
if not exist .env (
    echo [ERROR] .env file not found!
    echo.
    echo Please create .env file:
    echo   1. Copy .env.example to .env
    echo   2. Or run: npm run setup
    echo.
    pause
    exit /b 1
)
echo [OK] .env file found
echo.

echo [2/3] Installing dependencies...
call npm install >nul 2>&1
if errorlevel 1 (
    echo [WARNING] npm install had issues, but continuing...
)
echo [OK] Dependencies ready
echo.

echo [3/3] Starting server...
echo.
echo ========================================
echo   Server Starting...
echo ========================================
echo.
echo Keep this window open while using the app!
echo Press Ctrl+C to stop the server
echo.
echo ========================================
echo.

call npm run dev

pause

