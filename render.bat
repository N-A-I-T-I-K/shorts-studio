@echo off
setlocal
cd /d "%~dp0"
title Shorts Studio - Render

echo Which video do you want to render?
echo   1. Story video made with make.bat
echo   2. Short with my own clip, clip.mp4
set "C="
set /p C=Type 1 or 2 and press Enter: 
set "COMP=Story"
if "%C%"=="2" set "COMP=Short"
set "NAME="
set /p NAME=File name without spaces, for example cars: 
if "%NAME%"=="" set "NAME=video"
if not exist out mkdir out
echo.
echo Rendering %COMP%. This can take several minutes...
call npx remotion render %COMP% out\%NAME%.mp4
if errorlevel 1 (
  echo Render failed. Copy the error text above and send it to me.
  pause
  exit /b 1
)
echo.
ffprobe -v error -show_entries format=duration -of csv=p=0 out\%NAME%.mp4
echo The number above is the video length in seconds.
explorer out
pause
