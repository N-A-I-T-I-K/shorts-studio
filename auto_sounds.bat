@echo off
setlocal
cd /d "%~dp0"
title Shorts Studio - Auto sounds
echo Searching Openverse by name and picking the best sound effects automatically.
echo This needs internet and takes a few minutes...
echo.
python tools\auto_sounds.py
if errorlevel 1 (
  echo.
  echo Something went wrong. Copy the error text above and send it to me.
  pause
  exit /b 1
)
echo.
echo Done. Run make.bat, then check the preview. If a sound is bad, try the runner-ups in
echo the sfx_candidates folder, or copy the old one back from public\sfx_backup.
pause
