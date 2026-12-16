@echo off
setlocal
cd /d "%~dp0project" || exit /b 1
set "PATH=E:\AI\Environment\NodeJS;%PATH%"
set "BLOG_DB_PATH=E:\AI\data\Database\A.Blog\blog.sqlite"
set "BLOG_LOCAL_NO_AUTH=1"
set "BLOG_MEDIA_PATH=E:\AI\data\Projects\A.Blog\media"
call npm.cmd run dev
pause
