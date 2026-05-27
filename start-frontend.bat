@echo off
echo ================================================
echo   JOB PORTAL — Starting Frontend (React + Vite)
echo ================================================
cd /d "%~dp0frontend"
echo Starting Vite dev server on http://localhost:5173 ...
call npm run dev
pause
