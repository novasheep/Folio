@echo off
chcp 65001 >nul 2>&1
setlocal
for %%I in ("%~dp0..") do set "ROOT=%%~fI"
powershell -NoProfile -ExecutionPolicy Bypass -File "%ROOT%\scripts\preview.ps1" -Action stop
pause
endlocal
