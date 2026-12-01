'use strict';
// Optional controlled installation test, without customer data or persistent volumes.
const { execFileSync } = require('node:child_process');
const { randomBytes } = require('node:crypto');
const assert = require('node:assert/strict');
async function main() {
  const name = 'franco-app-test-' + randomBytes(5).toString('hex');
  const password = randomBytes(32).toString('hex');
  const run = (args) =>
    execFileSync('docker', args, {
      encoding: 'utf8',
      timeout: 60000,
      env: { ...process.env, FRANCO_ADMIN_PASSWORD: password }
    }).trim();
  run([
    'run',
    '-d',
    '--rm',
    '--name',
    name,
    '-p',
    '127.0.0.1::3000',
    '-e',
    'FRANCO_ADMIN_PASSWORD',
    '-e',
    'FRANCO_ADMIN_USER=test-owner',
    'comercial-franco:validation'
  ]);
  try {
    const address = run(['port', name, '3000/tcp']),
      port = address.split(':').pop(),
      base = 'http://127.0.0.1:' + port;
    let health;
    for (let i = 0; i < 20; i++) {
      try {
        health = await (await fetch(base + '/api/health')).json();
        break;
      } catch {
        await new Promise((r) => setTimeout(r, 250));
      }
    }
    assert.equal(health?.status, 'ok');
    const login = await fetch(base + '/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'test-owner', password })
    });
    assert.equal(login.status, 200);
    const { token } = await login.json();
    const state = await fetch(base + '/api/state', {
      headers: { Authorization: 'Bearer ' + token }
    });
    assert.equal(state.status, 200);
    const secret = await fetch(base + '/legacy/original/aBase.ini');
    assert.equal(secret.status, 404);
    assert.equal(run(['exec', name, 'id', '-u']), '1000');
    console.log(
      '5 container installation checks passed, 0 failed: health, authentication, central state, private-file isolation, non-root.'
    );
  } finally {
    run(['stop', name]);
  }
}
if (require.main === module)
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
