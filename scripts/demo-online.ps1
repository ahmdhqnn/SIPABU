param(
    [int]$Port = 8088,
    [switch]$SkipBuild,
    [switch]$ResetDemo,
    [switch]$Detached
)

$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$ProjectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $ProjectRoot

$EnvPath = Join-Path $ProjectRoot '.env'
$EnvBackupPath = Join-Path $ProjectRoot 'storage\framework\demo-env.backup'
$TunnelStatePath = Join-Path $ProjectRoot 'storage\framework\demo-tunnel.json'
$TunnelLogPath = Join-Path $ProjectRoot 'storage\logs\cloudflared-demo.log'
$TunnelErrLogPath = Join-Path $ProjectRoot 'storage\logs\cloudflared-demo-err.log'

function Resolve-Cloudflared {
    $cmd = Get-Command cloudflared -ErrorAction SilentlyContinue
    if ($cmd) { return $cmd.Source }
    $localExe = Join-Path $env:LOCALAPPDATA 'cloudflared\cloudflared.exe'
    if (Test-Path $localExe) { return $localExe }
    throw "cloudflared tidak ditemukan. Pasang di $localExe atau tambahkan ke PATH."
}

function Set-EnvValue {
    param([string]$FilePath, [string]$Key, [string]$Value)
    $content = Get-Content -Path $FilePath -Raw
    $pattern = "(?m)^$([regex]::Escape($Key))=.*$"
    if ($content -match $pattern) {
        $content = [regex]::Replace($content, $pattern, "$Key=$Value")
    } else {
        $content = $content.TrimEnd("`r", "`n") + "`r`n$Key=$Value`r`n"
    }
    [System.IO.File]::WriteAllText($FilePath, $content, [System.Text.UTF8Encoding]::new($false))
}

function Restore-LocalEnvironment {
    param([System.Diagnostics.Process]$TunnelProcess)
    if ($TunnelProcess -and -not $TunnelProcess.HasExited) {
        Stop-Process -Id $TunnelProcess.Id -Force -ErrorAction SilentlyContinue
    }
    if (Test-Path $EnvBackupPath) {
        Copy-Item -Path $EnvBackupPath -Destination $EnvPath -Force
        Remove-Item -Path $EnvBackupPath -Force -ErrorAction SilentlyContinue
    }
    Remove-Item -Path $TunnelStatePath -Force -ErrorAction SilentlyContinue
    & php artisan optimize:clear | Out-Null
    Write-Host "`n[SIPABU] Tunnel dihentikan dan konfigurasi lokal (.env) telah dipulihkan." -ForegroundColor Yellow
}

$cloudflaredExe = Resolve-Cloudflared

# 1. Pastikan MySQL & Apache Laragon aktif
$mysqlListening = Get-NetTCPConnection -LocalPort 3306 -State Listen -ErrorAction SilentlyContinue
if (-not $mysqlListening) {
    $mysqld = Get-ChildItem "C:\laragon\bin\mysql\*\bin\mysqld.exe" -ErrorAction SilentlyContinue | Sort-Object FullName -Descending | Select-Object -First 1
    if ($mysqld) {
        Write-Host "[SIPABU] Menyalakan MySQL Laragon..." -ForegroundColor Cyan
        Start-Process -FilePath $mysqld.FullName -WindowStyle Hidden
        for ($i = 0; $i -lt 15; $i++) {
            Start-Sleep -Seconds 1
            if (Get-NetTCPConnection -LocalPort 3306 -State Listen -ErrorAction SilentlyContinue) { break }
        }
    }
}

$apacheListening = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
if (-not $apacheListening) {
    $httpd = Get-ChildItem "C:\laragon\bin\apache\*\bin\httpd.exe" -ErrorAction SilentlyContinue | Sort-Object FullName -Descending | Select-Object -First 1
    if (-not $httpd) {
        throw "Apache Laragon tidak berjalan di port $Port dan httpd.exe tidak ditemukan."
    }
    Write-Host "[SIPABU] Menyalakan Apache Laragon..." -ForegroundColor Cyan
    Start-Process -FilePath $httpd.FullName -WindowStyle Hidden
    for ($i = 0; $i -lt 10; $i++) {
        Start-Sleep -Seconds 1
        if (Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue) { break }
    }
}

