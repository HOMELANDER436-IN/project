@echo off
echo 🚀 CECcanteen Server Starter
echo ============================
echo.
echo 📁 Changing to CECcanteen directory...
cd /d "C:\Users\SAYUJ KRISHNA\CECcanteen"
echo ✅ Current directory: %CD%
echo.
echo 🔍 Checking files...
if exist simple-server.js (
    echo ✅ simple-server.js found
    echo.
    echo 🌐 Starting CECcanteen server...
    echo 📱 Server will be available at: http://localhost:3000
    echo.
    echo 👨‍🎓 Student: Any name and email
    echo 👨‍💼 Admin: admin@ceccanteen.com / admin123
    echo.
    echo Press Ctrl+C to stop the server
    echo.
    node simple-server.js
) else (
    echo ❌ simple-server.js not found!
    echo 📁 Files in current directory:
    dir *.js
    echo.
    pause
)
