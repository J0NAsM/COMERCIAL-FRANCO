'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createApplication } = require('../server/app.cjs');
const { today } = require('../server/validation.cjs');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');

test('alternative A collection and legacy acknowledgment share a durable, idempotent outbox', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'franco-outbox-'));
  const options = {
    dbPath: path.join(dir, 'integration.sqlite'),
    alternative: 'A',
    bootstrap: { username: 'integration-owner', password: 'Synthetic-integration-password!' }
  };
  let app, base;
  async function start() {
    app = createApplication(options);
    await new Promise((r) => app.server.listen(0, '127.0.0.1', r));
    base = 'http://127.0.0.1:' + app.server.address().port;
  }
  await start();
  let revision = 0,
    sequence = 0,
    token;
  async function api(
    route,
    { body, auth = token, key = 'integration-' + ++sequence, rev = revision } = {}
  ) {
    const response = await fetch(base + '/api/' + route, {
      method: body ? 'POST' : 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(auth ? { Authorization: 'Bearer ' + auth } : {}),
        'Idempotency-Key': key,
        'If-Match': String(rev)
      },
      body: body ? JSON.stringify(body) : undefined
    });
    const data = await response.json();
    if (response.ok && data.revision !== undefined) revision = data.revision;
    return { status: response.status, data };
  }
  async function cmd(type, payload, expected = 200, options = {}) {
    const result = await api('commands', { body: { type, payload }, ...options });
    assert.equal(result.status, expected, JSON.stringify(result.data));
    return result.data.result;
  }
  try {
    token = (
      await api('login', {
        body: { username: 'integration-owner', password: 'Synthetic-integration-password!' },
        auth: null
      })
    ).data.token;
    for (const role of ['cashier', 'manager', 'auditor'])
      await cmd('user.create', {
        username: 'integration-' + role,
        name: role,
        password: 'Synthetic-integration-password!',
        role
      });
    const roleTokens = {};
    for (const role of ['cashier', 'manager', 'auditor'])
      roleTokens[role] = (
        await api('login', {
          body: { username: 'integration-' + role, password: 'Synthetic-integration-password!' },
          auth: null
        })
      ).data.token;
    const customer = await cmd('party.create', {
      kind: 'customer',
      name: 'Legacy synthetic customer',
      document: 'SYNTH-CLIENT'
    });
    const legacy = await cmd('legacy.ingest', {
      sourceId: 'PUNTOV-CONTRACT-TEST',
      externalId: 'DEBT-00042',
      kind: 'credit',
      data: { customerId: customer.id, amount: 101, dueDates: [today()], reference: 'DEBT-00042' }
    });
    const state = (await api('state')).data;
    const credit = state.business.credits.find((c) => c.id === legacy.resultId);
    const cash = await cmd('cash.open', { name: 'Integration cashier', opening: 0 }, 200, {
      auth: roleTokens.cashier
    });
    const payload = {
      creditId: credit.id,
      installmentId: credit.installments[0].id,
      cashId: cash.id,
      amount: 50,
      date: today()
    };
    const firstRevision = revision;
    const first = await cmd('credit.collect', payload, 200, {
      auth: roleTokens.cashier,
      key: 'collect-stable',
      rev: firstRevision
    });
    const retry = await cmd('credit.collect', payload, 200, {
      auth: roleTokens.cashier,
      key: 'collect-stable',
      rev: firstRevision
    });
    assert.deepEqual(retry, first);
    const outbox = await api('integration/outbox');
    assert.equal(outbox.status, 200, JSON.stringify(outbox.data));
    assert.equal(outbox.data.events.length, 1);
    const event = outbox.data.events[0];
    assert.equal(event.sourceId, 'PUNTOV-CONTRACT-TEST');
    assert.equal(event.externalCreditId, 'DEBT-00042');
    assert.equal(event.collectionId, first.id);
    assert.equal(event.installmentNumber, 1);
    assert.equal(event.amount, 50);
    assert.equal(event.currency, 'PYG');
    assert.equal(event.status, 'pending');
    assert.equal((await api('integration/outbox', { auth: roleTokens.cashier })).status, 403);
    assert.equal((await api('integration/outbox', { auth: roleTokens.auditor })).status, 200);
    assert.equal((await api('integration/outbox', { auth: roleTokens.manager })).status, 200);
    const cashierState = (await api('state', { auth: roleTokens.cashier })).data;
    assert.equal(cashierState.business.integrationOutbox.length, 0);
    await cmd(
      'legacy.acknowledge',
      { eventId: event.id, externalReceiptId: 'PUNTOV-RECEIPT-42' },
      403,
      { auth: roleTokens.manager }
    );
    const confirmed = await cmd('legacy.acknowledge', {
      eventId: event.id,
      externalReceiptId: 'PUNTOV-RECEIPT-42'
    });
    assert.equal(confirmed.status, 'acknowledged');
    assert.deepEqual(
      await cmd('legacy.acknowledge', {
        eventId: event.id,
        externalReceiptId: 'PUNTOV-RECEIPT-42'
      }),
      confirmed
    );
    await cmd(
      'legacy.acknowledge',
      { eventId: event.id, externalReceiptId: 'DIFFERENT-RECEIPT' },
      409
    );
    const final = (await api('state')).data;
    assert.equal(final.business.cashes[0].balance, 50);
    assert.equal(final.business.cashMovements.length, 1);
    assert.equal(final.business.credits[0].installments[0].paid, 50);
    assert.equal(
      JSON.parse(app.db.prepare('SELECT business FROM snapshot WHERE id=1').get().business)
        .integrationOutbox[0].externalReceiptId,
      'PUNTOV-RECEIPT-42'
    );
    await cmd('credit.collect', { ...payload, amount: 51 }, 200, { auth: roleTokens.cashier });
    const remaining = (await api('integration/outbox')).data.events.find((e) => e.id !== event.id);
    await cmd(
      'legacy.acknowledge',
      { eventId: remaining.id, externalReceiptId: 'PUNTOV-RECEIPT-42' },
      409
    );
    await app.close();
    await start();
    const restored = (await api('integration/outbox')).data.events;
    assert.equal(restored.length, 2);
    assert.equal(restored.find((e) => e.id === event.id).status, 'acknowledged');
    assert.equal(restored.find((e) => e.id === remaining.id).status, 'pending');
    const afterRestart = (await api('state')).data.business;
    assert.equal(afterRestart.cashes[0].balance, 101);
    assert.equal(afterRestart.cashMovements.length, 2);
    assert.equal(afterRestart.credits[0].installments[0].paid, 101);
  } finally {
    await app.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
