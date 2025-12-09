# Test if backend is accessible from your Android device
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Backend Connection Test" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Get local IP
$localIP = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.InterfaceAlias -notlike "*Loopback*" -and $_.IPAddress -notlike "169.254.*" } | Select-Object -First 1).IPAddress

Write-Host "Your Computer IP: $localIP" -ForegroundColor Green
Write-Host ""

# Test localhost
Write-Host "Testing localhost connection..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:5000/health" -TimeoutSec 3
    if ($response.StatusCode -eq 200) {
        Write-Host "✅ Backend is running on localhost" -ForegroundColor Green
    }
} catch {
    Write-Host "❌ Backend is NOT running!" -ForegroundColor Red
    Write-Host "   Please start the backend server: npm start" -ForegroundColor Yellow
    exit 1
}

Write-Host ""

# Test IP address
Write-Host "Testing IP address connection ($localIP)..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://$($localIP):5000/health" -TimeoutSec 3
    if ($response.StatusCode -eq 200) {
        Write-Host "✅ Backend is accessible via IP address" -ForegroundColor Green
    }
} catch {
    Write-Host "⚠️  Backend may not be accessible from other devices" -ForegroundColor Red
    Write-Host "   This usually means Windows Firewall is blocking the connection" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "   Please run: .\add-firewall-rule.ps1 (as Administrator)" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Connection Details" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Backend URL (for Android device):" -ForegroundColor Green
Write-Host "  http://$($localIP):5000/api" -ForegroundColor White
Write-Host ""
Write-Host "Health Check URL:" -ForegroundColor Green
Write-Host "  http://$($localIP):5000/health" -ForegroundColor White
Write-Host ""
Write-Host "Test this URL in your Android browser:" -ForegroundColor Yellow
Write-Host "  http://$($localIP):5000/health" -ForegroundColor White
Write-Host ""
Write-Host "If it works in the browser, your app will work too!" -ForegroundColor Green
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan

Read-Host "Press Enter to exit"

