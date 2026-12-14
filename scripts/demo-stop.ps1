$ErrorActionPreference = 'Stop'
$ProjectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $ProjectRoot

$EnvPath = Join-Path $ProjectRoot '.env'
$EnvBackupPath = Join-Path $ProjectRoot 'storage\framework\demo-env.backup'
$TunnelStatePath = Join-Path $ProjectRoot 'storage\framework\demo-tunnel.json'

if (Test-Path $TunnelStatePath) {
    try {
        $state = Get-Content $TunnelStatePath -Raw | ConvertFrom-Json
        if ($state.pid) {
            Stop-Process -Id $state.pid -Force -ErrorAction SilentlyContinue
            Write-Host "[SIPABU] Proses cloudflared (PID $($state.pid)) dihentikan." -ForegroundColor Cyan
        }
    } catch {}
    Remove-Item -Path $TunnelStatePath -Force -ErrorAction SilentlyContinue
} else {
    Get-Process cloudflared -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
}

if (Test-Path $EnvBackupPath) {
    Copy-Item -Path $EnvBackupPath -Destination $EnvPath -Force
    Remove-Item -Path $EnvBackupPath -Force -ErrorAction SilentlyContinue
    Write-Host "[SIPABU] File .env lokal telah dipulihkan." -ForegroundColor Green
}

& php artisan optimize:clear | Out-Null
Write-Host "[SIPABU] Cache aplikasi dibersihkan. Mode demo online selesai." -ForegroundColor Green
