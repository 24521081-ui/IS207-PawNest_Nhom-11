@echo off
setlocal
cd /d "%~dp0"
title PawNest Local Server
set "PHP_EXE=C:\xampp\php\php.exe"
if not exist "%PHP_EXE%" (
    where php.exe >nul 2>&1
    if errorlevel 1 (
        echo [ERROR] PHP not found.
        pause
        exit /b 1
    )
    set "PHP_EXE=php.exe"
)
if not exist "public\index.php" (
    echo [ERROR] Place run.bat in the PawNest project root.
    pause
    exit /b 1
)
set "APP_ENV=development"
if not defined PAWNEST_DEMO_PAYMENT set "PAWNEST_DEMO_PAYMENT=1"
if not defined PAWNEST_DEMO_PAYMENT_SECRET set "PAWNEST_DEMO_PAYMENT_SECRET=pawnest-local-demo-payment-secret-2026-nhom11"
if not defined PAWNEST_DEMO set "PAWNEST_DEMO=1"
set "PAWNEST_DB_HOST=127.0.0.1"
if not defined PAWNEST_DB_PORT set "PAWNEST_DB_PORT=3306"
if not defined PAWNEST_DEMO_DB_PORT set "PAWNEST_DEMO_DB_PORT=%PAWNEST_DB_PORT%"
rem Use the local Lifecycle demo launcher only on a configured demo workspace.
if exist "test\BookingFinal-runtime.tmp" if exist "test\Service-start-local.ps1" goto demo
set "SESSION_DIR=%TEMP%\PawNest-local-sessions"
if not exist "%SESSION_DIR%" mkdir "%SESSION_DIR%"
if not exist "%SESSION_DIR%" (
    echo [ERROR] Cannot create session directory.
    pause
    exit /b 1
)
echo PawNest: http://localhost:8000
echo Make sure MySQL Server is running.
echo Press Ctrl+C to stop the PHP server.
start "PawNest Browser" /min powershell.exe -NoProfile -Command "Start-Sleep -Seconds 2; Start-Process 'http://localhost:8000'"
rem Load the bundled GD extension if php.ini has not enabled it.
set "PHP_GD_ARGS="
"%PHP_EXE%" -r "exit(extension_loaded('gd') ? 0 : 1);" >nul 2>&1
if errorlevel 1 (
    "%PHP_EXE%" -d extension=gd -r "exit(extension_loaded('gd') ? 0 : 1);" >nul 2>&1
    if not errorlevel 1 set "PHP_GD_ARGS=-d extension=gd"
    if errorlevel 1 echo [WARNING] GD is unavailable. Image uploads require PHP GD.
)
"%PHP_EXE%" %PHP_GD_ARGS% -d "session.save_path=%SESSION_DIR%" -S localhost:8000 -t public
if errorlevel 1 pause
endlocal
exit /b

:demo
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File "%~dp0test\Service-start-local.ps1" -OpenBrowser
exit /b %errorlevel%
