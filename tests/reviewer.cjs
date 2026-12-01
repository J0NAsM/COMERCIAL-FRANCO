'use strict';
// Independent regression checks from the security/data/financial review.
// Uses isolated in-memory databases and synthetic identities only.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createApplication } = require('../server/app.cjs');
const { applyExport } = require('../tools/migration.cjs');
const { today } = require('../server/validation.cjs');
const password = 'Synthetic-independent-review-password';

async function isolated(run) {
  const app = createApplication({
    dbPath: ':memory:',
    alternative: 'B',
    bootstrap: { username: 'review-owner', password }
  });
  await new Promise((resolve) => app.server.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + app.server.address().port;
  let revision = 0,
    sequence = 0,
    token;
  async function api(route, body, auth = token) {
    const response = await fetch(base + '/api/' + route, {
      method: body ? 'POST' : 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(auth ? { Authorization: 'Bearer ' + auth } : {}),
        'Idempotency-Key': 'independent-' + ++sequence,
        'If-Match': String(revision)
      },
      ...(body ? { body: JSON.stringify(body) } : {})
    });
    const data = await response.json();
    if (data.revision !== undefined) revision = data.revision;
    return { status: response.status, data };
  }
  async function cmd(type, payload, status = 200, auth = token) {
    const response = await api('commands', { type, payload }, auth);
    assert.equal(response.status, status, JSON.stringify(response.data));
    return response.data.result;
  }
  async function login(username) {
    const response = await api('login', { username, password }, null);
    assert.equal(response.status, 200);
    return response.data.token;
  }
  token = await login('review-owner');
  try {
    await run({ app, api, cmd, login, owner: token });
  } finally {
    await app.close();
  }
}

test('review: cashier cannot read another register, bank balances or purchasing ledger', () =>
  isolated(async ({ api, cmd, login }) => {
    await cmd('user.create', {
      username: 'review-cashier',
      name: 'Cashier review',
      role: 'cashier',
      password
    });
    await cmd('cash.open', { name: 'Confidential management register', opening: 1234567 });
    const bank = await cmd('treasury', {
      method: 'save',
      args: ['banks', { name: 'Synthetic bank', code: 'REV', status: 'active' }]
    });
    await cmd('treasury', {
      method: 'save',
      args: [
        'accounts',
        {
          bankId: bank.id,
          holder: 'Synthetic owner',
          number: 'REV-1',
          alias: 'Bank balance review',
          currency: 'PYG',
          type: 'Corriente',
          initial: 9876543,
          overdraft: 0,
          status: 'active'
        }
      ]
    });
    const cashier = await login('review-cashier');
    assert.equal((await api('reports', undefined, cashier)).status, 403);
    const visible = (await api('state', undefined, cashier)).data;
    assert.deepEqual(visible.business.cashes, []);
    assert.deepEqual(visible.business.cashMovements, []);
    assert.deepEqual(visible.business.purchases, []);
    assert.deepEqual(visible.treasury.transactions, []);
    assert.ok(
      visible.treasury.accounts.every(
        (account) => !Object.hasOwn(account, 'initial') && !Object.hasOwn(account, 'overdraft')
      )
    );
    assert.ok(!JSON.stringify(visible).includes('1234567'));
    assert.ok(!JSON.stringify(visible).includes('9876543'));
  }));

test('review: offboarding cannot strand an open register without an authorized count', () =>
  isolated(async ({ api, cmd, login }) => {
    const user = await cmd('user.create', {
      username: 'review-cashier',
      name: 'Cashier review',
      role: 'cashier',
      password
    });
    const cashier = await login('review-cashier');
    await cmd('cash.open', { name: 'Open offboarding review', opening: 123 }, 200, cashier);
    await cmd('user.disable', { userId: user.id, reason: 'Synthetic offboarding review' }, 400);
    assert.equal((await api('state', undefined, cashier)).status, 200);
  }));

