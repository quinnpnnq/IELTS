@echo off
chcp 65001 >nul
cd /d "%~dp0"
if not exist node_modules (
  echo Dang cai dat lan dau, vui long doi...
  call npm install
)
echo Dang chuan bi Khu Vuon IELTS...
call npx vite build --logLevel error
start "" http://localhost:8765
node server.mjs
pause

