@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo 未检测到 Node.js，请先安装 Node.js 20 或更高版本。
  pause
  exit /b 1
)
if not exist node_modules (
  echo 首次运行，正在安装本地依赖……
  call npm install
  if errorlevel 1 (
    echo 依赖安装失败，请检查网络后重试。
    pause
    exit /b 1
  )
)
start "" cmd /c "timeout /t 3 /nobreak >nul & start http://localhost:5173"
echo 正在启动轨碳云平台：http://localhost:5173
call npm run dev -- --host 127.0.0.1 --port 5173
pause
