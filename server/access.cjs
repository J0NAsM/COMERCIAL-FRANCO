'use strict';
const { check, text } = require('./validation.cjs');
const defaultLimit = { PYG: 500000000, USD: 10000000, EUR: 10000000, BRL: 50000000 };
function listUsers(db) {
  return db
    .prepare(
      'SELECT u.id,u.username,u.name,u.role,u.disabled,p.accounts,p.limits FROM users u LEFT JOIN user_treasury p ON p.user_id=u.id ORDER BY u.rowid'
    )
    .all()
    .map((row) => ({
      ...row,
      accounts: row.accounts ? JSON.parse(row.accounts) : ['*'],
      limit: row.limits ? JSON.parse(row.limits) : { ...defaultLimit },
      limits: undefined
    }));
}
function configure(db, treasury, payload) {
  const target = listUsers(db).find((u) => u.id === payload.userId);
  check(target, 'Usuario inexistente.');
  text(payload.reason, 'Motivo');
  check(
    Array.isArray(payload.accounts) &&
      payload.accounts.length <= 1000 &&
      new Set(payload.accounts).size === payload.accounts.length,
    'Cuentas habilitadas inválidas.'
  );
  check(
    !payload.accounts.includes('*') || payload.accounts.length === 1,
    'Use todas las cuentas o una selección explícita.'
  );
  for (const account of payload.accounts)
    check(
      account === '*' || treasury.accounts.some((a) => a.id === account),
      'Cuenta habilitada inexistente.'
    );
  check(
    payload.limit &&
      Object.keys(defaultLimit).every(
        (currency) => Number.isSafeInteger(payload.limit[currency]) && payload.limit[currency] >= 0
      ),
    'Límites por moneda inválidos.'
  );
  const limit = Object.fromEntries(Object.keys(defaultLimit).map((c) => [c, payload.limit[c]]));
  const before = { accounts: target.accounts, limit: target.limit };
  db.prepare(
    'INSERT INTO user_treasury(user_id,accounts,limits) VALUES (?,?,?) ON CONFLICT(user_id) DO UPDATE SET accounts=excluded.accounts,limits=excluded.limits'
  ).run(target.id, JSON.stringify(payload.accounts), JSON.stringify(limit));
  const stored = treasury.users.find((u) => u.id === target.id);
  if (stored) Object.assign(stored, { accounts: [...payload.accounts], limit });
  return {
    id: target.id,
    before,
    after: { accounts: [...payload.accounts], limit },
    reason: payload.reason
  };
}
function filterTreasury(treasury, profile) {
  if (profile.accounts.includes('*')) return;
  const authorized = new Set(profile.accounts);
  for (const table of [
    'accounts',
    'books',
    'checks',
    'received',
    'transactions',
    'statements',
    'closedPeriods'
  ])
    treasury[table] = treasury[table].filter((row) =>
      authorized.has(table === 'accounts' ? row.id : row.accountId)
    );
  const checks = new Set(treasury.checks.map((c) => c.id)),
    received = new Set(treasury.received.map((c) => c.id));
  const transactions = new Set(treasury.transactions.map((t) => t.id));
  treasury.reconciliations = treasury.reconciliations.filter((r) =>
    transactions.has(r.transactionId)
  );
  treasury.history = treasury.history.filter((h) => checks.has(h.checkId));
  treasury.approvals = treasury.approvals.filter((a) => checks.has(a.checkId));
  treasury.allocations = treasury.allocations.filter((a) => checks.has(a.checkId));
  const orders = new Set([
    ...treasury.allocations.map((a) => a.orderId),
    ...treasury.checks.map((c) => c.orderId).filter(Boolean)
  ]);
  treasury.orders = treasury.orders.filter((o) => orders.has(o.id));
  const invoices = new Set(treasury.orders.flatMap((o) => o.invoiceIds || []));
  treasury.invoices = treasury.invoices.filter((i) => invoices.has(i.id));
  const banks = new Set(treasury.accounts.map((a) => a.bankId));
  treasury.banks = treasury.banks.filter((b) => banks.has(b.id));
  treasury.templates = treasury.templates.filter((t) => banks.has(t.bankId));
  treasury.notifications = [];
  treasury.attachments = treasury.attachments.filter(
    (a) => checks.has(a.entityId) || received.has(a.entityId)
  );
  treasury.audit = treasury.audit.filter(
    (a) => authorized.has(a.entityId) || checks.has(a.entityId)
  );
}
module.exports = { listUsers, configure, filterTreasury, defaultLimit };
