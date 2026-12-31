#requires -Version 5.1
#requires -RunAsAdministrator
[CmdletBinding()]
param(
    [string]$Workspace = "$env:USERPROFILE\source",
    [string]$RepoUrl = "https://github.com/buitrieuvi/The-Abstraction-Fullstack.git",
    [string]$Branch = "develop",
    [switch]$SkipBuild
)

$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"   # tải file nhanh hơn trên PowerShell 5.1
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$ProjectPath = Join-Path $Workspace "The-Abstraction-Fullstack"

function Write-Step($Message) { Write-Host "`n==== $Message ====" -ForegroundColor Cyan }
function Test-Command($Name) { return [bool](Get-Command $Name -ErrorAction SilentlyContinue) }

function Refresh-Path {
    $machine = [Environment]::GetEnvironmentVariable("Path", "Machine")
    $user = [Environment]::GetEnvironmentVariable("Path", "User")
    $env:Path = "$machine;$user"
}

function Install-FromUrl($Url, $FileName, $Arguments) {
    $file = Join-Path $env:TEMP $FileName
    Write-Host "Đang tải $FileName..."
    Invoke-WebRequest $Url -OutFile $file -UseBasicParsing
    Write-Host "Đang cài $FileName..."
    if ($file -like "*.msi") {
        $p = Start-Process msiexec.exe -ArgumentList "/i `"$file`" /qn /norestart" -Wait -PassThru
    } else {
        $p = Start-Process $file -ArgumentList $Arguments -Wait -PassThru
    }
    if ($p.ExitCode -notin 0, 3010) { throw "Cài $FileName thất bại (mã $($p.ExitCode))." }
    Remove-Item $file -Force -ErrorAction SilentlyContinue
}

function Install-GitHubAsset($Repo, $Pattern, $Arguments) {
    $release = Invoke-RestMethod "https://api.github.com/repos/$Repo/releases/latest"
    $asset = $release.assets | Where-Object { $_.name -match $Pattern } | Select-Object -First 1
    if (-not $asset) { throw "Không tìm thấy bộ cài của $Repo." }
    Install-FromUrl $asset.browser_download_url $asset.name $Arguments
}

Write-Host "THE ABSTRACTION - WINDOWS DEVELOPER SETUP" -ForegroundColor Green
Write-Host "Workspace: $Workspace"
Write-Host "Repository: $RepoUrl ($Branch)"

if ([Environment]::OSVersion.Platform -ne "Win32NT") { throw "Script này chỉ hỗ trợ Windows." }
New-Item -ItemType Directory -Force -Path $Workspace | Out-Null

# 1. Cài công cụ nền (bộ cài chính thức, Windows x64)
Write-Step "Cài công cụ"
Refresh-Path
if (-not (Test-Command "git")) {
    Install-GitHubAsset "git-for-windows/git" '^Git-.*-64-bit\.exe$' "/VERYSILENT /NORESTART"
}
if (-not (Test-Command "node")) {
    $list = Invoke-RestMethod "https://nodejs.org/dist/index.json"
    $v = ($list | Where-Object { $_.lts } | Select-Object -First 1).version
    Install-FromUrl "https://nodejs.org/dist/$v/node-$v-x64.msi" "node-$v-x64.msi"
}
if (-not (Test-Command "code")) {
    Install-FromUrl "https://update.code.visualstudio.com/latest/win32-x64/stable" "VSCodeSetup.exe" "/VERYSILENT /NORESTART /MERGETASKS=!runcode,addtopath"
}
if (-not (Test-Command "gh")) {
    Install-GitHubAsset "cli/cli" 'windows_amd64\.msi$'
}
Refresh-Path
if (-not (Test-Command "git")) { throw "Chưa có git. Mở lại terminal rồi chạy lại script." }

# 2. Clone hoặc cập nhật repository
Write-Step "Lấy mã nguồn"
if (Test-Path (Join-Path $ProjectPath ".git")) {
    git -C $ProjectPath remote set-branches origin '*'   # sửa bản clone single-branch cũ
    git -C $ProjectPath fetch origin
    if ($LASTEXITCODE -ne 0) { throw "Git fetch thất bại." }
    git -C $ProjectPath switch $Branch
    if ($LASTEXITCODE -ne 0) { throw "Không chuyển được sang nhánh $Branch." }
    git -C $ProjectPath pull --ff-only origin $Branch
    if ($LASTEXITCODE -ne 0) { throw "Git pull thất bại. Hãy kiểm tra thay đổi local." }
} else {
    if (Test-Path $ProjectPath) { throw "Thư mục $ProjectPath đã tồn tại nhưng không phải Git repository." }
    git clone --branch $Branch $RepoUrl $ProjectPath
    if ($LASTEXITCODE -ne 0) { throw "Clone thất bại. Hãy kiểm tra mạng và quyền truy cập GitHub." }
}

# 3. Cài .NET SDK theo target framework của project
Write-Step "Phát hiện phiên bản .NET"
$frameworks = @()
Get-ChildItem $ProjectPath -Recurse -File -Include *.csproj,global.json,Directory.Build.props |
    Where-Object { $_.FullName -notmatch '\\(bin|obj|node_modules)\\' } |
    ForEach-Object {
        if ($_.Name -eq "global.json") {
            try {
                $g = Get-Content $_.FullName -Raw | ConvertFrom-Json
                if ($g.sdk.version) { $frameworks += [version]$g.sdk.version }
            } catch { Write-Warning "Không đọc được $($_.FullName)" }
        } else {
            $raw = Get-Content $_.FullName -Raw
            foreach ($m in [regex]::Matches($raw, '<TargetFrameworks?>([^<]+)</TargetFrameworks?>')) {
                foreach ($tfm in ($m.Groups[1].Value -split ';')) {
                    if ($tfm -match 'net(\d+)\.0') { $frameworks += [version]"$($Matches[1]).0" }
                }
            }
        }
    }
$majorVersions = @($frameworks | ForEach-Object { $_.Major } | Where-Object { $_ -ge 6 } | Sort-Object -Unique)
if ($majorVersions.Count -eq 0) { $majorVersions = @(10) }
foreach ($major in $majorVersions) {
    $installed = (Test-Command "dotnet") -and [bool](dotnet --list-sdks | Select-String "^$major\.")
    if (-not $installed) {
        Install-FromUrl "https://aka.ms/dotnet/$major.0/dotnet-sdk-win-x64.exe" "dotnet-sdk-$major.exe" "/install /quiet /norestart"
        Refresh-Path
    }
}

# 4. Kiểm tra công cụ
Write-Step "Kiểm tra công cụ"
foreach ($cmd in "git", "node", "npm", "dotnet", "code", "gh") {
    if (-not (Test-Command $cmd)) { Write-Warning "$cmd chưa có trong PATH. Đóng/mở lại terminal." }
}
if (Test-Command "git") { git --version }
if (Test-Command "node") { node --version; npm --version }
if (Test-Command "dotnet") { dotnet --list-sdks }
if (Test-Command "code") { code --version | Select-Object -First 1 }

# 5. Cấu hình Git
Write-Step "Cấu hình Git"
if (-not (git config --global user.name)) {
    $gitName = Read-Host "Nhập tên hiển thị Git"
    if ($gitName) { git config --global user.name $gitName }
}
if (-not (git config --global user.email)) {
    $gitEmail = Read-Host "Nhập email GitHub dùng cho commit"
    if ($gitEmail) { git config --global user.email $gitEmail }
}
if (-not (git config --get credential.helper)) { git config --global credential.helper manager }

if (Test-Command "gh") {
    $ErrorActionPreference = "Continue"   # gh ghi stderr khi chưa đăng nhập
    gh auth status *> $null
    $loggedIn = ($LASTEXITCODE -eq 0)
    $ErrorActionPreference = "Stop"
    if (-not $loggedIn) {
        gh auth login --web --git-protocol https
        if ($LASTEXITCODE -ne 0) { Write-Warning "Đăng nhập GitHub chưa xong. Chạy 'gh auth login' sau." }
    }
}

# 6. Cài thư viện React
Write-Step "Cài thư viện React"
$reactPath = Join-Path $ProjectPath "TheAbstraction.React"
if (-not (Test-Path (Join-Path $reactPath "package.json"))) {
    $candidate = Get-ChildItem $ProjectPath -Recurse -Filter package.json -File |
        Where-Object { $_.FullName -notmatch '\\(node_modules|bin|obj)\\' } |
        Select-Object -First 1
    if ($candidate) { $reactPath = $candidate.DirectoryName }
}
if ((Test-Path (Join-Path $reactPath "package.json")) -and (Test-Command "npm")) {
    Push-Location $reactPath
    try {
        # npm.cmd tránh bị chặn bởi ExecutionPolicy
        if (Test-Path "package-lock.json") { npm.cmd ci } else { npm.cmd install }
        if ($LASTEXITCODE -ne 0) { throw "Cài dependencies React thất bại tại $reactPath." }
    } finally { Pop-Location }
} else {
    Write-Warning "Không tìm thấy package.json hoặc npm. Bỏ qua."
}

# 7. Restore và build .NET
Write-Step "Restore và build .NET"
if (Test-Command "dotnet") {
    $files = @(Get-ChildItem $ProjectPath -Recurse -File -Include *.sln,*.slnx,*.csproj |
        Where-Object { $_.FullName -notmatch '\\(bin|obj|node_modules)\\' })
    $targets = @($files | Where-Object { $_.Extension -in ".sln", ".slnx" })
    if ($targets.Count -eq 0) { $targets = @($files | Where-Object { $_.Extension -eq ".csproj" }) }
    foreach ($t in $targets) {
        dotnet restore $t.FullName
        if ($LASTEXITCODE -ne 0) { throw "dotnet restore thất bại: $($t.FullName)" }
        if (-not $SkipBuild) {
            dotnet build $t.FullName --no-restore
            if ($LASTEXITCODE -ne 0) { throw "dotnet build thất bại: $($t.FullName)" }
        }
    }
} else { Write-Warning ".NET SDK chưa sẵn sàng; bỏ qua restore/build." }

# 8. Extensions VS Code
Write-Step "Cài extensions VS Code"
if (Test-Command "code") {
    $extensions = "ms-dotnettools.csdevkit", "ms-dotnettools.csharp",
        "ms-dotnettools.vscode-dotnet-runtime", "dbaeumer.vscode-eslint",
        "esbenp.prettier-vscode", "bradlc.vscode-tailwindcss",
        "eamodio.gitlens", "GitHub.vscode-pull-request-github"
    foreach ($ext in $extensions) { code --install-extension $ext --force }
    code $ProjectPath
} else { Write-Warning "Không gọi được lệnh code. Mở VS Code thủ công." }

Write-Step "HOÀN TẤT"
Write-Host "Project: $ProjectPath" -ForegroundColor Green
Write-Host "Bật Settings Sync: biểu tượng bánh răng > Turn on Settings Sync > GitHub."
Read-Host "Nhấn Enter để đóng"
