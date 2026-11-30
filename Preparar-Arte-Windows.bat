@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1 || (echo Instala Node.js 22 LTS o posterior. & pause & exit /b 1)
where npm >nul 2>&1 || (echo npm no disponible. & pause & exit /b 1)
call npm run prepare:three -- %* > Preparacion-Three.log 2>&1
set "RESULT=%ERRORLEVEL%"
type Preparacion-Three.log
if not "%RESULT%"=="0" (echo ERROR. Consulta Preparacion-Three.log. & pause & exit /b %RESULT%)
echo Ejecuta Jugar-Three-Windows.bat. El arte profesional y la prueba visual siguen pendientes.
pause
