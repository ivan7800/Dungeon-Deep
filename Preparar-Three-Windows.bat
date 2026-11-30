@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1 || (echo Instala Node.js 22 LTS o posterior. & pause & exit /b 1)
where npm >nul 2>&1 || (echo Falta npm. & pause & exit /b 1)
call npm install --ignore-scripts --no-audit --no-fund
if errorlevel 1 (echo No se pudo instalar Three.js. El juego anterior sigue disponible. & pause & exit /b 1)
call npm run build:three
if errorlevel 1 (echo Compilacion fallida. & pause & exit /b 1)
echo Compilacion experimental disponible en dist-three.
pause
