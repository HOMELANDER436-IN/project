Write-Host "🚀 CECcanteen Server Starter" -ForegroundColor Green
Write-Host "============================" -ForegroundColor Green
Write-Host ""
Write-Host "📁 Changing to CECcanteen directory..." -ForegroundColor Yellow
Set-Location "C:\Users\SAYUJ KRISHNA\CECcanteen"
Write-Host "✅ Current directory: $(Get-Location)" -ForegroundColor Green
Write-Host ""

if (Test-Path "simple-server.js") {
    Write-Host "✅ simple-server.js found" -ForegroundColor Green
    Write-Host ""
    Write-Host "🌐 Starting CECcanteen server..." -ForegroundColor Cyan
    Write-Host "📱 Server will be available at: http://localhost:3000" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "👨‍🎓 Student: Any name and email" -ForegroundColor Blue
    Write-Host "👨‍💼 Admin: admin@ceccanteen.com / admin123" -ForegroundColor Red
    Write-Host ""
    Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
    Write-Host ""
    node simple-server.js
} else {
    Write-Host "❌ simple-server.js not found!" -ForegroundColor Red
    Write-Host "📁 Files in current directory:" -ForegroundColor Yellow
    Get-ChildItem *.js
    Write-Host ""
    Read-Host "Press Enter to continue"
}
