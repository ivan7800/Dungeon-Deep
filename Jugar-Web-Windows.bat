@echo off
cd /d "%~dp0"
if not exist "dist-web\index.html" (echo Falta dist-web. Ejecuta npm run build:web:classic. & pause & exit /b 1)
where py >nul 2>&1
if errorlevel 1 (echo Instala Python 3 con el lanzador py. & pause & exit /b 1)
echo Abre http://localhost:8080 en el navegador cuando el servidor este listo.
py -3 -m http.server 8080 --bind 127.0.0.1 --directory dist-web
pause
