#requires -Version 5.1
[CmdletBinding()]
param(
    [string]$ProjectPath = "$env:USERPROFILE\source\The-Abstraction-Fullstack"
)

$ErrorActionPreference = "Stop"

# Nếu start.ps1 nằm ngay trong repo thì dùng thư mục đó
if (Test-Path (Join-Path $PSScriptRoot ".git")) { $ProjectPath = $PSScriptRoot }
if (-not (Test-Path $ProjectPath)) { throw "Không tìm thấy project: $ProjectPath. Hãy chạy setup.ps1 trước." }

foreach ($cmd in "dotnet", "npm") {
    if (-not (Get-Command $cmd -ErrorAction SilentlyContinue)) { throw "Thiếu $cmd. Hãy chạy setup.ps1 trước." }
}

function Start-InNewWindow($Title, $Directory, $Command) {
    Write-Host "Khởi động $Title ($Directory)" -ForegroundColor Cyan
    Start-Process powershell.exe -WorkingDirectory $Directory -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-Command", "`$Host.UI.RawUI.WindowTitle = '$Title'; $Command"
}

$csprojs = @(Get-ChildItem $ProjectPath -Recurse -File -Filter *.csproj |
    Where-Object { $_.FullName -notmatch '\\(bin|obj|node_modules)\\' })

# Có .NET Aspire AppHost thì chỉ cần chạy AppHost, không thì chạy các project Web
$backends = @($csprojs | Where-Object { $_.BaseName -like "*AppHost" })
$isAspire = $backends.Count -gt 0
if (-not $isAspire) {
    $backends = @($csprojs | Where-Object { (Get-Content $_.FullName -Raw) -match 'Microsoft\.NET\.Sdk\.Web' })
}
if ($backends.Count -eq 0) { Write-Warning "Không tìm thấy project backend." }

foreach ($p in $backends) {
    Start-InNewWindow $p.BaseName $p.DirectoryName "dotnet run"
}

# React: ưu tiên TheAbstraction.React, không có thì tìm package.json khác
$reactPath = Join-Path $ProjectPath "TheAbstraction.React"
if (-not (Test-Path (Join-Path $reactPath "package.json"))) {
    $candidate = Get-ChildItem $ProjectPath -Recurse -File -Filter package.json |
        Where-Object { $_.FullName -notmatch '\\(node_modules|bin|obj)\\' } |
        Select-Object -First 1
    $reactPath = if ($candidate) { $candidate.DirectoryName } else { $null }
}

if (-not $reactPath) {
    Write-Warning "Không tìm thấy project React."
} elseif ($isAspire) {
    Write-Host "Đang dùng Aspire: nếu AppHost chưa chạy React thì chạy 'npm run dev' trong $reactPath." -ForegroundColor Yellow
} else {
    $scripts = (Get-Content (Join-Path $reactPath "package.json") -Raw | ConvertFrom-Json).scripts
    $run = if ($scripts.dev) { "npm.cmd run dev" } else { "npm.cmd start" }
    if (-not (Test-Path (Join-Path $reactPath "node_modules"))) { $run = "npm.cmd install; $run" }
    Start-InNewWindow "React" $reactPath $run
}

Write-Host "`nXem địa chỉ truy cập trong các cửa sổ vừa mở. Nhấn Ctrl+C ở từng cửa sổ để dừng." -ForegroundColor Green
