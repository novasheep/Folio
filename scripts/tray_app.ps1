param(
    [int]$Port = 3888
)

$ErrorActionPreference = "SilentlyContinue"
# 开启高分屏 Per-Monitor V2 DPI 感知，彻底消除托盘右键菜单与图标模糊
try {
    Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public static class FolioDpiHelper {
    [DllImport("user32.dll")] public static extern bool SetProcessDpiAwarenessContext(IntPtr dpiContext);
    [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
    [DllImport("user32.dll", CharSet = CharSet.Auto)] public static extern IntPtr SendMessage(IntPtr hWnd, uint Msg, IntPtr wParam, IntPtr lParam);
    public static void EnableCrispDpi() {
        try { if (!SetProcessDpiAwarenessContext(new IntPtr(-4))) SetProcessDPIAware(); }
        catch { try { SetProcessDPIAware(); } catch {} }
    }
    public static void ApplyTaskbarIcon(IntPtr hWnd, IntPtr hBig, IntPtr hSmall) {
        if (hWnd == IntPtr.Zero) return;
        if (hBig != IntPtr.Zero) SendMessage(hWnd, 0x0080, new IntPtr(1), hBig);
        if (hSmall != IntPtr.Zero) SendMessage(hWnd, 0x0080, IntPtr.Zero, hSmall);
    }
}
"@
    [FolioDpiHelper]::EnableCrispDpi()
} catch {}
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
[System.Windows.Forms.Application]::EnableVisualStyles()

$RepoRoot      = Split-Path -Parent $PSScriptRoot
$PreviewScript = Join-Path $PSScriptRoot "preview.ps1"
$IndexScript   = Join-Path $PSScriptRoot "build_index.py"
$IconPath      = Join-Path $RepoRoot "docs\_theme\logo.ico"
$SettingsFile  = Join-Path $RepoRoot "docs\_theme\settings.json"
$TrayPidFile   = Join-Path $RepoRoot ".tray.pid"
$ProfileDir    = Join-Path $RepoRoot ".app_profile"
$HomeUrl       = "http://localhost:$Port/home.html"
$ReaderUrl     = "http://localhost:$Port/#/"
$EditorUrl     = "http://localhost:$Port/editor.html"
$StatusUrl     = "http://127.0.0.1:$Port/__api/client_status"

function Get-OpenMode {
    if (Test-Path $SettingsFile) {
        try {
            $cfg = Get-Content -Path $SettingsFile -Raw -Encoding UTF8 | ConvertFrom-Json
            if ($cfg -and $cfg.editor -and $cfg.editor.openMode -eq "app") { return "app" }
        } catch {}
    }
    return "browser"
}

function Get-CloseToExit {
    if (Test-Path $SettingsFile) {
        try {
            $cfg = Get-Content -Path $SettingsFile -Raw -Encoding UTF8 | ConvertFrom-Json
            if ($cfg -and $cfg.editor -and ($null -ne $cfg.editor.closeToExit)) { return [bool]$cfg.editor.closeToExit }
        } catch {}
    }
    return $true
}

function Set-EditorSetting([string]$Key, $Val) {
    $data = @{ reader = @{}; editor = @{} }
    if (Test-Path $SettingsFile) {
        try {
            $raw = Get-Content -Path $SettingsFile -Raw -Encoding UTF8 | ConvertFrom-Json
            if ($raw.reader) {
                $r = @{}
                $raw.reader.PSObject.Properties | ForEach-Object { $r[$_.Name] = $_.Value }
                $data.reader = $r
            }
            if ($raw.editor) {
                $e = @{}
                $raw.editor.PSObject.Properties | ForEach-Object { $e[$_.Name] = $_.Value }
                $data.editor = $e
            }
        } catch {}
    }
    $data.editor[$Key] = $Val
    $dir = Split-Path -Parent $SettingsFile
    if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
    $json = $data | ConvertTo-Json -Depth 6
    [System.IO.File]::WriteAllText($SettingsFile, $json + "`n", (New-Object System.Text.UTF8Encoding($false)))
}

function Set-OpenMode([string]$Mode) { Set-EditorSetting "openMode" $Mode }
function Set-CloseToExit([bool]$Flag) { Set-EditorSetting "closeToExit" $Flag }

$script:iconBig   = if (Test-Path $IconPath) { New-Object System.Drawing.Icon($IconPath, (New-Object System.Drawing.Size(64, 64))) } else { $null }
$script:iconSmall = if (Test-Path $IconPath) { New-Object System.Drawing.Icon($IconPath, [System.Windows.Forms.SystemInformation]::SmallIconSize) } else { $null }
$script:iconAppliedHwnd = [IntPtr]::Zero

function Find-AppBrowser {
    $candidates = @(
        (Join-Path ${env:ProgramFiles(x86)} "Microsoft\Edge\Application\msedge.exe"),
        (Join-Path $env:ProgramFiles "Microsoft\Edge\Application\msedge.exe"),
        (Join-Path $env:ProgramFiles "Google\Chrome\Application\chrome.exe"),
        (Join-Path ${env:ProgramFiles(x86)} "Google\Chrome\Application\chrome.exe"),
        (Join-Path $env:LOCALAPPDATA "Google\Chrome\Application\chrome.exe")
    )
    foreach ($p in $candidates) {
        if ($p -and (Test-Path $p)) { return $p }
    }
    return $null
}

function Open-TargetUrl([string]$Url) {
    $mode = Get-OpenMode
    if ($mode -eq "app") {
        $exe = Find-AppBrowser
        if ($exe) {
            if (-not (Test-Path $ProfileDir)) { New-Item -ItemType Directory -Path $ProfileDir -Force | Out-Null }
            $args = @(
                "--app=$Url",
                "--user-data-dir=`"$ProfileDir`"",
                "--window-size=1360,860",
                "--no-first-run",
                "--no-default-browser-check"
            )
            return (Start-Process -FilePath $exe -ArgumentList $args -WorkingDirectory $RepoRoot -PassThru)
        }
    }
    Start-Process $Url
    return $null
}

# 单实例互斥锁：如果托盘已在运行，则按当前打开方式直接打开页面并退出
$createdNew = $false
$mutex = New-Object System.Threading.Mutex($true, "Local\Folio_Tray_App_$Port", [ref]$createdNew)
if (-not $createdNew) {
    Open-TargetUrl $HomeUrl | Out-Null
    exit 0
}

# 启动后台服务（如未启动）
& powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File $PreviewScript -Action start -Port $Port -NoBrowser

# 校验服务是否就绪（最多等待 6 秒）
$ready = $false
for ($i = 0; $i -lt 30; $i++) {
    try {
        $resp = Invoke-WebRequest -Uri "http://127.0.0.1:$Port/__livereload_ts" -UseBasicParsing -TimeoutSec 2
        if ($resp.StatusCode -eq 200) { $ready = $true; break }
    } catch {}
    Start-Sleep -Milliseconds 200
}

if (-not $ready) {
    [System.Windows.Forms.MessageBox]::Show(
        "Folio 启动失败，请确认已安装 Python 3.8+ 且端口 $Port 未被其他程序占用。",
        "Folio",
        [System.Windows.Forms.MessageBoxButtons]::OK,
        [System.Windows.Forms.MessageBoxIcon]::Error
    ) | Out-Null
    try { $mutex.ReleaseMutex() } catch {}
    exit 1
}

Set-Content -Path $TrayPidFile -Value $PID -Encoding ASCII
$script:appProc = Open-TargetUrl $HomeUrl

# 创建系统托盘图标与右键菜单（按 DPI 精确匹配原生清晰帧）
$notifyIcon = New-Object System.Windows.Forms.NotifyIcon
if (Test-Path $IconPath) {
    try {
        $smSz = [System.Windows.Forms.SystemInformation]::SmallIconSize
        $notifyIcon.Icon = New-Object System.Drawing.Icon($IconPath, $smSz)
    } catch {
        $notifyIcon.Icon = New-Object System.Drawing.Icon($IconPath)
    }
} else {
    $notifyIcon.Icon = [System.Drawing.SystemIcons]::Application
}
$notifyIcon.Text = "Folio 本地工作台 (localhost:$Port)"
$notifyIcon.Visible = $true

$script:exiting = $false
function Shutdown-All {
    if ($script:exiting) { return }
    $script:exiting = $true
    if ($watchTimer) { try { $watchTimer.Stop(); $watchTimer.Dispose() } catch {} }
    try {
        $notifyIcon.Visible = $false
        $notifyIcon.Dispose()
    } catch {}
    if ($script:appProc -and -not $script:appProc.HasExited) {
        try { $script:appProc.CloseMainWindow() | Out-Null } catch {}
    }
    & powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File $PreviewScript -Action stop -Port $Port
    if (Test-Path $TrayPidFile) { Remove-Item $TrayPidFile -Force -ErrorAction SilentlyContinue }
    [System.Windows.Forms.Application]::Exit()
}

$menu = New-Object System.Windows.Forms.ContextMenuStrip
$menu.RenderMode = [System.Windows.Forms.ToolStripRenderMode]::System
$menu.Font = New-Object System.Drawing.Font("Microsoft YaHei UI", 9.5)

$itemHome = $menu.Items.Add("打开引导首页")
$itemHome.add_Click({ Open-TargetUrl $HomeUrl | Out-Null })

$itemReader = $menu.Items.Add("打开阅读器 / 博客站")
$itemReader.add_Click({ Open-TargetUrl $ReaderUrl | Out-Null })

$itemEditor = $menu.Items.Add("打开 Notion 风格编辑器")
$itemEditor.add_Click({ Open-TargetUrl $EditorUrl | Out-Null })

$menu.Items.Add("-") | Out-Null

$itemModeBrowser = New-Object System.Windows.Forms.ToolStripMenuItem("默认浏览器打开")
$itemModeApp     = New-Object System.Windows.Forms.ToolStripMenuItem("独立应用窗口打开")
$itemCloseExit   = New-Object System.Windows.Forms.ToolStripMenuItem("关闭窗口自动退出托盘")
function Sync-ModeMenu {
    $m = Get-OpenMode
    $itemModeBrowser.Checked = ($m -ne "app")
    $itemModeApp.Checked     = ($m -eq "app")
    $itemCloseExit.Checked   = (Get-CloseToExit)
}
$itemModeBrowser.add_Click({
    Set-OpenMode "browser"
    Sync-ModeMenu
    $script:appProc = $null
    Open-TargetUrl $HomeUrl | Out-Null
})
$itemModeApp.add_Click({
    Set-OpenMode "app"
    Sync-ModeMenu
    $script:iconAppliedHwnd = [IntPtr]::Zero
    $script:appProc = Open-TargetUrl $HomeUrl
})
$itemCloseExit.add_Click({
    $next = -not (Get-CloseToExit)
    Set-CloseToExit $next
    Sync-ModeMenu
})
$menu.Items.Add($itemModeBrowser) | Out-Null
$menu.Items.Add($itemModeApp) | Out-Null
$menu.Items.Add($itemCloseExit) | Out-Null
Sync-ModeMenu

$menu.Items.Add("-") | Out-Null

$itemReindex = $menu.Items.Add("重建搜索索引与统计")
$itemReindex.add_Click({
    Start-Process -FilePath "python" -ArgumentList "`"$IndexScript`"" -WorkingDirectory $RepoRoot -WindowStyle Hidden
    $notifyIcon.ShowBalloonTip(1600, "Folio", "已触发搜索索引与统计面板重建。", [System.Windows.Forms.ToolTipIcon]::Info)
})

$menu.Items.Add("-") | Out-Null

$itemExit = $menu.Items.Add("退出 Folio")
$itemExit.add_Click({ Shutdown-All })

$menu.add_Opening({ Sync-ModeMenu })
$notifyIcon.ContextMenuStrip = $menu
$notifyIcon.add_DoubleClick({ Open-TargetUrl $HomeUrl | Out-Null })

# 自动退出检测：独立应用窗口关闭或浏览器全部页面关闭超过 3 秒后，自动停止服务并退出托盘
$watchTimer = New-Object System.Windows.Forms.Timer
$watchTimer.Interval = 900
$watchTimer.add_Tick({
    # 为独立应用窗口强制注入 4K 高清原生任务栏图标
    if ($script:appProc -and -not $script:appProc.HasExited -and $script:iconBig) {
        try {
            $script:appProc.Refresh()
            $hw = $script:appProc.MainWindowHandle
            if ($hw -ne [IntPtr]::Zero -and $hw -ne $script:iconAppliedHwnd) {
                [FolioDpiHelper]::ApplyTaskbarIcon($hw, $script:iconBig.Handle, $script:iconSmall.Handle)
                $script:iconAppliedHwnd = $hw
            }
        } catch {}
    }
    if (-not (Get-CloseToExit)) {
        if ($script:appProc -and $script:appProc.HasExited) { $script:appProc = $null }
        return
    }
    if ($script:appProc -and $script:appProc.HasExited) {
        Shutdown-All
        return
    }
    try {
        $r = Invoke-WebRequest -Uri $StatusUrl -UseBasicParsing -TimeoutSec 2
        if ($r.StatusCode -eq 200) {
            $st = $r.Content | ConvertFrom-Json
            if ($st.everConnected -and ([int]$st.activeTabs -eq 0) -and ([double]$st.idleSeconds -ge 3.0)) {
                Shutdown-All
            }
        }
    } catch {}
})
$watchTimer.Start()

$appContext = New-Object System.Windows.Forms.ApplicationContext
[System.Windows.Forms.Application]::Run($appContext)

try { $notifyIcon.Visible = $false; $notifyIcon.Dispose() } catch {}
if (Test-Path $TrayPidFile) { Remove-Item $TrayPidFile -Force -ErrorAction SilentlyContinue }
try { $mutex.ReleaseMutex() } catch {}
