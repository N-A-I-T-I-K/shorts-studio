@echo off
setlocal
cd /d "%~dp0"
title Shorts Studio - Sound effect candidates
echo Downloading free sound effect candidates from Openverse. This needs internet...
python tools\fetch_sfx.py
if errorlevel 1 (
  echo.
  echo Something went wrong. Copy the error text above and send it to me.
  pause
  exit /b 1
)
explorer sfx_candidates
echo.
echo Listen to the files in each folder. Copy your favourites into the public folder
echo and rename them whoosh.mp3, impact.mp3, pop.mp3 or click.mp3.
echo If you use a CC BY sound, paste its line from CREDITS.txt in your video description.
pause
