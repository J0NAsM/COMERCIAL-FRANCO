'use strict';
// Execute the reviewed financial services, never the DOM or demo initialization.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const { check, today: serverToday } = require('./validation.cjs');
const root = path.resolve(__dirname, '..');
const domainPath = path.join(root, 'app/demo/domain.js');
function source() {
  if (fs.existsSync(domainPath)) return fs.readFileSync(domainPath, 'utf8');
  return fs
    .readFileSync(path.join(root, 'index.html'), 'utf8')
    .match(/<script id="application">([\s\S]*?)<\/script>/)[1]
    .split('const icons=')[0];
}
const code = source();
const roles = {
  admin: 'Administrador',
  cashier: 'Operador',
  manager: 'Supervisor',
  auditor: 'Auditor'
};
const permissions = {
  admin: [
    'save',
    'createBook',
    'bookStatus',
    'issue',
    'issueBatch',
    'transition',
    'approve',
    'replace',
    'movement',
    'receive',
    'receivedTransition',
    'statement',
    'importStatement',
    'regularizeStatement',
    'realize',
    'reconcile',
    'reverseReconciliation',
    'closePeriod',
    'configure',
    'template',
    'attachment',
    'addRate',
    'convert'
  ],
  manager: ['approve', 'transition'],
  cashier: ['issue', 'issueBatch', 'transition'],
  auditor: []
};
function context(saved, users, user) {
  let disk;
  const ctx = {
    console,
    structuredClone,
    Intl,
    Date,
    Math,
    Number,
    String,
    Boolean,
    Array,
    Object,
    Map,
    Set,
    JSON,
    BigInt,
    RegExp,
    Error,
    Uint8Array,
    serverToday,
    crypto: crypto.webcrypto,
    window: { FinancialClock: { today: serverToday } },
    document: { addEventListener() {} },
    setTimeout,
    clearTimeout,
    URL,
    Blob,
    TextEncoder,
    localStorage: {
      getItem: () => disk || null,
      setItem: (k, v) => {
        disk = v;
      }
    }
  };
  vm.createContext(ctx);
  vm.runInContext(code, ctx, { timeout: 2000 });
  ctx.persisted = saved;
  ctx.realUsers = users.map((u) => ({
    id: u.id,
    name: u.name,
    role: roles[u.role],
    accounts: u.accounts || ['*'],
    limit: u.limit || { PYG: 500000000, USD: 10000000, EUR: 10000000, BRL: 50000000 }
  }));
  ctx.actor = user?.id;
  vm.runInContext(
    'state=persisted||emptyState(); state.users=realUsers; sessionUser=actor||realUsers[0].id; testMode=true; Repository.save(state);',
    ctx
  );
  return ctx;
}
function initial(users) {
  const ctx = context(null, users, users[0]);
  return structuredClone(vm.runInContext('state', ctx));
}
function execute(saved, users, user, payload) {
  check(
    permissions[user.role]?.includes(payload.method),
    'Operación de tesorería no autorizada.',
    403
  );
  check(Array.isArray(payload.args) && payload.args.length <= 10, 'Argumentos inválidos.');
  const ctx = context(saved, users, user);
  ctx.method = payload.method;
  ctx.args = payload.args;
  const result = vm.runInContext('Services[method](...args)', ctx, { timeout: 2000 });
  return { result: structuredClone(result), state: structuredClone(vm.runInContext('state', ctx)) };
}
module.exports = { initial, execute, roles, permissions };
