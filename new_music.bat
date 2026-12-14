@echo off
setlocal
cd /d "%~dp0"
title Shorts Studio - New music
echo Pick a music style: chill is calm, hype is fast and punchy.
set "STY="
set /p STY=Type hype or chill and press Enter: 
if /i not "%STY%"=="hype" set "STY=chill"
echo.
echo Making %STY% music, about 90 seconds...
python tools\make_audio.py 90 %STY%
if errorlevel 1 (
  echo Music step failed. Copy the error text above and send it to me.
  pause
  exit /b 1
)
echo.
echo Done. New music is in public\music.mp3. Run make.bat again to use it.
pause
