'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');

test('an offline application can close cleanly without opening a listening socket', async () => {
  const { createApplication } = require('../server/app.cjs');
  const app = createApplication({
    dbPath: ':memory:',
    alternative: 'B',
    bootstrap: { username: 'offline', password: 'Synthetic-offline-password!' }
  });
  await assert.doesNotReject(() => app.close());
});

test('server treasury calendar uses Asuncion at a UTC month boundary', (t) => {
  const previousTimezone = process.env.TZ;
  process.env.TZ = 'UTC';
  t.after(() => {
    if (previousTimezone === undefined) delete process.env.TZ;
    else process.env.TZ = previousTimezone;
  });
  t.mock.timers.enable({ apis: ['Date'], now: Date.UTC(2026, 11, 1, 1) });
  const { initial, execute } = require('../server/treasury.cjs');
  const user = { id: 'real_admin', username: 'clock', name: 'Clock test', role: 'admin' };
  let state = initial([user]);
  const run = (method, args) => {
    const result = execute(state, [user], user, { method, args });
    state = result.state;
    return result.result;
  };
  const bank = run('save', ['banks', { name: 'Clock bank', code: 'CLK', status: 'active' }]);
  const account = run('save', [
    'accounts',
    {
      bankId: bank.id,
      holder: 'Clock',
      number: 'CLK',
      alias: 'Clock',
      currency: 'PYG',
      type: 'Corriente',
      initial: 1,
      overdraft: 0,
      status: 'active'
    }
  ]);
  // November is the current local month, December remains in the future at this instant.
  assert.throws(() => run('closePeriod', [account.id, '2026-12', 'Future month']), /futuro/);
  assert.doesNotThrow(() => run('closePeriod', [account.id, '2026-11', 'Current local month']));
});

