@echo off
echo ================================================
echo   JOB PORTAL — Starting Backend (Spring Boot)
echo ================================================
cd /d "%~dp0backend"
echo Starting Spring Boot on http://localhost:8080 ...
call mvnw.cmd spring-boot:run
pause
