@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"
title Shorts Studio

echo ==========================================
echo    SHORTS STUDIO - automatic video maker
echo ==========================================
echo.

where python >nul 2>&1
if errorlevel 1 (
  echo Python was not found.
  pause
  exit /b 1
)
where node >nul 2>&1
if errorlevel 1 (
  echo Node.js was not found.
  pause
  exit /b 1
)
where ffmpeg >nul 2>&1
if errorlevel 1 (
  echo FFmpeg was not found.
  pause
  exit /b 1
)

echo Script files found:
set n=0
for %%f in (tools\script*.json) do (
  set /a n+=1
  set "script!n!=%%f"
  echo   !n!. %%f
)
if !n!==0 (
  echo No script file found in the tools folder.
  pause
  exit /b 1
)
echo.
set "choice="
set /p choice=Type the number of the script you want and press Enter: 
set "SCRIPT=!script%choice%!"
if not defined SCRIPT (
  echo That number is not in the list.
  pause
  exit /b 1
)
echo.
echo Tip: en-US-GuyNeural is a male voice, en-US-JennyNeural is a female voice.
set "VOICE="
set /p VOICE=Voice name, or just press Enter for the default: 
echo.

set "NEEDAUDIO=0"
if not exist public\music.mp3 set "NEEDAUDIO=1"
if not exist public\impact.mp3 set "NEEDAUDIO=1"
if "!NEEDAUDIO!"=="1" (
  echo [1/4] Making music and sound effects...
  python tools\make_audio.py 90
  if errorlevel 1 (
    echo Music step failed.
    pause
    exit /b 1
  )
) else (
  echo [1/4] Music and sound effects already exist, skipping.
)
echo.

echo [2/4] Getting free photos from Openverse, only for scenes that ask for one...
python tools\fetch_assets.py "!SCRIPT!"
if errorlevel 1 echo Photo step had a problem, continuing without photos.
echo.

echo [3/4] Making voice, timing and captions...
python tools\build_story.py "!SCRIPT!" !VOICE!
if errorlevel 1 (
  echo Voice step failed. Check your internet connection and try again.
  pause
  exit /b 1
)
echo.

echo [4/4] Opening the editor in a new window...
start "Remotion Editor" cmd /k npm run dev
echo.
echo ==========================================
echo  Done. Your browser will open the editor.
echo  1. Choose Story on the left and press play.
echo  2. To change things, edit your script json and run make.bat again.
echo  3. If the editor is already open, refresh the page with F5.
echo  4. When you are happy, double-click render.bat.
echo  5. Photo credits are in out\CREDITS.txt. Paste them in your video description.
echo ==========================================
pause
