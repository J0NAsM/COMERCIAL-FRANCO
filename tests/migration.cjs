'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { validateExport, applyExport } = require('../tools/migration.cjs');
const { createApplication } = require('../server/app.cjs');
const fixture = () => ({
  schema: 1,
  sourceId: 'PUNTOV-COPY',
  parties: [{ externalId: 'C1', kind: 'customer', name: 'Cliente de prueba', document: 'TEST-C1' }],
  products: [{ externalId: 'P1', sku: 'SKU1', name: 'Producto prueba', price: 10, stock: 3 }],
  credits: [
    {
      externalId: 'CR1',
      customerExternalId: 'C1',
      reference: 'CR1',
      installments: [
        { dueDate: '2026-01-10', amount: 10, paid: 3 },
        { dueDate: '2026-02-10', amount: 11, paid: 0 }
      ]
    }
  ],
  controls: { parties: 1, products: 1, credits: 1, stockUnits: 3, creditOutstanding: 18 }
});
test('migration validates relations, original IDs and independently supplied control totals', () => {
  assert.equal(validateExport(fixture()).valid, true);
  for (const mutate of [
    (d) => (d.credits[0].customerExternalId = 'missing'),
    (d) => d.products.push({ ...d.products[0] }),
    (d) => d.controls.creditOutstanding++,
    (d) => (d.credits[0].installments[0].paid = 11),
    (d) => (d.products[0].stock = -1),
    (d) => (d.credits[0].installments[0].dueDate = '2026-02-30'),
    (d) => (d.products[0].price = Number.MAX_SAFE_INTEGER + 1)
  ]) {
    const data = fixture();
    mutate(data);
    assert.equal(validateExport(data).valid, false);
  }
});
test('offline import is atomic, repeatable, B only and leaves source unmodified', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'franco-migration-'));
  const app = createApplication({
    dbPath: path.join(dir, 'test.sqlite'),
    alternative: 'B',
    bootstrap: { username: 'migration-admin', password: 'migration-test-only-password' }
  });
  try {
    const original = fixture();
    original.credits[0].installments.forEach((i) => {
      i.id = 'same-id';
      i.number = 99;
    });
    const before = JSON.stringify(original);
    const result = applyExport(app.db, original);
    assert.equal(result.imported, true);
    assert.equal(JSON.stringify(original), before);
    assert.equal(applyExport(app.db, original).replayed, true);
    const state = JSON.parse(app.db.prepare('SELECT business FROM snapshot').get().business);
    assert.equal(state.products[0].stock, 3);
    assert.equal(state.credits[0].installments[0].paid, 3);
    assert.notEqual(state.credits[0].installments[0].id, state.credits[0].installments[1].id);
    assert.deepEqual(
      state.credits[0].installments.map((i) => i.number),
      [1, 2]
    );
    assert.equal(
      state.stockMovements.reduce((n, m) => n + m.quantity, 0),
      3
    );
    const changed = fixture();
    changed.products[0].name = 'Changed';
    assert.throws(() => applyExport(app.db, changed), /diferente|ocupada/);
    assert.equal(app.db.prepare('SELECT revision FROM snapshot').get().revision, 1);
  } finally {
    await app.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
