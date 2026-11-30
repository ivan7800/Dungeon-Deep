@echo off
cd /d "%~dp0"
if not exist "dist-three\GRAPHICS-BUILD.json" (echo Ejecuta Preparar-Three-Windows.bat primero. & pause & exit /b 1)
where py >nul 2>&1 || (echo Instala Python 3 con py. & pause & exit /b 1)
echo Abre http://localhost:8081 en el navegador.
py -3 -m http.server 8081 --bind 127.0.0.1 --directory dist-three
pause
