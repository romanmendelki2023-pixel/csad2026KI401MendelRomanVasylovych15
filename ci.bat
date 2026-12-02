@echo off
setlocal

if exist package-lock.json goto lock
call npm install
if errorlevel 1 exit /b %errorlevel%
goto installed

:lock
call npm ci
if errorlevel 1 exit /b %errorlevel%

:installed
call npm test
if errorlevel 1 exit /b %errorlevel%
call npm run build
if errorlevel 1 exit /b %errorlevel%

exit /b 0
