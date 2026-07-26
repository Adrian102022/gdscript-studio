@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title GDScript Studio

echo.
echo  GDScript Studio
echo  ================================
echo  Cerrando procesos anteriores...

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$ports = 5173, 3001; " ^
  "$pids = Get-NetTCPConnection -LocalPort $ports -State Listen -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique; " ^
  "foreach ($processId in $pids) { if ($processId -gt 0) { Stop-Process -Id $processId -Force -ErrorAction SilentlyContinue } }"

if not exist ".\node_modules\.bin\vite.cmd" (
  echo  Instalando dependencias por primera vez...
  call npm install
  if errorlevel 1 (
    echo.
    echo  No se pudieron instalar las dependencias.
    pause
    exit /b 1
  )
)

if not exist ".\logs" mkdir ".\logs"

echo  Iniciando backend en el puerto 3001...
start "GDScript Studio Backend" /B cmd /c "node --import tsx server/index.ts 1>logs\backend.log 2>&1"

echo  Iniciando Vite en el puerto 5173...
start "GDScript Studio Frontend" /B cmd /c "call .\node_modules\.bin\vite.cmd --configLoader runner 1>logs\frontend.log 2>&1"

echo  Esperando a que la aplicacion este lista...
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$url = 'http://127.0.0.1:5173'; " ^
  "for ($attempt = 0; $attempt -lt 30; $attempt++) { " ^
  "  try { Invoke-WebRequest -UseBasicParsing -Uri $url -TimeoutSec 1 | Out-Null; exit 0 } " ^
  "  catch { Start-Sleep -Milliseconds 500 } " ^
  "}; exit 1"

if errorlevel 1 (
  echo  Vite esta tardando mas de lo esperado.
  echo  Revisa logs\frontend.log y logs\backend.log si la pagina no abre.
)

start "" "http://127.0.0.1:5173"

echo.
echo  GDScript Studio abierto en el navegador.
echo  Los procesos siguen activos en segundo plano.
echo.
endlocal
