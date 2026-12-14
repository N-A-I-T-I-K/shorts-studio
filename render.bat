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
echo.
echo Draft = small and fast to check. Final = full quality.
set "Q="
set /p Q=Type D for draft or just press Enter for final: 
set "EXTRA="
if /i "%Q%"=="D" set "EXTRA=--scale=0.5 --crf=30"
rem If the 3D scenes come out black, change angle to swangle on the next line
set "GL=angle"
if not exist out mkdir out
echo.
echo Rendering %COMP%. This can take several minutes...
call npx remotion render %COMP% out\%NAME%.mp4 --gl=%GL% %EXTRA%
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
