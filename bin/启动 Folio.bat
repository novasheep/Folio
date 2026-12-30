@echo off
setlocal
for %%I in ("%~dp0..") do set "ROOT=%%~fI"
start "" /min powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "%ROOT%\scripts\tray_app.ps1"
endlocal
