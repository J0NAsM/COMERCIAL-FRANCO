const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'),
  os = require('node:os'),
  path = require('node:path');
const { createApplication } = require('../server/app.cjs');
const { createBackup } = require('../tools/backup.cjs');
test('online backup includes committed WAL and restores identities, mode and revision', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'franco-recovery-'));
  const source = path.join(dir, 'live.sqlite'),
    target = path.join(dir, 'backup.sqlite');
  const app = createApplication({
    dbPath: source,
    alternative: 'B',
    bootstrap: { username: 'test-backup', password: 'synthetic-backup-password' }
  });
  try {
    app.db.prepare('UPDATE snapshot SET revision=7').run();
    const result = await createBackup(source, target);
    assert.match(result.sha256, /^[a-f0-9]{64}$/);
    assert.ok(fs.existsSync(target + '.sha256'));
    await assert.rejects(createBackup(source, target), /destino/);
    const recovered = createApplication({ dbPath: target, alternative: 'B' });
    try {
      assert.equal(recovered.db.prepare('SELECT revision FROM snapshot').get().revision, 7);
      assert.equal(
        recovered.db.prepare('SELECT username FROM users').get().username,
        'test-backup'
      );
    } finally {
      await recovered.close();
    }
    assert.throws(
      () => createApplication({ dbPath: target, alternative: 'A' }),
      /otra alternativa/
    );
  } finally {
    await app.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
