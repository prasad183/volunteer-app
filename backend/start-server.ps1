# PowerShell script to start the backend server
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Starting Volunteer App Backend Server" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Change to script directory
Set-Location $PSScriptRoot

# Check if .env exists
if (-not (Test-Path .env)) {
    Write-Host "ERROR: .env file not found!" -ForegroundColor Red
    Write-Host "Please create .env file from .env.example" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "You can run: npm run setup" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "Checking environment variables..." -ForegroundColor Green
node setup-env.js

Write-Host ""
Write-Host "Installing dependencies (if needed)..." -ForegroundColor Green
npm install

Write-Host ""
Write-Host "Starting server..." -ForegroundColor Green
Write-Host ""
npm run dev