test('review: annulment releases a purchase reservation and replacement keeps only one obligation', () =>
  isolated(async ({ api, cmd, login }) => {
    const tr = (method, args, status = 200, auth) =>
      cmd('treasury', { method, args }, status, auth);
    await cmd('user.create', {
      username: 'review-manager',
      name: 'Independent approval',
      role: 'manager',
      password
    });
    const manager = await login('review-manager');
    const supplier = await cmd('party.create', {
      kind: 'supplier',
      document: 'SYNTH-S',
      name: 'Synthetic supplier'
    });
    const product = await cmd('product.create', {
      sku: 'REVIEW-1',
      name: 'Synthetic product',
      price: 100
    });
    const purchase = await cmd('purchase.receive', {
      supplierId: supplier.id,
      reference: 'REVIEW-PURCHASE',
      items: [{ productId: product.id, quantity: 10, unitCost: 100 }]
    });
    const cash = await cmd('cash.open', { name: 'Review payment register', opening: 2000 });
    const bank = await tr('save', [
      'banks',
      { name: 'Synthetic bank', code: 'REV', status: 'active' }
    ]);
    const account = await tr('save', [
      'accounts',
      {
        bankId: bank.id,
        holder: 'Synthetic owner',
        number: 'REV-1',
        alias: 'Review bank',
        currency: 'PYG',
        type: 'Corriente',
        initial: 5000,
        overdraft: 0,
        status: 'active'
      }
    ]);
    const beneficiary = await tr('save', [
      'beneficiaries',
      { name: 'Synthetic supplier', document: 'SYNTH-S', type: 'Proveedor' }
    ]);
    const book = await tr('createBook', [
      { accountId: account.id, series: 'REV', start: '0001', end: '0010', status: 'active' }
    ]);
    const payload = {
      purchaseId: purchase.id,
      bookId: book.id,
      beneficiaryId: beneficiary.id,
      amount: 600,
      issueDate: today(),
      dueDate: today(),
      concept: 'Independent purchase review'
    };
    let check = await cmd('purchase.issueCheck', payload);
    await tr('transition', [check.id, 'void', 'Pending instrument cancelled']);
    let state = (await api('state')).data;
    assert.equal(state.business.purchases[0].reserved, 0);
    assert.equal(state.business.purchases[0].paid, 0);
    check = await cmd('purchase.issueCheck', payload);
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
    await tr('approve', [check.id, 'Independent review'], 200, manager);
    for (const status of ['issued', 'signed', 'delivered', 'presented'])
      await tr('transition', [check.id, status, 'Verified circulation']);
    await tr('transition', [check.id, 'stop_requested', 'Confirmed bank stop process']);
    await tr('replace', [check.id, { bookId: book.id }, 'No bank confirmation', false], 400);
    const originalId = check.id;
    check = await tr('replace', [
      check.id,
      { bookId: book.id },
      'Effective bank confirmation',
      true
    ]);
    state = (await api('state')).data;
    assert.equal(state.treasury.checks.find((c) => c.id === originalId).status, 'replaced');
    assert.equal(state.business.purchases[0].reserved, 600);
    assert.equal(state.business.purchases[0].paid, 400);
    await tr('approve', [check.id, 'Independent replacement review'], 200, manager);
    for (const status of ['issued', 'signed', 'delivered', 'presented', 'paid'])
      await tr('transition', [check.id, status, 'Verified replacement circulation']);
    await cmd(
      'purchase.pay',
      { purchaseId: purchase.id, cashId: cash.id, amount: 1, date: today() },
      400
    );
    state = (await api('state')).data;
    assert.equal(state.business.purchases[0].reserved, 0);
    assert.equal(state.business.purchases[0].paid, 1000);
    assert.equal(state.treasury.transactions.filter((t) => t.checkId === check.id).length, 1);
    assert.equal(state.treasury.transactions.filter((t) => t.checkId === originalId).length, 0);
    assert.equal((await api('reports')).data.supplierOutstanding, 0);
  }));

test('review: imported installment IDs are generated and migrated stock has an opening ledger', async () => {
  const app = createApplication({
    dbPath: ':memory:',
    bootstrap: { username: 'review-owner', password }
  });
  const data = {
    schema: 1,
    sourceId: 'SYNTH-REVIEW',
    parties: [
      { externalId: 'C1', kind: 'customer', name: 'Synthetic customer', document: 'SYNTH-C' }
    ],
    products: [{ externalId: 'P1', sku: 'P1', name: 'Synthetic product', price: 10, stock: 3 }],
    credits: [
      {
        externalId: 'CR1',
        customerExternalId: 'C1',
        reference: 'CR1',
        installments: [
          { id: 'duplicate', number: 99, dueDate: '2026-01-10', amount: 10, paid: 0 },
          { id: 'duplicate', number: 99, dueDate: '2026-02-10', amount: 10, paid: 0 }
        ]
      }
    ],
    controls: { parties: 1, products: 1, credits: 1, stockUnits: 3, creditOutstanding: 20 }
  };
  try {
    applyExport(app.db, data);
    const state = JSON.parse(app.db.prepare('SELECT business FROM snapshot').get().business);
    assert.equal(new Set(state.credits[0].installments.map((i) => i.id)).size, 2);
    assert.deepEqual(
      state.credits[0].installments.map((i) => i.number),
      [1, 2]
    );
    assert.equal(
      state.stockMovements.reduce((n, m) => n + m.quantity, 0),
      state.products[0].stock
    );
    assert.equal(applyExport(app.db, data).replayed, true);
  } finally {
    await app.close();
  }
});

