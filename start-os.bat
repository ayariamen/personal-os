@echo off
title Personal OS Launcher
echo ==============================================
echo       Launching Personal OS (Local Only)
echo ==============================================
echo.
cd /d "%~dp0"

:: Open the browser after 2 seconds in the background
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:5173"

:: Run the Vite local dev server
npm run dev
