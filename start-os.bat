@echo off
title Aegis OS — Full Stack Launcher
echo ================================================
echo    Launching Aegis Personal OS (Full Stack)
echo ================================================
echo.
cd /d "%~dp0"

:: ── Start Backend (FastAPI + Ollama) in a separate window ──
echo [1/2] Starting Backend API server (port 8000)...
start "Aegis Backend (FastAPI)" cmd /k "cd /d "%~dp0" && backend\.venv\Scripts\python.exe backend\run.py"

:: ── Wait a moment for backend to initialize ──
timeout /t 3 /nobreak >nul

:: ── Open browser after vite is ready ──
start "" cmd /c "timeout /t 4 /nobreak >nul & start http://localhost:5173"

:: ── Start Vite dev server ──
echo [2/2] Starting Vite frontend (port 5173)...
npm run dev
