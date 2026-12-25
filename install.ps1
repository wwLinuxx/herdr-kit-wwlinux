# Installs or updates herdr-kit on Windows. Repeating it is safe: threads, settings and your own keys stay.
#   irm https://raw.githubusercontent.com/wwLinuxx/herdr-kit-wwlinux/main/install.ps1 | iex
# A piped script takes no words of its own, so say them before it:
#   $env:HERDR_KIT_VERSION = '0.7.0-wwlinux.1'    this version instead of the newest
#   $env:HERDR_KIT_NOW = '1'                      even while agents work: their turns are cut off
# or: & ([scriptblock]::Create((irm <the same address>))) -Version 0.7.0-wwlinux.1 -Now
# In a clone, powershell -ExecutionPolicy Bypass -File .\install.ps1 builds the engine from the source instead of downloading it.
# Remove everything again: & "$env:USERPROFILE\.local\bin\herdr-kitd.exe" remove
# macOS and Linux: install.sh
param([string]$Version = $env:HERDR_KIT_VERSION, [switch]$Now = [bool]$env:HERDR_KIT_NOW)

# All of it is one block, so half a download runs nothing, and nothing of it stays in your session.
& {
    param([string]$Version, [bool]$Now, [string]$Script)
    $ErrorActionPreference = 'Stop'
    $ProgressPreference = 'SilentlyContinue'
    $tls = [Net.ServicePointManager]::SecurityProtocol
    $dir = $null
    $failed = $null

    function Get-File([string]$From, [string]$To) {
        for ($try = 1; ; $try++) {
            $web = New-Object Net.WebClient
            try {
                $web.Headers.Add('User-Agent', 'herdr-kit-install')
                $web.DownloadFile($From, $To)
                return
            } catch {
                if ($try -ge 3) { throw "The download of $From failed: $($_.Exception.GetBaseException().Message)" }
                Start-Sleep -Seconds 1
            } finally { $web.Dispose() }
        }
    }

    try {
        if ($env:OS -ne 'Windows_NT') { throw 'This script is for Windows. On macOS and Linux run install.sh' }
        $version = "$Version" -replace '^v', ''
        $words = @()
        if ($Now) { $words += '--now' }

        if ($Script -and (Split-Path -Leaf $Script) -eq 'install.ps1' -and (Test-Path -LiteralPath (Join-Path (Split-Path -Parent $Script) 'Cargo.toml'))) {
            $here = Split-Path -Parent $Script
            if ($version) { throw 'In a clone the version is the one checked out: git checkout v<version>' }
            if (-not (Get-Command cargo -ErrorAction SilentlyContinue)) { throw 'cargo is needed: install Rust from https://rustup.rs with the Visual Studio C++ build tools' }
            Push-Location -LiteralPath $here
            try {
                & cargo build --release --locked
                if ($LASTEXITCODE -ne 0) { throw 'The build failed, its messages are above' }
            } finally { Pop-Location }
            $target = $env:CARGO_TARGET_DIR
            if (-not $target) { $target = Join-Path $here 'target' }
            & (Join-Path $target 'release\herdr-kitd.exe') setup (Join-Path $here 'herdr\mods\kit') @words
            if ($LASTEXITCODE -ne 0) { throw 'The setup stopped, its message is above' }
            return
        }

        # A 32-bit PowerShell on a 64-bit Windows says x86 and keeps the truth in the second one.
        $arch = $env:PROCESSOR_ARCHITEW6432
        if (-not $arch) { $arch = $env:PROCESSOR_ARCHITECTURE }
        if ($arch -eq 'ARM64') {
            if ([Environment]::OSVersion.Version.Build -lt 22000) { throw 'There is no ARM build, and Windows 10 on ARM can''t run the x64 one. Windows 11 can' }
            Write-Host 'Windows on ARM: there is no ARM build. The x64 one is installed, Windows 11 runs it by emulation. Nobody has tried that yet.'
        } elseif ($arch -ne 'AMD64') { throw "There is no build for $arch Windows, only for x64" }

        $releases = $env:HERDR_KIT_RELEASES
        if (-not $releases) { $releases = 'https://github.com/wwLinuxx/herdr-kit-wwlinux/releases' }
        if ($version) { $from = "$releases/download/v$version" } else { $from = "$releases/latest/download" }
        [Net.ServicePointManager]::SecurityProtocol = $tls -bor [Net.SecurityProtocolType]::Tls12

        $dir = Join-Path ([IO.Path]::GetTempPath()) ('herdr-kit-' + [guid]::NewGuid().ToString('N'))
        [void][IO.Directory]::CreateDirectory($dir)
        $file = 'herdr-kit-windows-x64.zip'
        $zip = Join-Path $dir $file
        $sums = Join-Path $dir 'SHA256SUMS'
        Write-Host "Downloading $from/$file"
        Get-File "$from/$file" $zip
        Get-File "$from/SHA256SUMS" $sums

        $want = $null
        foreach ($line in [IO.File]::ReadAllLines($sums)) {
            if ($line -match '^([0-9a-fA-F]{64}) [ *](.+)$' -and $Matches[2] -eq $file) { $want = $Matches[1] }
        }
        if (-not $want) { throw "SHA256SUMS doesn't name $file, nothing is installed" }
        $stream = [IO.File]::OpenRead($zip)
        try { $hash = [Security.Cryptography.SHA256]::Create().ComputeHash($stream) } finally { $stream.Dispose() }
        if (([BitConverter]::ToString($hash) -replace '-', '') -ne $want) { throw "The checksum of $file is wrong, nothing is installed" }

        Add-Type -AssemblyName System.IO.Compression.FileSystem
        $out = Join-Path $dir 'unpacked'
        [IO.Compression.ZipFile]::ExtractToDirectory($zip, $out)
        & (Join-Path $out 'herdr-kit\herdr-kitd.exe') setup (Join-Path $out 'herdr-kit\mod') @words
        if ($LASTEXITCODE -ne 0) { throw 'The setup stopped, its message is above' }
    } catch {
        $failed = $_.Exception.Message
    } finally {
        [Net.ServicePointManager]::SecurityProtocol = $tls
        if ($dir) { Remove-Item -LiteralPath $dir -Recurse -Force -ErrorAction SilentlyContinue }
    }

    if ($failed) {
        Write-Host "herdr-kit is not installed: $failed" -ForegroundColor Red
        # Run as a file it ends with a code. Piped into your session it must not close it.
        if ($Script) { exit 1 }
        $global:LASTEXITCODE = 1
    }
} $Version $Now.IsPresent $PSCommandPath
