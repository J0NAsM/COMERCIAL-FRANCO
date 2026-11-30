param([Parameter(Mandatory=$true)][string]$Page, [ValidateSet('baseline','extra')][string]$Suite = 'baseline')
$ErrorActionPreference = 'Stop'
$testFile = if ($Suite -eq 'extra') { 'browser-extra.js' } else { 'browser.js' }
$code = Get-Content -Raw -Encoding UTF8 -LiteralPath (Join-Path $PSScriptRoot $testFile)
$response = & orca eval --page $Page --expression $code --json
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
$parsed = $response | ConvertFrom-Json
if (-not $parsed.ok) { $response; exit 1 }
$result = $parsed.result.result | ConvertFrom-Json
Write-Output "Browser $Suite suite: $($result.passed) passed, $($result.failed) failed"
if ($result.failed -ne 0) { exit 1 }
