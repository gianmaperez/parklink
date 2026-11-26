@echo off
title ParkLink mockup (celular)
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo No se encontro Node.js. Instalalo desde https://nodejs.org y vuelve a abrir este archivo.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Instalando dependencias por primera vez. Esto tarda un minuto...
  call npm install
  if errorlevel 1 (
    echo No se pudieron instalar las dependencias.
    pause
    exit /b 1
  )
)

echo.
echo Para abrir ParkLink en tu celular:
echo   1. Conecta el celular a la MISMA red Wi-Fi que esta computadora.
echo   2. Abre en el celular la direccion "Network" que aparece abajo.
echo      (Si tienes una VPN activa, apagala primero.)
echo   3. Si Windows pregunta por el firewall, permite el acceso en redes privadas.
echo.
echo Para cerrar el mockup, cierra esta ventana.
echo.
call npx vite --host
