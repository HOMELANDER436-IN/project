@echo off
echo 🚀 Starting CECcanteen Server...
echo.
cd /d "C:\Users\SAYUJ KRISHNA\CECcanteen"
echo 📁 Current directory: %CD%
echo.
echo 🔍 Checking if server.js exists...
if exist server.js (
    echo ✅ server.js found
    echo.
    echo 🌐 Starting server on http://localhost:3000
    echo.
    node server.js
) else (
    echo ❌ server.js not found in current directory
    echo 📁 Files in current directory:
    dir
    pause
)