$localCheck = Invoke-WebRequest -Uri "http://127.0.0.1:$Port/up" -UseBasicParsing -TimeoutSec 10
if ($localCheck.StatusCode -ne 200) {
    throw "Server lokal http://127.0.0.1:$Port/up tidak merespons 200."
}

# 2. Pastikan tidak ada public/hot (Vite dev server) yang merusak akses remote
$hotFile = Join-Path $ProjectRoot 'public\hot'
if (Test-Path $hotFile) {
    Remove-Item -Path $hotFile -Force
    Write-Host "[SIPABU] Menghapus public/hot agar aset memakai build produksi." -ForegroundColor Yellow
}

# 3. Build aset frontend produksi
$manifestPath = Join-Path $ProjectRoot 'public\build\manifest.json'
if (-not $SkipBuild -or -not (Test-Path $manifestPath)) {
    Write-Host "[SIPABU] Membangun aset produksi (npm run build)..." -ForegroundColor Cyan
    & npm run build
    if ($LASTEXITCODE -ne 0) { throw "npm run build gagal." }
}

# 4. Opsional: reset data demo sebelum presentasi
if ($ResetDemo) {
    Write-Host "[SIPABU] Mereset basis data dan mengisi data demo..." -ForegroundColor Cyan
    & php artisan migrate:fresh --seed --force
    if ($LASTEXITCODE -ne 0) { throw "migrate:fresh gagal." }
    & php artisan db:seed --class=DemoSeeder --force
    if ($LASTEXITCODE -ne 0) { throw "DemoSeeder gagal." }
}

# 5. Hentikan sesi tunnel lama jika masih aktif
if (Test-Path $TunnelStatePath) {
    try {
        $prev = Get-Content $TunnelStatePath -Raw | ConvertFrom-Json
        if ($prev.pid) { Stop-Process -Id $prev.pid -Force -ErrorAction SilentlyContinue }
    } catch {}
}

# 6. Cadangkan .env asli (hanya jika belum ada cadangan aktif)
if (-not (Test-Path $EnvBackupPath)) {
    Copy-Item -Path $EnvPath -Destination $EnvBackupPath -Force
}

