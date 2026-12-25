# The file of a release for Windows: the engine, the mod and the licences, the twin of pack.sh.
#   pwsh .github/pack.ps1 <herdr-kitd.exe> <folder>
param([Parameter(Mandatory)][string]$Engine, [Parameter(Mandatory)][string]$Out)
$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent $PSScriptRoot
$Engine = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($Engine)
$Out = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($Out)
$name = 'herdr-kit-windows-x64.zip'
$dir = Join-Path ([IO.Path]::GetTempPath()) ('herdr-kit-pack-' + [guid]::NewGuid().ToString('N'))
try {
    $kit = Join-Path $dir 'herdr-kit'
    [void][IO.Directory]::CreateDirectory($kit)
    [void][IO.Directory]::CreateDirectory($Out)
    Copy-Item -LiteralPath $Engine -Destination (Join-Path $kit 'herdr-kitd.exe')
    Copy-Item -LiteralPath (Join-Path $repo 'herdr/mods/kit') -Destination (Join-Path $kit 'mod') -Recurse
    foreach ($editor in 'gpui-kit.d.ts', 'jsconfig.json') { Remove-Item -LiteralPath (Join-Path $kit "mod/$editor") -ErrorAction SilentlyContinue }
    Copy-Item -LiteralPath (Join-Path $repo 'LICENSE'), (Join-Path $repo 'THIRD_PARTY.md') -Destination $kit
    $zip = Join-Path $Out $name
    if (Test-Path -LiteralPath $zip) { Remove-Item -LiteralPath $zip }
    Add-Type -AssemblyName System.IO.Compression
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    # Entry by entry: Windows PowerShell's own way writes "\" into the names.
    $archive = [IO.Compression.ZipFile]::Open($zip, 'Create')
    try {
        foreach ($f in Get-ChildItem -LiteralPath $kit -Recurse -File) {
            $entry = 'herdr-kit/' + $f.FullName.Substring((Get-Item -LiteralPath $kit).FullName.Length + 1).Replace('\', '/')
            [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $f.FullName, $entry)
        }
    } finally { $archive.Dispose() }
    $stream = [IO.File]::OpenRead($zip)
    try { $hash = [Security.Cryptography.SHA256]::Create().ComputeHash($stream) } finally { $stream.Dispose() }
    # As sha256sum writes it: one file of sums for all systems.
    [IO.File]::AppendAllText((Join-Path $Out 'SHA256SUMS'), (([BitConverter]::ToString($hash) -replace '-', '').ToLower() + "  $name`n"))
} finally { Remove-Item -LiteralPath $dir -Recurse -Force -ErrorAction SilentlyContinue }
