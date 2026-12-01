param([ValidateSet('Debug','Release')][string]$Configuration = 'Debug')
$ErrorActionPreference = 'Stop'
$repoRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..'))
$sdkRoot = if ($env:ANDROID_HOME) { $env:ANDROID_HOME } elseif ($env:ANDROID_SDK_ROOT) { $env:ANDROID_SDK_ROOT } else { throw 'Set ANDROID_HOME to an Android SDK with platform 35 and build-tools 35.0.0.' }
$javaRoot = if ($env:JAVA_HOME) { $env:JAVA_HOME } else { throw 'Set JAVA_HOME to JDK 21.' }
$sdkTools = Join-Path $sdkRoot 'build-tools\35.0.0'
$androidJar = Join-Path $sdkRoot 'platforms\android-35\android.jar'
foreach ($required in @($androidJar, (Join-Path $sdkTools 'aapt2.exe'), (Join-Path $javaRoot 'bin\javac.exe'))) { if (!(Test-Path -LiteralPath $required)) { throw "Missing prerequisite: $required" } }
if ($Configuration -eq 'Release' -and (!$env:FRANCO_ANDROID_KEYSTORE -or !$env:FRANCO_ANDROID_KEY_ALIAS -or !$env:FRANCO_ANDROID_STORE_PASSWORD -or !$env:FRANCO_ANDROID_KEY_PASSWORD)) {
    throw 'Release requires FRANCO_ANDROID_KEYSTORE, FRANCO_ANDROID_KEY_ALIAS, FRANCO_ANDROID_STORE_PASSWORD, FRANCO_ANDROID_KEY_PASSWORD. Keep the private signing key outside the repository.'
}
$buildRoot = Join-Path $repoRoot ('mobile\build\' + [Guid]::NewGuid().ToString('N'))
$resourceRoot = Join-Path $buildRoot 'res'
$classesRoot = Join-Path $buildRoot 'classes'
$generatedRoot = Join-Path $buildRoot 'generated'
$dexRoot = Join-Path $buildRoot 'dex'
New-Item -ItemType Directory -Force $buildRoot,$classesRoot,$generatedRoot,$dexRoot | Out-Null
Copy-Item -LiteralPath (Join-Path $repoRoot 'mobile\android\res') -Destination $resourceRoot -Recurse
$manifest = Join-Path $buildRoot 'AndroidManifest.xml'
[xml]$manifestXml = Get-Content -Raw -LiteralPath (Join-Path $repoRoot 'mobile\android\AndroidManifest.xml')
$androidNs = 'http://schemas.android.com/apk/res/android'
$null = $manifestXml.manifest.application.SetAttribute('debuggable',$androidNs,($Configuration -eq 'Debug').ToString().ToLowerInvariant())
if ($Configuration -eq 'Debug') {
    $null = $manifestXml.manifest.application.SetAttribute('label',$androidNs,'Comercial Franco (validacion)')
    Copy-Item -LiteralPath (Join-Path $repoRoot 'mobile\android\network_security_config_debug.xml') -Destination (Join-Path $resourceRoot 'xml\network_security_config.xml')
} else { $null = $manifestXml.manifest.SetAttribute('versionName',$androidNs,'0.1.0') }
$manifestXml.Save($manifest)
function Invoke-Checked([string]$Executable, [string[]]$Arguments) {
    & $Executable @Arguments
    if ($LASTEXITCODE -ne 0) { throw "$Executable failed with exit code $LASTEXITCODE" }
}
$compiledResources = Join-Path $buildRoot 'resources.zip'
$unsignedApk = Join-Path $buildRoot 'unsigned.apk'
Invoke-Checked (Join-Path $sdkTools 'aapt2.exe') @('compile','--dir',$resourceRoot,'-o',$compiledResources)
Invoke-Checked (Join-Path $sdkTools 'aapt2.exe') @('link','-o',$unsignedApk,'--manifest',$manifest,'-I',$androidJar,'--java',$generatedRoot,$compiledResources)
$sourceFiles = @(Get-ChildItem -LiteralPath (Join-Path $repoRoot 'mobile\android\src') -Recurse -Filter '*.java' | ForEach-Object FullName) + @(Get-ChildItem -LiteralPath $generatedRoot -Recurse -Filter '*.java' | ForEach-Object FullName)
$compileBootClasspath = $androidJar + [IO.Path]::PathSeparator + (Join-Path $sdkTools 'core-lambda-stubs.jar')
Invoke-Checked (Join-Path $javaRoot 'bin\javac.exe') (@('-encoding','UTF-8','-source','8','-target','8','-Xlint:-options','-bootclasspath',$compileBootClasspath,'-d',$classesRoot) + $sourceFiles)
$classesJar = Join-Path $buildRoot 'classes.jar'
Invoke-Checked (Join-Path $javaRoot 'bin\jar.exe') @('cf',$classesJar,'-C',$classesRoot,'.')
Invoke-Checked (Join-Path $sdkTools 'd8.bat') @('--lib',$androidJar,'--min-api','26','--output',$dexRoot,$classesJar)
Invoke-Checked (Join-Path $javaRoot 'bin\jar.exe') @('uf',$unsignedApk,'-C',$dexRoot,'classes.dex')
$alignedApk = Join-Path $buildRoot 'aligned.apk'
Invoke-Checked (Join-Path $sdkTools 'zipalign.exe') @('-f','-p','4',$unsignedApk,$alignedApk)
if ($Configuration -eq 'Debug') {
    $keyStore = Join-Path $repoRoot 'mobile\build\debug.keystore'
    if (!(Test-Path -LiteralPath $keyStore)) {
        Invoke-Checked (Join-Path $javaRoot 'bin\keytool.exe') @('-genkeypair','-keystore',$keyStore,'-storepass','android','-keypass','android','-alias','androiddebugkey','-keyalg','RSA','-keysize','2048','-validity','10000','-dname','CN=Android Debug,O=Android,C=US')
    }
    $keyAlias = 'androiddebugkey'
    $storePassArgument = 'pass:android'
    $keyPassArgument = 'pass:android'
} else {
    $keyStore = $env:FRANCO_ANDROID_KEYSTORE
    $keyAlias = $env:FRANCO_ANDROID_KEY_ALIAS
    $storePassArgument = 'env:FRANCO_ANDROID_STORE_PASSWORD'
    $keyPassArgument = 'env:FRANCO_ANDROID_KEY_PASSWORD'
}
$artifactRoot = Join-Path $repoRoot 'artifacts\android'
New-Item -ItemType Directory -Force $artifactRoot | Out-Null
$artifact = Join-Path $artifactRoot ('comercial-franco-' + $Configuration.ToLowerInvariant() + '.apk')
Invoke-Checked (Join-Path $sdkTools 'apksigner.bat') @('sign','--ks',$keyStore,'--ks-key-alias',$keyAlias,'--ks-pass',$storePassArgument,'--key-pass',$keyPassArgument,'--out',$artifact,$alignedApk)
Invoke-Checked (Join-Path $sdkTools 'apksigner.bat') @('verify','--verbose',$artifact)
$hash = (Get-FileHash -LiteralPath $artifact -Algorithm SHA256).Hash.ToLowerInvariant()
[IO.File]::WriteAllText(($artifact + '.sha256'), ($hash + '  ' + [IO.Path]::GetFileName($artifact) + "`n"), [Text.UTF8Encoding]::new($false))
Write-Output "APK: $artifact"
Write-Output "SHA256: $hash"
