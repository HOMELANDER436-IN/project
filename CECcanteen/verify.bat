@echo off
echo ========================================
echo    CECcanteen - System Verification
echo ========================================
echo.

REM Check Node.js
echo [1/6] Checking Node.js...
where node >nul 2>nul
if %errorlevel% equ 0 (
    echo [OK] Node.js is installed
    node --version
) else (
    echo [ERROR] Node.js is not installed!
    echo Please install from https://nodejs.org/
    pause
    exit /b 1
)
echo.

REM Check npm
echo [2/6] Checking npm...
where npm >nul 2>nul
if %errorlevel% equ 0 (
    echo [OK] npm is installed
    npm --version
) else (
    echo [ERROR] npm is not installed!
    pause
    exit /b 1
)
echo.

REM Check node_modules
echo [3/6] Checking dependencies...
if exist "node_modules\" (
    echo [OK] Dependencies installed
) else (
    echo [WARNING] Dependencies not installed
    echo Installing now...
    call npm install
    if %errorlevel% neq 0 (
        echo [ERROR] Failed to install dependencies
        pause
        exit /b 1
    )
    echo [OK] Dependencies installed successfully
)
echo.

REM Check database folder
echo [4/6] Checking database folder...
if exist "database\" (
    echo [OK] Database folder exists
    if exist "database\schema.sql" (
        echo [OK] Database schema found
    ) else (
        echo [ERROR] Database schema missing!
        pause
        exit /b 1
    )
) else (
    echo [ERROR] Database folder not found!
    pause
    exit /b 1
)
echo.

REM Check views folder
echo [5/6] Checking views folder...
if exist "views\" (
    echo [OK] Views folder exists
    if exist "views\welcome.ejs" (
        echo [OK] Welcome page found
    )
    if exist "views\menu.ejs" (
        echo [OK] Menu page found
    )
    if exist "views\admin.ejs" (
        echo [OK] Admin page found
    )
    if exist "views\orders.ejs" (
        echo [OK] Orders page found
    )
) else (
    echo [ERROR] Views folder not found!
    pause
    exit /b 1
)
echo.

REM Check public folder
echo [6/6] Checking public assets...
if exist "public\" (
    echo [OK] Public folder exists
    if exist "public\css\" (
        echo [OK] CSS folder found
    )
    if exist "public\js\" (
        echo [OK] JS folder found
    )
) else (
    echo [ERROR] Public folder not found!
    pause
    exit /b 1
)
echo.

echo ========================================
echo    VERIFICATION COMPLETE!
echo ========================================
echo.
echo All checks passed! Your CECcanteen installation is ready.
echo.
echo To start the server, run:
echo    npm start
echo    OR
echo    run.bat
echo.
echo Then open: http://localhost:3000
echo.
echo Student Login: Any name + email
echo Admin Login: admin@ceccanteen.com / admin123
echo.
echo ========================================
pause
