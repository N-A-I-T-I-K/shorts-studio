@echo off
rem Builds REVIEW.md for Claude: rules + intent + the round's diff + full files.
rem No arguments  -> review the last commit.
rem With paths    -> also append those files in full, e.g. review.cmd src\pixel\Cpu.tsx
cd /d "%~dp0"
set "OUT=REVIEW.md"

for /f "delims=" %%i in ('git log -1 --oneline') do set "SUBJ=%%i"

type REVIEW_HEAD.md > "%OUT%"
>> "%OUT%" echo.
>> "%OUT%" echo ---
>> "%OUT%" echo.
>> "%OUT%" echo ## This round
>> "%OUT%" echo.
>> "%OUT%" echo Commit %SUBJ%
>> "%OUT%" echo.
>> "%OUT%" echo ### Intent, in the implementer's words
>> "%OUT%" echo.
if exist JOURNAL.md type JOURNAL.md >> "%OUT%"
if not exist JOURNAL.md >> "%OUT%" echo (no journal yet)
>> "%OUT%" echo.
>> "%OUT%" echo ### What changed
>> "%OUT%" echo.
>> "%OUT%" echo ```diff
cmd /c "git diff HEAD~1 -- . :!PACK.md :!REVIEW.md :!package-lock.json 2>nul" >> "%OUT%"
>> "%OUT%" echo.
>> "%OUT%" echo ```

if "%~1"=="" goto done
for %%f in (%*) do call :addfile %%f
goto done

:addfile
>> "%OUT%" echo.
>> "%OUT%" echo ### Full file: %~1
>> "%OUT%" echo.
>> "%OUT%" echo ```tsx
type %~1 >> "%OUT%"
>> "%OUT%" echo.
>> "%OUT%" echo ```
goto :eof

:done
echo Wrote %OUT%
