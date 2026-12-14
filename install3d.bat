@echo off
setlocal
cd /d "%~dp0"
title Shorts Studio - Install 3D support
echo Installing 3D support. This needs internet and can take a few minutes...
echo.
for /f "usebackq" %%v in (`node -p "require('remotion/package.json').version"`) do set RV=%%v
for /f "usebackq" %%v in (`node -p "require('react/package.json').version.split('.')[0]"`) do set RM=%%v
if "%RM%"=="18" (set "R3F=@react-three/fiber@8") else (set "R3F=@react-three/fiber@9")
echo Remotion version %RV%, React major version %RM%
echo.
call npm i three %R3F% @remotion/three@%RV% @types/three
if errorlevel 1 (
  echo.
  echo Install failed. Copy the error text above and send it to me.
  pause
  exit /b 1
)
echo.
echo 3D support installed. You can close this window.
pause