test('review: a confirmed command is never retried when only the following refresh fails', async () => {
  const source = fs.readFileSync(path.resolve(__dirname, '../app/web/app.js'), 'utf8');
  const start = source.indexOf('async function sendPending()');
  const end = source.indexOf("document.addEventListener('click'", start);
  assert.ok(start >= 0 && end > start, 'Load the actual production operation boundary');
  let posted = 0;
  const messages = [];
  const context = {
    pending: {
      key: 'review-key',
      revision: 1,
      command: { type: 'cash.move', payload: { amount: 5 } }
    },
    request: async () => {
      posted++;
      return { revision: 2 };
    },
    load: async () => {
      throw Error('Synthetic refresh disconnect');
    },
    tell: (message) => messages.push(message),
    document: {
      createElement() {
        throw Error('A confirmed command must not offer a retry');
      }
    },
    $: () => ({
      append() {
        throw Error('Unexpected retry UI');
      }
    })
  };
  vm.createContext(context);
  vm.runInContext(source.slice(start, end), context);
  await vm.runInContext('sendPending()', context);
  await vm.runInContext('sendPending()', context);
  assert.equal(posted, 1);
  assert.equal(context.pending, null);
  assert.ok(messages[0].includes('registrada.'));
});

test('review: scoped manager cannot read hidden financial documents or exceed approval limits', () =>
  isolated(async ({ api, cmd, login }) => {
    const tr = (method, args, status = 200, auth) =>
      cmd('treasury', { method, args }, status, auth);
    const manager = await cmd('user.create', {
      username: 'review-scope-manager',
      name: 'Scoped manager',
      role: 'manager',
      password
    });
    const bank = await tr('save', [
      'banks',
      {
        name: 'Synthetic scope bank',
        code: 'RSB',
        status: 'active'
      }
    ]);
    const accounts = [];
    for (const number of ['visible', 'hidden']) {
      accounts.push(
        await tr('save', [
          'accounts',
          {
            bankId: bank.id,
            holder: 'Synthetic',
            number,
            alias: number,
            currency: 'PYG',
            type: 'Corriente',
            initial: 10000,
            overdraft: 0,
            status: 'active'
          }
        ])
      );
    }
    const beneficiary = await tr('save', [
      'beneficiaries',
      {
        name: 'Synthetic scope beneficiary',
        document: 'SYNTH-SCOPE'
      }
    ]);
    const invoice = await tr('save', [
      'invoices',
      {
        beneficiaryId: beneficiary.id,
        reference: 'PRIVATE-INVOICE',
        amount: 9876,
        currency: 'PYG'
      }
    ]);
    const order = await tr('save', [
      'orders',
      {
        beneficiaryId: beneficiary.id,
        reference: 'PRIVATE-ORDER',
        amount: 9876,
        currency: 'PYG',
        dueDate: today(),
        invoiceIds: [invoice.id]
      }
    ]);
    const books = [];
    for (const account of accounts) {
      books.push(
        await tr('createBook', [
          {
            accountId: account.id,
            series: 'S',
            start: '01',
            end: '05',
            status: 'active'
          }
        ])
      );
    }
    const issue = (bookId, amount, extra = {}) =>
      tr('issue', [
        {
          bookId,
          beneficiaryId: beneficiary.id,
          amount,
          issueDate: today(),
          dueDate: today(),
          concept: 'Independent account-scope review',
          ...extra
        }
      ]);
    await issue(books[1].id, 9876, { orderId: order.id });
    const within = (await issue(books[0].id, 100))[0];
    const excessive = (await issue(books[0].id, 101))[0];
    await cmd('user.configureTreasury', {
      userId: manager.id,
      accounts: [accounts[0].id],
      limit: { PYG: 100, USD: 0, EUR: 0, BRL: 0 },
      reason: 'Independent scope review'
    });
    const auth = await login('review-scope-manager');
    const visible = (await api('state', undefined, auth)).data;
    assert.equal(visible.treasury.checks.filter((item) => item.amount > 0).length, 2);
    assert.ok(visible.treasury.checks.every((item) => item.accountId === accounts[0].id));
    assert.ok(!visible.treasury.orders.some((item) => item.id === order.id));
    assert.ok(!visible.treasury.invoices.some((item) => item.id === invoice.id));
    await tr('approve', [excessive.id, 'Must exceed individual limit'], 400, auth);
    await tr('approve', [within.id, 'Within individual approval limit'], 200, auth);
    await cmd(
      'user.configureTreasury',
      {
        userId: manager.id,
        accounts: ['*'],
        limit: { PYG: 10000, USD: 0, EUR: 0, BRL: 0 },
        reason: 'Forbidden self elevation'
      },
      403,
      auth
    );
  }));
