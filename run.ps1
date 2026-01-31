# Pastebin-Lite - Run script
# Double-click this file or run: powershell -ExecutionPolicy Bypass -File run.ps1

Set-Location $PSScriptRoot

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "Node.js not found. Please install from https://nodejs.org and try again." -ForegroundColor Red
    pause
    exit 1
}

if (-not (Test-Path "node_modules")) {
    Write-Host "Installing dependencies..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) { pause; exit 1 }
}

Write-Host "Starting dev server. Open http://localhost:3000 in your browser." -ForegroundColor Green
npm run dev
