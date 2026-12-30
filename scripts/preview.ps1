param(
    [ValidateSet("start", "stop", "status")]
    [string]$Action = "start",
    [int]$Port = 3888,
    [switch]$NoBrowser,
    [string]$Entry = "home.html"
)

$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $PSScriptRoot
$PidFile = Join-Path $RepoRoot ".preview.pid"
$TrayPidFile = Join-Path $RepoRoot ".tray.pid"
$Url = "http://localhost:$Port/$Entry"

function Get-LivePidFromFile([string]$Path) {
    if (Test-Path $Path) {
        $raw = (Get-Content $Path -ErrorAction SilentlyContinue | Select-Object -First 1)
        if ($raw -match '^\d+$') {
            $proc = Get-Process -Id ([int]$raw) -ErrorAction SilentlyContinue
            if ($proc) { return [int]$raw }
        }
    }
    return $null
}

if ($Action -eq "status") {
    $existingPid = Get-LivePidFromFile $PidFile
    if ($existingPid) {
        Write-Host "[Folio] 运行中 | PID=$existingPid | $Url" -ForegroundColor Green
    } else {
        Write-Host "[Folio] 未运行" -ForegroundColor Yellow
    }
    exit 0
}

if ($Action -eq "stop") {
    $stopped = $false
    $existingPid = Get-LivePidFromFile $PidFile
    if ($existingPid) {
        Stop-Process -Id $existingPid -Force -ErrorAction SilentlyContinue
        $stopped = $true
        Write-Host "[Folio] 已停止本地服务 (PID=$existingPid)" -ForegroundColor Green
    }
    try {
        $conns = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
        foreach ($c in $conns) {
            if ($c.OwningProcess -and $c.OwningProcess -ne 0) {
                $p = Get-Process -Id $c.OwningProcess -ErrorAction SilentlyContinue
                if ($p -and $p.ProcessName -match "python") {
                    Stop-Process -Id $c.OwningProcess -Force -ErrorAction SilentlyContinue
                    $stopped = $true
                    Write-Host "[Folio] 已清理端口 $Port 上的 Python 服务 (PID=$($c.OwningProcess))" -ForegroundColor Green
                }
            }
        }
    } catch {}

    $trayPid = Get-LivePidFromFile $TrayPidFile
    if ($trayPid -and $trayPid -ne $PID) {
        Stop-Process -Id $trayPid -Force -ErrorAction SilentlyContinue
        $stopped = $true
        Write-Host "[Folio] 已退出系统托盘图标 (PID=$trayPid)" -ForegroundColor Green
    }

    if (Test-Path $PidFile) { Remove-Item $PidFile -Force -ErrorAction SilentlyContinue }
    if (Test-Path $TrayPidFile) { Remove-Item $TrayPidFile -Force -ErrorAction SilentlyContinue }

    if (-not $stopped) {
        Write-Host "[Folio] 当前没有正在运行的服务。" -ForegroundColor Yellow
    }
    exit 0
}

function Find-RealPython {
    $candidates = @()
    foreach ($cmdName in @("python", "python3", "py")) {
        $cmds = Get-Command $cmdName -All -ErrorAction SilentlyContinue
        foreach ($c in $cmds) {
            if ($c.Source -and ($c.Source -notmatch '\\WindowsApps\\')) {
                $candidates += $c.Source
            }
        }
    }
    $globs = @(
        (Join-Path $env:LOCALAPPDATA "Programs\Python\Python3*\python.exe"),
        "C:\Python3*\python.exe",
        "C:\Program Files\Python3*\python.exe",
        (Join-Path $env:USERPROFILE "anaconda3\python.exe"),
        (Join-Path $env:USERPROFILE "miniconda3\python.exe"),
        "C:\ProgramData\anaconda3\python.exe",
        "C:\ProgramData\miniconda3\python.exe",
        "D:\Anaconda*\python.exe",
        "E:\Environment\Anaconda\python.exe"
    )
    foreach ($g in $globs) {
        Get-Item $g -ErrorAction SilentlyContinue | ForEach-Object { $candidates += $_.FullName }
    }
    foreach ($exe in ($candidates | Select-Object -Unique)) {
        if (-not (Test-Path $exe)) { continue }
        try {
            $ver = & $exe --version 2>&1
            if ($LASTEXITCODE -eq 0 -and ($ver -match 'Python\s+3\.')) { return $exe }
        } catch {}
    }
    return $null
}

if ($Action -eq "start") {
    $pythonExe = Find-RealPython
    if (-not $pythonExe) {
        Write-Host "[Folio] 未检测到有效的 Python 3.8+ 环境，请先安装 Python 并勾选 Add Python to PATH。" -ForegroundColor Red
        Set-Content -Path (Join-Path $RepoRoot ".preview.log") -Value "未检测到有效的 Python 3.8+ 环境（已跳过 WindowsApps 占位程序）。" -Encoding UTF8
        exit 1
    }

    & $pythonExe (Join-Path $PSScriptRoot "build_index.py")

    $existingPid = Get-LivePidFromFile $PidFile
    if ($existingPid) {
        Write-Host "[Folio] 服务已在运行 (PID=$existingPid) -> $Url" -ForegroundColor Cyan
        if (-not $NoBrowser) { Start-Process $Url }
        exit 0
    }

    $serverScript = Join-Path $PSScriptRoot "serve_docs.py"
    $logFile = Join-Path $RepoRoot ".preview.log"
    $proc = Start-Process -FilePath $pythonExe `
        -ArgumentList "`"$serverScript`"", "--port", "$Port" `
        -WorkingDirectory $RepoRoot `
        -WindowStyle Hidden `
        -RedirectStandardError $logFile `
        -PassThru

    Set-Content -Path $PidFile -Value $proc.Id -Encoding ASCII

    $ready = $false
    for ($i = 0; $i -lt 25; $i++) {
        Start-Sleep -Milliseconds 200
        try {
            $resp = Invoke-WebRequest -Uri "http://127.0.0.1:$Port/__livereload_ts" -UseBasicParsing -TimeoutSec 2
            if ($resp.StatusCode -eq 200) { $ready = $true; break }
        } catch {}
    }

    if ($ready) {
        Write-Host "============================================================" -ForegroundColor Green
        Write-Host "  Folio 本地工作台已启动：$Url" -ForegroundColor Green
        Write-Host "  后台 PID：$($proc.Id)（停止请运行 关闭 Folio.bat）" -ForegroundColor Green
        Write-Host "============================================================" -ForegroundColor Green
        if (-not $NoBrowser) { Start-Process $Url }
    } else {
        Write-Host "[Folio] 启动失败，请检查端口 $Port 是否被占用或 Python 环境是否正常。" -ForegroundColor Red
        exit 1
    }
}
