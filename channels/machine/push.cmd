@echo off
rem Pack the current files, commit, push. Two clicks.
rem Optional: drag this onto nothing and type a message, or run: push.cmd "my message"
cd /d "%~dp0"

call pack.cmd >nul

set "MSG=%~1"
if "%MSG%"=="" set "MSG=update"

git add -A
git commit -q -m "%MSG%"
git push origin main

echo.
echo Done. PACK.md is live at:
echo https://raw.githubusercontent.com/N-A-I-T-I-K/inside-the-machine/main/PACK.md
echo.
pause >nul
