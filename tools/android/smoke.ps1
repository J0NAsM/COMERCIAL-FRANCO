param([string]$Serial = 'emulator-5554')
$ErrorActionPreference = 'Stop'
if (!$Serial.StartsWith('emulator-')) { throw 'Smoke automation is restricted to an isolated emulator, not a customer phone.' }
$repoRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..'))
Push-Location $repoRoot
try {
    & node tests/android-device.cjs $Serial
    if ($LASTEXITCODE -ne 0) { throw "Android smoke failed with exit code $LASTEXITCODE" }
} finally { Pop-Location }
