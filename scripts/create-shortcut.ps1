$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $PSScriptRoot
$TrayScript = Join-Path $PSScriptRoot "tray_app.ps1"
$IconPath = [System.IO.Path]::GetFullPath((Join-Path $RepoRoot "docs\_theme\logo.ico"))
$Desktop = [Environment]::GetFolderPath("Desktop")
$ShortcutPath = Join-Path $Desktop "Folio.lnk"

# 解除从网络/微信/压缩包下载后的 Windows 安全锁定标记 (Mark-of-the-Web)
try {
    Get-ChildItem -Path $RepoRoot -Recurse -File -ErrorAction SilentlyContinue | Unblock-File -ErrorAction SilentlyContinue
} catch {}

$wsh = New-Object -ComObject WScript.Shell
$sc = $wsh.CreateShortcut($ShortcutPath)
$sc.TargetPath = "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe"
$sc.Arguments = "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$TrayScript`""
$sc.WorkingDirectory = $RepoRoot
$sc.WindowStyle = 7
$sc.Description = "Folio · 本地笔记、博客与科研一体化工作台"
if (Test-Path $IconPath) {
    $sc.IconLocation = "$IconPath,0"
}
$sc.Save()

# 通知 Windows 资源管理器立即刷新桌面图标缓存
try {
    $sig = @'
[DllImport("shell32.dll", CharSet = CharSet.Auto, SetLastError = true)]
public static extern void SHChangeNotify(uint wEventId, uint uFlags, IntPtr dwItem1, IntPtr dwItem2);
'@
    $shell32 = Add-Type -MemberDefinition $sig -Name "Shell32Notify" -Namespace "FolioUtil" -PassThru
    $shell32::SHChangeNotify(0x08000000, 0x0000, [IntPtr]::Zero, [IntPtr]::Zero)
} catch {}

Write-Host "============================================================" -ForegroundColor Green
Write-Host "  已成功创建/更新桌面快捷方式：$ShortcutPath" -ForegroundColor Green
Write-Host "  应用目录：$RepoRoot" -ForegroundColor Cyan
Write-Host "  图标文件：$IconPath" -ForegroundColor Cyan
Write-Host "  双击桌面 Folio 图标即可启动并常驻系统托盘！" -ForegroundColor Green
Write-Host "============================================================" -ForegroundColor Green
