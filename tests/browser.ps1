param(
  [Parameter(Mandatory=$true)][string]$Page,
  [Parameter(Mandatory=$true)][ValidatePattern('^http://127\.0\.0\.1:30[89][0-9]$')][string]$ExpectedOrigin,
  [ValidateSet('baseline','extra','operational')][string]$Suite = 'baseline'
)
$ErrorActionPreference = 'Stop'
$testFile = switch ($Suite) { 'extra' {'browser-extra.js'} 'operational' {'web-operational.js'} default {'browser.js'} }
$orcaCommand = if ($env:ORCA_CLI_COMMAND) { $env:ORCA_CLI_COMMAND } else { 'orca' }
$code = Get-Content -Raw -Encoding UTF8 -LiteralPath (Join-Path $PSScriptRoot $testFile)
$originLiteral = "'$ExpectedOrigin'"
$expectedPath = if ($Suite -eq 'operational') { '/' } else { '/demo/' }
$pathLiteral = "'$expectedPath'"
$expression = $code.Trim().TrimEnd(';')
$guarded = "(() => { if(location.origin !== $originLiteral || location.pathname !== $pathLiteral) throw Error('Mutation suite requires the explicit disposable test origin and path'); return ($expression); })()"
$response = & $orcaCommand eval --page $Page --expression $guarded --json
if ($LASTEXITCODE -ne 0) { Write-Output $response; exit $LASTEXITCODE }
$parsed = $response | ConvertFrom-Json
if (-not $parsed.ok) { $response; exit 1 }
$result = $parsed.result.result | ConvertFrom-Json
Write-Output "Browser $Suite suite: $($result.passed) passed, $($result.failed) failed"
if ($result.failed -ne 0) { exit 1 }
