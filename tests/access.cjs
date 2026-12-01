const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createApplication } = require('../server/app.cjs');
const { today } = require('../server/validation.cjs');
test('treasury account scopes and individual monetary limits are enforced centrally', async () => {
  const app = createApplication({
    dbPath: ':memory:',
    alternative: 'B',
    bootstrap: { username: 'scope-admin', password: 'synthetic-account-password' }
  });
  await new Promise((r) => app.server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + app.server.address().port;
  let token,
    revision = 0,
    key = 0;
  async function api(route, body, auth = token) {
    const response = await fetch(base + '/api/' + route, {
      method: body ? 'POST' : 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + auth,
        'If-Match': String(revision),
        'Idempotency-Key': 'scope-' + ++key
      },
      body: body ? JSON.stringify(body) : undefined
    });
    const data = await response.json();
    if (data.revision !== undefined) revision = data.revision;
    return { status: response.status, data };
  }
  async function command(type, payload, expected = 200, auth) {
    const result = await api('commands', { type, payload }, auth);
    assert.equal(result.status, expected, JSON.stringify(result.data));
    return result.data.result;
  }
  const treasury = (method, args) => command('treasury', { method, args });
  try {
    token = (
      await api('login', { username: 'scope-admin', password: 'synthetic-account-password' })
    ).data.token;
    const cashier = await command('user.create', {
      username: 'scoped-cashier',
      password: 'synthetic-account-password',
      name: 'Scoped',
      role: 'cashier'
    });
    const cashierToken = (
      await api('login', { username: 'scoped-cashier', password: 'synthetic-account-password' })
    ).data.token;
    const bank = await treasury('save', [
      'banks',
      { name: 'Test', code: 'SCOP', status: 'active' }
    ]);
    const accounts = [];
    for (const number of ['one', 'two'])
      accounts.push(
        await treasury('save', [
          'accounts',
          {
            bankId: bank.id,
            holder: 'Test',
            number,
            alias: number,
            currency: 'PYG',
            type: 'Corriente',
            initial: 1000,
            overdraft: 0,
            status: 'active'
          }
        ])
      );
    const books = [];
    for (const account of accounts)
      books.push(
        await treasury('createBook', [
          { accountId: account.id, series: 'A', start: '01', end: '05', status: 'active' }
        ])
      );
    const beneficiary = await treasury('save', [
      'beneficiaries',
      { name: 'Test', document: 'TEST-SCOPE', type: 'Proveedor' }
    ]);
    const settings = {
      userId: cashier.id,
      accounts: [accounts[0].id],
      limit: { PYG: 100, USD: 0, EUR: 0, BRL: 0 },
      reason: 'Authorized scope'
    };
    await command('user.configureTreasury', settings);
    const state = (await api('state', undefined, cashierToken)).data;
    assert.deepEqual(
      state.treasury.accounts.map((a) => a.id),
      [accounts[0].id]
    );
    const issue = (book, amount) => ({
      method: 'issue',
      args: [
        {
          bookId: book.id,
          beneficiaryId: beneficiary.id,
          amount,
          issueDate: today(),
          dueDate: today(),
          concept: 'Scope test'
        }
      ]
    });
    assert.notEqual(
      (await api('commands', { type: 'treasury', payload: issue(books[1], 50) }, cashierToken))
        .status,
      200
    );
    assert.notEqual(
      (await api('commands', { type: 'treasury', payload: issue(books[0], 101) }, cashierToken))
        .status,
      200
    );
    await command('treasury', issue(books[0], 100), 200, cashierToken);
    await command('user.configureTreasury', { ...settings, accounts: ['*'] }, 403, cashierToken);
    await command('user.configureTreasury', { ...settings, accounts: ['missing'] }, 400);
  } finally {
    await app.close();
  }
});
