/* Inspect the actual packaged manifest and network policy, then verify its signature. */
const { spawnSync } = require('node:child_process');
const { existsSync, readFileSync } = require('node:fs');
const { join, resolve } = require('node:path');
const { createHash } = require('node:crypto');
const assert = require('node:assert/strict');
const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT;
assert.ok(sdk, 'ANDROID_HOME or ANDROID_SDK_ROOT is required');
const kit = join(sdk, 'build-tools', '35.0.0');
const apk = resolve('artifacts/android/comercial-franco-debug.apk');
assert.ok(existsSync(apk), 'Build the APK with tools/android/build.ps1 first');
function run(binary, args) {
  const result = spawnSync(binary, args, { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  return result.stdout;
}
const badging = run(join(kit, 'aapt.exe'), ['dump', 'badging', apk]);
assert.match(badging, /package: name='py\.comercialfranco\.admin'/);
assert.match(badging, /sdkVersion:'26'/);
assert.match(badging, /targetSdkVersion:'35'/);
assert.match(badging, /application-debuggable/);
assert.equal((badging.match(/uses-permission:/g) || []).length, 1);
assert.match(badging, /android.permission.INTERNET/);
assert.match(badging, /launchable-activity: name='py\.comercialfranco\.admin\.MainActivity'/);
const manifest = run(join(kit, 'aapt.exe'), ['dump', 'xmltree', apk, 'AndroidManifest.xml']);
assert.match(manifest, /allowBackup[^\n]*0x0/);
assert.match(manifest, /usesCleartextTraffic[^\n]*0x0/);
const network = run(join(kit, 'aapt.exe'), [
  'dump',
  'xmltree',
  apk,
  'res/xml/network_security_config.xml'
]);
assert.equal((network.match(/E: domain \(/g) || []).length, 3);
for (const host of ['10.0.2.2', '127.0.0.1', 'localhost'])
  assert.ok(network.includes('"' + host + '"'));
assert.match(network, /E: base-config[^]*?cleartextTrafficPermitted[^\n]*0x0/);
const signerJar = join(kit, 'lib', 'apksigner.jar');
const java = process.env.JAVA_HOME ? join(process.env.JAVA_HOME, 'bin', 'java.exe') : 'java';
const signature = run(java, ['-jar', signerJar, 'verify', '--verbose', apk]);
assert.match(signature, /v2\): true/);
assert.match(signature, /v3\): true/);
const hash = createHash('sha256').update(readFileSync(apk)).digest('hex');
assert.equal(readFileSync(apk + '.sha256', 'utf8').trim(), hash + '  comercial-franco-debug.apk');
console.log('17 packaged Android manifest/network/signature checks passed, 0 failed');
console.log('SHA256 ' + hash);
