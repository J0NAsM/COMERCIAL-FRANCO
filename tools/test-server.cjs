'use strict';
// Disposable browser/Android verification instance. Never reads .env or customer data.
const fs = require('node:fs'),
  os = require('node:os'),
  path = require('node:path');
const { createApplication } = require('../server/app.cjs');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'franco-browser-'));
const app = createApplication({
  dbPath: path.join(dir, 'test.sqlite'),
  alternative: process.argv[3] || 'B',
  bootstrap: {
    username: 'test-admin',
    password: 'synthetic-test-password-only',
    name: 'Pruebas aisladas'
  }
});
const port = Number(process.argv[2] || 3080);
app.server.listen(port, '127.0.0.1', () =>
  console.log(
    'ISOLATED TEST SERVER http://127.0.0.1:' +
      port +
      ' temporary SQLite; synthetic login test-admin'
  )
);
for (const signal of ['SIGINT', 'SIGTERM'])
  process.on(signal, () =>
    app.close().then(() => {
      fs.rmSync(dir, { recursive: true, force: true });
      process.exit(0);
    })
  );
