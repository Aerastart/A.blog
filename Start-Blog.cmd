@echo off
setlocal
cd /d "%~dp0project" || goto fail
set "PATH=E:\AI\Environment\NodeJS;%PATH%"
set "BLOG_DB_PATH=E:\AI\data\Database\A.Blog\blog.sqlite"
set "BLOG_LOCAL_NO_AUTH=1"
if not exist "node_modules\.bin\astro.cmd" (
 echo Dependencies missing. Run environment preparation first.
 goto fail
)
if not exist "%BLOG_DB_PATH%" (
 echo Database missing: %BLOG_DB_PATH%
 choice /C YN /M "Initialize this blog database"
 if errorlevel 2 goto fail
)
powershell -NoProfile -Command "if(Get-NetTCPConnection -LocalPort 3501 -State Listen -ErrorAction SilentlyContinue){exit 1}"
if errorlevel 1 (
 echo Port 3501 already occupied. No service was stopped.
 goto fail
)
echo Blog: http://127.0.0.1:3501
echo Admin: http://127.0.0.1:3501/admin
start "" powershell -NoProfile -WindowStyle Hidden -Command "$u='http://127.0.0.1:3501'; for($i=0;$i -lt 60;$i++){try{if((Invoke-WebRequest -Uri $u -UseBasicParsing -TimeoutSec 1).StatusCode -eq 200){Start-Process $u;break}}catch{};Start-Sleep -Seconds 1}"
call npm.cmd run dev
set "RC=%ERRORLEVEL%"
echo Service exited: %RC%
echo Database: %BLOG_DB_PATH%
pause
exit /b %RC%
:fail
echo Startup cancelled or failed. Project: %~dp0project
pause
exit /b 1