$tunnelProc = $null
try {
    Remove-Item -Path $TunnelLogPath, $TunnelErrLogPath -Force -ErrorAction SilentlyContinue

    Write-Host "[SIPABU] Membuka Cloudflare Quick Tunnel (HTTP/2) ke http://127.0.0.1:$Port ..." -ForegroundColor Cyan
    $tunnelProc = Start-Process -FilePath $cloudflaredExe `
        -ArgumentList @('tunnel', '--url', "http://127.0.0.1:$Port", '--protocol', 'http2', '--no-autoupdate') `
        -RedirectStandardOutput $TunnelLogPath `
        -RedirectStandardError $TunnelErrLogPath `
        -WindowStyle Hidden `
        -PassThru

    $publicUrl = $null
    for ($i = 0; $i -lt 30; $i++) {
        Start-Sleep -Seconds 1
        if ($tunnelProc.HasExited) {
            $errText = if (Test-Path $TunnelErrLogPath) { Get-Content $TunnelErrLogPath -Raw } else { '' }
            throw "cloudflared berhenti tiba-tiba.`n$errText"
        }
        $combined = ''
        if (Test-Path $TunnelLogPath) { $combined += (Get-Content $TunnelLogPath -Raw -ErrorAction SilentlyContinue) }
        if (Test-Path $TunnelErrLogPath) { $combined += (Get-Content $TunnelErrLogPath -Raw -ErrorAction SilentlyContinue) }
        if ($combined -match 'https://[a-z0-9-]+\.trycloudflare\.com') {
            $publicUrl = $Matches[0]
            break
        }
    }

    if (-not $publicUrl) {
        throw "Gagal mendapatkan URL trycloudflare.com dalam 30 detik. Periksa $TunnelErrLogPath"
    }

    # 7. Hardening mode demo & sinkronisasi APP_URL
    Set-EnvValue -FilePath $EnvPath -Key 'APP_URL' -Value $publicUrl
    Set-EnvValue -FilePath $EnvPath -Key 'APP_DEBUG' -Value 'false'
    Set-EnvValue -FilePath $EnvPath -Key 'SESSION_SECURE_COOKIE' -Value 'true'

    & php artisan optimize | Out-Null

    # 8. Tunggu propagasi DNS subdomain trycloudflare.com dan verifikasi /up
    Write-Host "[SIPABU] Menunggu propagasi DNS & memverifikasi $publicUrl/up ..." -ForegroundColor Cyan
    $tunnelHost = ([System.Uri]$publicUrl).Host
    for ($i = 0; $i -lt 15; $i++) {
        $dnsOk = Resolve-DnsName -Name $tunnelHost -Server 1.1.1.1 -Type A -ErrorAction SilentlyContinue
        if ($dnsOk) { break }
        Start-Sleep -Seconds 2
    }
    Start-Sleep -Seconds 3
    & ipconfig /flushdns | Out-Null

    $verified = $false
    for ($i = 0; $i -lt 15; $i++) {
        try {
            $resp = Invoke-WebRequest -Uri "$publicUrl/up" -UseBasicParsing -TimeoutSec 8
            if ($resp.StatusCode -eq 200) {
                $verified = $true
                break
            }
        } catch {
            Start-Sleep -Seconds 2
            if ($i -eq 4) { & ipconfig /flushdns | Out-Null }
        }
    }

    if (-not $verified) {
        Write-Host "[SIPABU] Peringatan: DNS publik mungkin masih propagasi beberapa detik lagi." -ForegroundColor Yellow
    }

    @{
        url = $publicUrl
        pid = $tunnelProc.Id
        port = $Port
        startedAt = (Get-Date).ToString('o')
    } | ConvertTo-Json | Set-Content -Path $TunnelStatePath -Encoding UTF8

    Write-Host ""
    Write-Host "============================================================" -ForegroundColor Green
    Write-Host " SIPABU ONLINE — SIAP PRESENTASI DEMO & TES" -ForegroundColor Green
    Write-Host "============================================================" -ForegroundColor Green
    Write-Host " Portal Mahasiswa : $publicUrl"
    Write-Host " Form Pelaporan   : $publicUrl/lapor"
    Write-Host " Cek Status       : $publicUrl/cek-status"
    Write-Host " Login Petugas    : $publicUrl/login"
    Write-Host " Poster QR Admin  : $publicUrl/admin/qr-poster"
    Write-Host "------------------------------------------------------------"
    Write-Host " Akun Demo (password: password):"
    Write-Host "   - Admin       : admin@unsap.ac.id"
    Write-Host "   - Verifikator : rina@unsap.ac.id / budi@unsap.ac.id"
    Write-Host "============================================================" -ForegroundColor Green

    if ($Detached) {
        Write-Host " Mode background aktif (PID: $($tunnelProc.Id))." -ForegroundColor Cyan
        Write-Host " Jalankan .\scripts\demo-stop.ps1 untuk mematikan tunnel & memulihkan .env." -ForegroundColor Cyan
        return
    }

    Write-Host " Tekan Ctrl+C untuk mematikan tunnel dan memulihkan .env lokal." -ForegroundColor Yellow
    while (-not $tunnelProc.HasExited) {
        Start-Sleep -Seconds 1
    }
} finally {
    if (-not $Detached) {
        Restore-LocalEnvironment -TunnelProcess $tunnelProc
    } elseif (-not $publicUrl) {
        Restore-LocalEnvironment -TunnelProcess $tunnelProc
    }
}
