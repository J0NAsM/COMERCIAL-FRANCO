/* Explicit opt-in smoke against a test emulator. Does not wipe application data. */
const { spawnSync } = require('node:child_process');
const { join, resolve } = require('node:path');
const assert = require('node:assert/strict');
(async () => {
  const serial = process.argv[2];
  assert.ok(
    /^emulator-\d+$/.test(serial || ''),
    'Pass an isolated emulator serial. Physical devices are intentionally excluded.'
  );
  const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT;
  assert.ok(sdk, 'Set ANDROID_HOME or ANDROID_SDK_ROOT');
  const adb = join(sdk, 'platform-tools', process.platform === 'win32' ? 'adb.exe' : 'adb');
  function run(args, timeout = 20000) {
    const result = spawnSync(adb, ['-s', serial, ...args], { encoding: 'utf8', timeout });
    assert.equal(result.status, 0, (result.error?.message || '') + result.stdout + result.stderr);
    return result.stdout;
  }
  assert.equal(run(['get-state']).trim(), 'device');
  assert.equal(
    run(['shell', 'getprop', 'sys.boot_completed']).trim(),
    '1',
    'Wait for the isolated AVD to finish booting.'
  );
  assert.match(
    run(['install', '-r', resolve('artifacts/android/comercial-franco-debug.apk')], 60000),
    /Success/
  );
  const launch = run(['shell', 'am', 'start', '-n', 'py.comercialfranco.admin/.MainActivity']);
  assert.match(launch, /Starting: Intent/);
  assert.doesNotMatch(launch, /Error|Exception/);
  const resumedPattern = /(?:mResumedActivity|topResumedActivity)[^\r\n]*py.comercialfranco.admin/;
  const deadline = Date.now() + 60000;
  let activityState;
  do {
    activityState = run(['shell', 'dumpsys', 'activity', 'activities']);
    if (resumedPattern.test(activityState)) break;
    await new Promise((resolve) => setTimeout(resolve, 500));
  } while (Date.now() < deadline);
  assert.match(activityState, resumedPattern, 'The APK must actually become the resumed activity.');
  console.log(
    '5 Android device smoke checks passed, 0 failed: ready, booted, installed, launched, resumed.'
  );
  console.log(
    'Device connection/login and shared business workflows require separate verification.'
  );
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
