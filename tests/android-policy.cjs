/* Real Java policy tests. No Android device is needed for URI validation. */
const { spawnSync } = require('node:child_process');
const { mkdtempSync, writeFileSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join, resolve } = require('node:path');
const assert = require('node:assert/strict');
const output = mkdtempSync(join(tmpdir(), 'franco-android-policy-'));
const javaHome = process.env.JAVA_HOME;
function run(binary, args) {
  const result = spawnSync(javaHome ? join(javaHome, 'bin', binary) : binary, args, {
    encoding: 'utf8'
  });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  return result.stdout;
}
try {
  writeFileSync(
    join(output, 'PolicyTest.java'),
    `
import py.comercialfranco.admin.ServerPolicy;
public class PolicyTest {
  static int count = 0;
  static void ok(boolean value) { if(!value) throw new AssertionError("case " + count); count++; }
  static void reject(String value, boolean debug) {
    try {ServerPolicy.normalize(value, debug); throw new AssertionError("accepted " + value);}
    catch(IllegalArgumentException expected) {count++;}
  }
  public static void main(String[] args) {
    ok(ServerPolicy.normalize("https://ERP.example:443/", false).equals("https://erp.example/"));
    ok(ServerPolicy.normalize("https://erp.example:8443", false).equals("https://erp.example:8443/"));
    ok(ServerPolicy.normalize("http://10.0.2.2:3080", true).equals("http://10.0.2.2:3080/"));
    ok(ServerPolicy.normalize("http://localhost:3080/", true).equals("http://localhost:3080/"));
    reject("http://erp.example", false); reject("http://erp.example", true);
    reject("http://10.0.2.2:3080", false); reject("file:///etc/passwd", true);
    reject("javascript:alert(1)", true); reject("https://u:p@erp.example", false);
    reject("https://erp.example/path", false); reject("https://erp.example/?token=secret", false);
    reject("https://erp.example/#token", false); reject("https://erp.example:99999", false);
    reject("https://erp.example:-1", false); reject("https://", false);
    reject("https://erp.example/../", false); reject("https://erp.example/\\\\evil", false);
    ok(ServerPolicy.sameOrigin("https://erp.example/", "https://erp.example/api/state"));
    ok(!ServerPolicy.sameOrigin("https://erp.example/", "https://erp.example.evil/"));
    ok(!ServerPolicy.sameOrigin("https://erp.example/", "http://erp.example/"));
    ok(!ServerPolicy.sameOrigin("https://erp.example/", "https://erp.example:8443/"));
    ok(!ServerPolicy.sameOrigin("https://erp.example/", "https://evil@erp.example/"));
    ok(!ServerPolicy.sameOrigin("https://erp.example/", "intent://erp.example/"));
    System.out.println(count + " Android URL policy checks passed, 0 failed");
  }
}`
  );
  run('javac', [
    '-encoding',
    'UTF-8',
    '-d',
    output,
    resolve('mobile/android/src/py/comercialfranco/admin/ServerPolicy.java'),
    join(output, 'PolicyTest.java')
  ]);
  process.stdout.write(run('java', ['-cp', output, 'PolicyTest']));
} finally {
  rmSync(output, { recursive: true, force: true });
}
