'use strict';
const path = require('node:path');
const { createApplication } = require('./app.cjs');
const env = process.env;
const app = createApplication({
  dbPath: path.resolve(env.FRANCO_DB || 'var/franco.sqlite'),
  alternative: env.FRANCO_ALTERNATIVE || 'B',
  secureCookie: env.FRANCO_SECURE_COOKIE === 'true',
  bootstrap: {
    username: env.FRANCO_ADMIN_USER,
    password: env.FRANCO_ADMIN_PASSWORD,
    name: env.FRANCO_ADMIN_NAME || 'Administrador'
  }
});
const port = Number(env.FRANCO_PORT || 3000),
  host = env.FRANCO_HOST || '127.0.0.1';
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('FRANCO_PORT inválido.');
app.server.listen(port, host, () =>
  console.log(
    'COMERCIAL-FRANCO ' + (env.FRANCO_ALTERNATIVE || 'B') + ' en http://' + host + ':' + port
  )
);
for (const signal of ['SIGTERM', 'SIGINT'])
  process.on(signal, () => app.close().then(() => process.exit(0)));
