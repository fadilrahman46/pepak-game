@echo off
cd /d "%~dp0"
where node.exe >nul 2>&1 || (echo Instal Node.js LTS terlebih dahulu. & pause & exit /b 1)
start "PEPAK" /min node.exe server.cjs
timeout /t 2 /nobreak >nul
start "" http://127.0.0.1:47931/
