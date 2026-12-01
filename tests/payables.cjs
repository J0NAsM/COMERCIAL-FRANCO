const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createApplication } = require('../server/app.cjs');
const { today } = require('../server/validation.cjs');
test('purchase check reserves debt, settles once, and prevents duplicate cash payment', async () => {
  const app = createApplication({
    dbPath: ':memory:',
    alternative: 'B',
    bootstrap: { username: 'test-owner', password: 'synthetic-payables-password' }
  });
  await new Promise((r) => app.server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + app.server.address().port;
  let token,
    revision = 0,
    key = 0;
  async function api(url, body, auth = token) {
    const r = await fetch(base + '/api/' + url, {
      method: body ? 'POST' : 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(auth ? { Authorization: 'Bearer ' + auth } : {}),
        'Idempotency-Key': 'payables-' + ++key,
        'If-Match': String(revision)
      },
      body: body ? JSON.stringify(body) : undefined
    });
    const data = await r.json();
    if (data.revision !== undefined) revision = data.revision;
    return { status: r.status, data };
  }
  async function cmd(type, payload, expected = 200, auth) {
    const r = await api('commands', { type, payload }, auth);
    assert.equal(r.status, expected, JSON.stringify(r.data));
    return r.data.result;
  }
  const tr = (method, args) => cmd('treasury', { method, args });
  try {
    token = (
      await api('login', { username: 'test-owner', password: 'synthetic-payables-password' })
    ).data.token;
    await cmd('user.create', {
      username: 'test-manager',
      password: 'synthetic-payables-password',
      name: 'Manager',
      role: 'manager'
    });
    const manager = (
      await api('login', { username: 'test-manager', password: 'synthetic-payables-password' })
    ).data.token;
    const supplier = await cmd('party.create', {
        kind: 'supplier',
        document: 'TEST-S',
        name: 'Supplier'
      }),
      product = await cmd('product.create', { sku: 'TEST', name: 'Test', price: 100 });
    const purchase = await cmd('purchase.receive', {
        supplierId: supplier.id,
        reference: 'BUY-1',
        items: [{ productId: product.id, quantity: 10, unitCost: 100 }]
      }),
      cash = await cmd('cash.open', { name: 'Test', opening: 2000 });
    const bank = await tr('save', ['banks', { name: 'Test', code: 'TST', status: 'active' }]);
    const account = await tr('save', [
      'accounts',
      {
        bankId: bank.id,
        holder: 'Test',
        number: '1',
        alias: 'Test',
        currency: 'PYG',
        type: 'Corriente',
        initial: 5000,
        overdraft: 0,
        status: 'active'
      }
    ]);
    const beneficiary = await tr('save', [
      'beneficiaries',
      { name: 'Supplier', document: 'TEST-S', type: 'Proveedor' }
    ]);
    const book = await tr('createBook', [
      { accountId: account.id, series: 'A', start: '0001', end: '0010', status: 'active' }
    ]);
    const check = await cmd('purchase.issueCheck', {
      purchaseId: purchase.id,
      bookId: book.id,
      beneficiaryId: beneficiary.id,
      amount: 600,
      issueDate: today(),
      dueDate: today(),
      concept: 'Purchase payment'
    });
    await cmd(
      'purchase.pay',
      { purchaseId: purchase.id, cashId: cash.id, amount: 500, date: today() },
      400
    );
    await cmd('purchase.pay', {
      purchaseId: purchase.id,
      cashId: cash.id,
      amount: 400,
      date: today()
    });
    await cmd(
      'treasury',
      { method: 'approve', args: [check.id, 'Independent approval'] },
      200,
      manager
    );
    for (const status of ['issued', 'signed', 'delivered', 'presented', 'paid'])
      await tr('transition', [check.id, status, 'Verified payment']);
    const report = await api('reports');
    assert.equal(report.data.supplierOutstanding, 0);
    await cmd(
      'purchase.pay',
      { purchaseId: purchase.id, cashId: cash.id, amount: 1, date: today() },
      400
    );
    const s = (await api('state')).data;
    assert.equal(s.business.purchases[0].paid, 1000);
    assert.equal(s.business.purchases[0].reserved, 0);
    assert.equal(s.treasury.transactions.filter((t) => t.checkId === check.id).length, 1);
  } finally {
    await app.close();
  }
});
