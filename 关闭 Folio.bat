@echo off
chcp 65001 >nul 2>&1
setlocal
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\preview.ps1" -Action stop
pause
endlocal
