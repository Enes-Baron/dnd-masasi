@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js yok. https://nodejs.org adresinden kur, sonra yeniden ac.
  pause
  exit /b 1
)
node ac.mjs
pause
