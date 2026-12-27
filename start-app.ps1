#!/usr/bin/env pwsh
# =====================================================================
# start-app.ps1  —  Bring up the Todo app (FastAPI backend + React frontend)
#
#   Backend:  http://localhost:8000   (docs at /docs)
#   Frontend: http://localhost:5173
#
# Run:  .\start-app.ps1
# =====================================================================
$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Definition
$backend = Join-Path $root "backend"
$frontend = Join-Path $root "frontend"

Write-Host "==============================================" -ForegroundColor Cyan
Write-Host "  Todo App - starting backend & frontend" -ForegroundColor Cyan
Write-Host "==============================================" -ForegroundColor Cyan
Write-Host ""

function Test-Cmd($name) {
    return (Get-Command $name -ErrorAction SilentlyContinue) -ne $null
}

# -------- Backend --------
Write-Host "[1/2] Backend (FastAPI on :8000)" -ForegroundColor Yellow

if (-not (Test-Cmd python)) {
    Write-Error "Python is not installed or not on PATH. Please install Python and try again."
    exit 1
}

$venv = Join-Path $backend "venv"
if (-not (Test-Path $venv)) {
    Write-Host "  Creating virtual environment..."
    python -m venv $venv | Out-Null
}

$scripts = Join-Path $venv "Scripts"
$pip = Join-Path $scripts "pip.exe"
$uvicorn = Join-Path $scripts "uvicorn.exe"

Write-Host "  Installing/updating dependencies (this may take a moment)..."
& $pip install -q -r (Join-Path $backend "requirements.txt") | Out-Null

Write-Host "  Starting uvicorn..."
$backendProc = Start-Process -FilePath $uvicorn -ArgumentList @("app.main:app", "--reload", "--app-dir", $backend) -PassThru -WorkingDirectory $backend

# -------- Frontend --------
Write-Host "[2/2] Frontend (React + Vite on :5173)" -ForegroundColor Yellow

if (-not (Test-Cmd npm)) {
    Write-Error "Node.js/npm is not installed or not on PATH. Please install Node.js and try again."
    exit 1
}

Write-Host "  Installing/updating npm dependencies (this may take a moment)..."
npm install --prefix $frontend --silent | Out-Null

Write-Host "  Starting vite dev server..."
$frontendProc = Start-Process -FilePath "npm.cmd" -ArgumentList @("run", "dev", "--prefix", $frontend) -PassThru -WorkingDirectory $frontend

Write-Host ""
Write-Host "==============================================" -ForegroundColor Green
Write-Host "  Both services are starting..." -ForegroundColor Green
Write-Host "  Backend : http://localhost:8000" -ForegroundColor Green
Write-Host "  API docs: http://localhost:8000/docs" -ForegroundColor Green
Write-Host "  Frontend: http://localhost:5173" -ForegroundColor Green
Write-Host "==============================================" -ForegroundColor Green
Write-Host ""
Write-Host "Press Ctrl+C to stop both servers." -ForegroundColor Gray

try {
    while ($true) {
        Start-Sleep -Seconds 5
    }
}
catch {
    Write-Host "`nStopping servers..." -ForegroundColor Yellow
    Stop-Process -Id $backendProc.Id -ErrorAction SilentlyContinue
    Stop-Process -Id $frontendProc.Id -ErrorAction SilentlyContinue
    Write-Host "Done." -ForegroundColor Green
}
