@echo off
setlocal
cd /d "%~dp0"
title Shorts Studio - Voice test
echo Making voice samples. This needs internet and takes about a minute...
python tools\voice_test.py
if errorlevel 1 (
  echo.
  echo Something went wrong. Copy the error text above and send it to me.
  pause
  exit /b 1
)
explorer voice_samples
echo.
echo Listen to the files. The file name tells you the voice.
echo Put your favourite in your script json, for example: "voice": "en-US-AndrewMultilingualNeural"
pause
