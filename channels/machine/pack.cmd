@echo off
rem Builds PACK.md = every file Claude needs to see, in one paste.
rem Double-click after any code change, then hand PACK.md to Claude.
cd /d "%~dp0"
set "OUT=PACK.md"

> "%OUT%" echo # Inside The Machine - full project context
>> "%OUT%" echo.
>> "%OUT%" echo One file: the brief, the state, then every source file in full.
>> "%OUT%" echo.
>> "%OUT%" echo Reply with full replacement files, path on the first line.
>> "%OUT%" echo.

call :add BRIEF.md
for %%f in (src\Root.tsx src\Machine.tsx) do call :add "%%f"
for %%f in (src\pixel\*.tsx) do call :add "%%f"
for %%f in (src\pixel\*.ts) do call :add "%%f"

echo Wrote PACK.md
goto :eof

:add
>> "%OUT%" echo.
>> "%OUT%" echo ^<^<^< FILE: %~1
>> "%OUT%" echo.
type %1 >> "%OUT%"
>> "%OUT%" echo.
>> "%OUT%" echo ^>^>^> END FILE
goto :eof
