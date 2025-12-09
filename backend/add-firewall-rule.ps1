# PowerShell script to add Windows Firewall rule for backend server
# This script must be run as Administrator

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Adding Windows Firewall Rule" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if running as administrator
$currentPrincipal = New-Object Security.Principal.WindowsPrincipal([Security.Principal.WindowsIdentity]::GetCurrent())
$isAdmin = $currentPrincipal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "ERROR: This script must be run as Administrator!" -ForegroundColor Red
    Write-Host ""
    Write-Host "To run as Administrator:" -ForegroundColor Yellow
    Write-Host "1. Right-click on PowerShell" -ForegroundColor Yellow
    Write-Host "2. Select 'Run as Administrator'" -ForegroundColor Yellow
    Write-Host "3. Navigate to this directory and run the script again" -ForegroundColor Yellow
    Write-Host ""
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "Adding firewall rule for Node.js server on port 5000..." -ForegroundColor Green

try {
    # Check if rule already exists
    $existingRule = Get-NetFirewallRule -DisplayName "Node.js Server Port 5000" -ErrorAction SilentlyContinue
    
    if ($existingRule) {
        Write-Host "Firewall rule already exists. Removing old rule..." -ForegroundColor Yellow
        Remove-NetFirewallRule -DisplayName "Node.js Server Port 5000"
    }
    
    # Add new rule
    New-NetFirewallRule -DisplayName "Node.js Server Port 5000" -Direction Inbound -Action Allow -Protocol TCP -LocalPort 5000 | Out-Null
    
    Write-Host "✅ Firewall rule added successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "The backend server can now accept connections from your Android device." -ForegroundColor Green
} catch {
    Write-Host "❌ Error adding firewall rule: $_" -ForegroundColor Red
    Write-Host ""
    Write-Host "You can manually add the rule in Windows Defender Firewall:" -ForegroundColor Yellow
    Write-Host "1. Open Windows Defender Firewall with Advanced Security" -ForegroundColor Yellow
    Write-Host "2. Click 'Inbound Rules' -> 'New Rule'" -ForegroundColor Yellow
    Write-Host "3. Select 'Port' -> Next" -ForegroundColor Yellow
    Write-Host "4. Select 'TCP' and enter '5000' -> Next" -ForegroundColor Yellow
    Write-Host "5. Select 'Allow the connection' -> Next" -ForegroundColor Yellow
    Write-Host "6. Apply to all profiles -> Next" -ForegroundColor Yellow
    Write-Host "7. Name it 'Node.js Server Port 5000' -> Finish" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Read-Host "Press Enter to exit"