test('central API: auth, permissions, atomic finance, persistence and both alternatives', async (t) => {
  let createApplication;
  try {
    ({ createApplication } = require('../server/app.cjs'));
  } catch {}
  assert.equal(typeof createApplication, 'function', 'central application must exist');
  const dir = mkdtempSync(path.join(tmpdir(), 'franco-api-'));
  let app;
  let base;
  let revision = 0;
  const password = 'Synthetic-test-password-987!';
  let token;
  async function start(alternative = 'B') {
    app = createApplication({
      dbPath: path.join(dir, alternative + '.sqlite'),
      alternative,
      bootstrap: { username: 'owner', password, name: 'Owner test' }
    });
    await new Promise((resolve) => app.server.listen(0, '127.0.0.1', resolve));
    base = 'http://127.0.0.1:' + app.server.address().port;
  }
  async function call(
    url,
    { body, auth = token, key, rev = revision, method = body ? 'POST' : 'GET' } = {}
  ) {
    const response = await fetch(base + url, {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(auth ? { Authorization: 'Bearer ' + auth } : {}),
        ...(key ? { 'Idempotency-Key': key, 'If-Match': String(rev) } : {})
      },
      ...(body ? { body: JSON.stringify(body) } : {})
    });
    const data = await response.json();
    return { status: response.status, data, headers: response.headers };
  }
  async function login(username = 'owner') {
    const r = await call('/api/login', { body: { username, password }, auth: null });
    assert.equal(r.status, 200, JSON.stringify(r.data));
    return r.data.token;
  }
  let sequence = 0;
  async function command(type, payload, options = {}) {
    const r = await call('/api/commands', {
      body: { type, payload },
      key: 'test-' + ++sequence,
      ...options
    });
    if (r.status === 200) revision = r.data.revision;
    return r;
  }
  async function ok(type, payload, options) {
    const r = await command(type, payload, options);
    assert.equal(r.status, 200, JSON.stringify(r.data));
    return r.data.result;
  }
  try {
    await start();
    await t.test('requires real authentication and rejects weak bootstrap', async () => {
      assert.equal((await call('/api/state', { auth: null })).status, 401);
      assert.equal(
        (await call('/api/login', { body: { username: 'owner', password: 'wrong' }, auth: null }))
          .status,
        401
      );
      token = await login();
      assert.ok(token.length >= 40);
      assert.equal((await call('/api/state')).data.treasury.demo, false);
    });
    let cashier, auditor, manager;
    await t.test('creates users with server-side roles and redacts hashes', async () => {
      for (const role of ['cashier', 'auditor', 'manager'])
        await ok('user.create', { username: role, password, name: role, role });
      cashier = await login('cashier');
      auditor = await login('auditor');
      manager = await login('manager');
      const state = await call('/api/state');
      assert.ok(!JSON.stringify(state.data).includes('passwordHash'));
      assert.equal(
        (
          await command(
            'product.create',
            { sku: 'NO', name: 'Denied', price: 5 },
            { auth: auditor }
          )
        ).status,
        403
      );
      assert.equal(
        (
          await command(
            'user.create',
            { username: 'evil', password, name: 'evil', role: 'admin' },
            { auth: cashier }
          )
        ).status,
        403
      );
      assert.equal((await call('/api/reports', { auth: cashier })).status, 403);
    });
    let customer, supplier, product, cash;
    await t.test('receives stock atomically and rejects invalid relations', async () => {
      customer = await ok('party.create', {
        kind: 'customer',
        name: 'Customer',
        document: 'TEST-C'
      });
      supplier = await ok('party.create', {
        kind: 'supplier',
        name: 'Supplier',
        document: 'TEST-S'
      });
      product = await ok('product.create', { sku: 'PROD-1', name: 'Product', price: 101 });
      assert.equal(
        (
          await command('purchase.receive', {
            supplierId: 'missing',
            items: [{ productId: product.id, quantity: 5, unitCost: 30 }],
            reference: 'BAD'
          })
        ).status,
        400
      );
      await ok('purchase.receive', {
        supplierId: supplier.id,
        items: [{ productId: product.id, quantity: 10, unitCost: 30 }],
        reference: 'INV-1'
      });
      cash = await ok('cash.open', { name: 'Register one', opening: 100 }, { auth: cashier });
    });
    await t.test(
      'sale commits stock and cash once with idempotent retry before stale revision check',
      async () => {
        const body = {
          type: 'sale.create',
          payload: {
            customerId: customer.id,
            cashId: cash.id,
            items: [{ productId: product.id, quantity: 2 }],
            payment: 'cash'
          }
        };
        const rev = revision;
        const first = await call('/api/commands', { body, key: 'sale-once', rev, auth: cashier });
        assert.equal(first.status, 200, JSON.stringify(first.data));
        revision = first.data.revision;
        const retry = await call('/api/commands', { body, key: 'sale-once', rev, auth: cashier });
        assert.equal(retry.status, 200);
        assert.deepEqual(retry.data, first.data);
        const conflict = await call('/api/commands', {
          body: { ...body, payload: { ...body.payload, payment: 'credit' } },
          key: 'sale-once',
          rev,
          auth: cashier
        });
        assert.equal(conflict.status, 409);
        const state = (await call('/api/state')).data;
        assert.equal(state.business.products[0].stock, 8);
        assert.equal(state.business.cashes[0].balance, 302);
      }
    );
    await t.test('concurrent stale writers cannot oversell', async () => {
      const results = await Promise.all(
        [1, 2].map((n) =>
          command(
            'sale.create',
            {
              customerId: customer.id,
              cashId: cash.id,
              items: [{ productId: product.id, quantity: 1 }],
              payment: 'cash'
            },
            { rev: revision, auth: cashier, key: 'concurrent-' + n }
          )
        )
      );
      assert.deepEqual(results.map((x) => x.status).sort(), [200, 409]);
      revision = (await call('/api/state')).data.revision;
      assert.equal(
        (
          await command(
            'sale.create',
            {
              customerId: customer.id,
              cashId: cash.id,
              items: [{ productId: product.id, quantity: 100 }],
              payment: 'cash'
            },
            { auth: cashier }
          )
        ).status,
        400
      );
      assert.equal((await call('/api/state')).data.business.products[0].stock, 7);
    });
    let credit;
    await t.test(
      'credit installments sum exactly and collection cannot overpay or double debit',
      async () => {
        const sale = await ok(
          'sale.create',
          {
            customerId: customer.id,
            items: [{ productId: product.id, quantity: 1 }],
            payment: 'credit',
            dueDates: ['2026-01-01', '2026-02-01', '2026-03-01']
          },
          { auth: cashier }
        );
        const state = (await call('/api/state')).data;
        credit = state.business.credits.find((x) => x.saleId === sale.id);
        assert.equal(
          credit.installments.reduce((a, i) => a + i.amount, 0),
          101
        );
        assert.equal(
          (
            await command(
              'credit.collect',
              {
                creditId: credit.id,
                installmentId: credit.installments[0].id,
                cashId: cash.id,
                amount: 100,
                date: require('../server/validation.cjs').today()
              },
              { auth: cashier }
            )
          ).status,
          400
        );
        await ok(
          'credit.collect',
          {
            creditId: credit.id,
            installmentId: credit.installments[0].id,
            cashId: cash.id,
            amount: credit.installments[0].amount,
            date: require('../server/validation.cjs').today()
          },
          { auth: cashier }
        );
        const reports = (await call('/api/reports', { auth: manager })).data;
        assert.ok(reports.overdue.length > 0);
      }
    );
    await t.test(
      'cash ownership, independent count and closure lock all posting paths',
      async () => {
        assert.equal(
          (
            await command('cash.move', {
              cashId: cash.id,
              direction: 'out',
              amount: 1,
              reason: 'Not my register',
              date: require('../server/validation.cjs').today()
            })
          ).status,
          403
        );
        const balance = (await call('/api/state')).data.business.cashes[0].balance;
        await ok(
          'cash.count',
          { cashId: cash.id, counted: balance, reason: 'Cash count' },
          { auth: cashier }
        );
        assert.equal(
          (
            await command(
              'cash.close',
              { cashId: cash.id, counted: balance, reason: 'Own close' },
              { auth: cashier }
            )
          ).status,
          403
        );
        await ok(
          'cash.close',
          { cashId: cash.id, counted: balance, reason: 'Independent verification' },
          { auth: manager }
        );
        assert.equal(
          (
            await command(
              'cash.move',
              {
                cashId: cash.id,
                direction: 'in',
                amount: 1,
                reason: 'Closed',
                date: require('../server/validation.cjs').today()
              },
              { auth: cashier }
            )
          ).status,
          400
        );
        const own = await ok(
          'cash.open',
          { name: 'Supervisor register', opening: 0 },
          { auth: manager }
        );
        await ok(
          'cash.count',
          { cashId: own.id, counted: 0, reason: 'Own count' },
          { auth: manager }
        );
        assert.equal(
          (
            await command(
              'cash.close',
              { cashId: own.id, counted: 0, reason: 'Own close' },
              { auth: manager }
            )
          ).status,
          403
        );
        await ok(
          'cash.move',
          {
            cashId: own.id,
            direction: 'in',
            amount: 1,
            reason: 'Invalidates count',
            date: require('../server/validation.cjs').today()
          },
          { auth: manager }
        );
        assert.equal(
          (await command('cash.close', { cashId: own.id, counted: 0, reason: 'Stale count' }))
            .status,
          400
        );
        const ownState = (await call('/api/state')).data.business.cashes.find(
          (c) => c.id === own.id
        );
        assert.equal(ownState.lastCount, null);
        assert.equal(ownState.counts.length, 1);
      }
    );
    await t.test(
      'inventory adjustment is role protected, traceable and preserves nonnegative stock',
      async () => {
        const payload = {
          productId: product.id,
          quantity: 2,
          reason: 'Physical inventory',
          date: require('../server/validation.cjs').today()
        };
        assert.equal((await command('stock.adjust', payload, { auth: cashier })).status, 403);
        await ok('stock.adjust', payload);
        const state = (await call('/api/state')).data.business;
        assert.equal(state.products[0].stock, 8);
        assert.equal(
          state.stockMovements.reduce((s, m) => s + m.quantity, 0),
          8
        );
        assert.equal((await command('stock.adjust', { ...payload, quantity: -9 })).status, 400);
      }
    );
    await t.test(
      'cashier reads only own registers and sales, catalog and explicit collection portfolio',
      async () => {
        const state = (await call('/api/state', { auth: cashier })).data;
        assert.equal(state.business.purchases.length, 0);
        assert.equal(state.business.stockMovements.length, 0);
        assert.ok(state.business.cashes.every((c) => c.ownerId === state.user.id));
        assert.ok(state.business.sales.every((s) => s.createdBy === state.user.id));
        assert.ok(
          state.business.cashMovements.every((m) =>
            state.business.cashes.some((c) => c.id === m.cashId)
          )
        );
        assert.ok(
          state.business.credits.length > 0,
          'collection permission includes portfolio read'
        );
        assert.equal(state.treasury.transactions.length, 0);
        assert.ok(state.treasury.accounts.every((a) => !('initial' in a)));
      }
    );
    await t.test(
      'treasury services preserve approval separation and single financial effect over HTTP',
      async () => {
        const bank = await ok('treasury', {
          method: 'save',
          args: ['banks', { name: 'Test bank', code: 'TST', status: 'active' }]
        });
        const account = await ok('treasury', {
          method: 'save',
          args: [
            'accounts',
            {
              bankId: bank.id,
              holder: 'Test',
              document: 'SYNTH',
              number: 'TEST-1',
              alias: 'Treasury',
              currency: 'PYG',
              type: 'Corriente',
              initial: 100000,
              overdraft: 0,
              status: 'active'
            }
          ]
        });
        const beneficiary = await ok('treasury', {
          method: 'save',
          args: ['beneficiaries', { name: 'Beneficiary', document: 'SYNTH-B', type: 'Proveedor' }]
        });
        const book = await ok('treasury', {
          method: 'createBook',
          args: [
            {
              accountId: account.id,
              series: 'T',
              start: '001',
              end: '003',
              status: 'active',
              responsible: 'QA'
            }
          ]
        });
        const issued = await ok('treasury', {
          method: 'issue',
          args: [
            {
              bookId: book.id,
              beneficiaryId: beneficiary.id,
              amount: 100,
              issueDate: require('../server/validation.cjs').today(),
              dueDate: require('../server/validation.cjs').today(),
              concept: 'HTTP review'
            }
          ]
        });
        assert.equal(
          (await command('treasury', { method: 'approve', args: [issued[0].id, 'Own approval'] }))
            .status,
          400
        );
        await ok(
          'treasury',
          { method: 'approve', args: [issued[0].id, 'Independent approval'] },
          { auth: manager }
        );
        for (const status of ['issued', 'signed', 'delivered', 'presented', 'paid'])
          await ok('treasury', {
            method: 'transition',
            args: [issued[0].id, status, 'Test transition']
          });
        assert.equal(
          (
            await command('treasury', {
              method: 'transition',
              args: [issued[0].id, 'paid', 'Duplicate']
            })
          ).status,
          400
        );
        const state = (await call('/api/state')).data;
        assert.equal(
          state.treasury.transactions.filter((x) => x.checkId === issued[0].id).length,
          1
        );
        assert.equal((await command('treasury', { method: 'reset', args: [true] })).status, 403);
        assert.equal(
          (
            await command(
              'treasury',
              { method: 'configure', args: [{ requireApproval: false }] },
              { auth: cashier }
            )
          ).status,
          403
        );
      }
    );
    await t.test('rejects missing concurrency headers and isolates sensitive files', async () => {
      const response = await fetch(base + '/api/commands', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ type: 'cash.open', payload: { name: 'Oops', opening: 0 } })
      });
      assert.equal(response.status, 400);
      for (const resource of [
        '/legacy/original/aBase.ini',
        '/server/app.cjs',
        '/var/franco.sqlite',
        '/propuesta/generar_propuesta.py'
      ])
        assert.equal((await fetch(base + resource)).status, 404);
      assert.equal(
        (
          await fetch(base + '/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Origin: 'https://hostile.example' },
            body: JSON.stringify({ username: 'owner', password })
          })
        ).status,
        403
      );
    });
    await t.test('permissions persist after restart and logout revokes session', async () => {
      const before = (await call('/api/state')).data;
      await app.close();
      await start();
      const after = (await call('/api/state')).data;
      assert.equal(after.revision, before.revision);
      assert.deepEqual(after.business.products, before.business.products);
      assert.equal((await call('/api/logout', { body: {}, auth: auditor })).status, 200);
      assert.equal((await call('/api/state', { auth: auditor })).status, 401);
    });
    await t.test(
      'disable and password change revoke existing sessions without permitting self lockout',
      async () => {
        const state = (await call('/api/state')).data;
        const own = state.user;
        assert.equal(
          (await command('user.disable', { userId: own.id, reason: 'Self lockout' })).status,
          400
        );
        const managerUser = state.users.find((u) => u.username === 'manager');
        assert.equal(
          (await command('user.disable', { userId: managerUser.id, reason: 'Open register owner' }))
            .status,
          400,
          'offboarding must preserve the ability to count and close the register'
        );
        const managerCash = state.business.cashes.find(
          (c) => c.ownerId === managerUser.id && c.status === 'open'
        );
        await ok(
          'cash.count',
          { cashId: managerCash.id, counted: managerCash.balance, reason: 'Offboarding count' },
          { auth: manager }
        );
        await ok('cash.close', {
          cashId: managerCash.id,
          counted: managerCash.balance,
          reason: 'Independent offboarding close'
        });
        await ok('user.disable', { userId: managerUser.id, reason: 'All registers closed' });
        assert.equal((await call('/api/state', { auth: manager })).status, 401);
        const cashierUser = state.users.find((u) => u.username === 'cashier');
        await ok('user.disable', { userId: cashierUser.id, reason: 'Offboarding test' });
        assert.equal((await call('/api/state', { auth: cashier })).status, 401);
        assert.equal(
          (await call('/api/login', { body: { username: 'cashier', password }, auth: null }))
            .status,
          401
        );
        await ok('password.change', {
          currentPassword: password,
          newPassword: 'Synthetic-new-password-678!'
        });
        assert.equal((await call('/api/state')).status, 401);
        const fresh = await call('/api/login', {
          body: { username: 'owner', password: 'Synthetic-new-password-678!' },
          auth: null
        });
        assert.equal(fresh.status, 200);
        token = fresh.data.token;
      }
    );
    await t.test(
      'legacy events in alternative A deduplicate across HTTP keys and preserve source identity',
      async () => {
        await app.close();
        await start('A');
        token = await login();
        revision = 0;
        const c = await ok('party.create', {
          kind: 'customer',
          name: 'Legacy Customer',
          document: 'LEG-C'
        });
        assert.equal(
          (await command('product.create', { sku: 'OWN', name: 'Own stock', price: 1 })).status,
          403
        );
        const payload = {
          sourceId: 'legacy-test',
          externalId: 'credit-42',
          kind: 'credit',
          data: { customerId: c.id, amount: 100, dueDates: ['2026-01-01'], reference: 'Legacy 42' }
        };
        const first = await ok('legacy.ingest', payload);
        const second = await ok('legacy.ingest', payload);
        assert.deepEqual(second, first);
        assert.equal(
          (await command('legacy.ingest', { ...payload, data: { ...payload.data, amount: 101 } }))
            .status,
          409
        );
        assert.equal((await call('/api/state')).data.business.credits.length, 1);
        assert.equal((await command('fiscal.queue', { saleId: 'absent' })).status, 400);
      }
    );
  } finally {
    if (app) await app.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
