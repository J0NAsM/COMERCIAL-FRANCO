'use strict';
// Offline staging contract. Never opens MDF/LDF or talks to the customer's SQL Server.
const fs = require('node:fs');
const { createHash } = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');
const { check, text, money, sum, date } = require('../server/validation.cjs');
const hash = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const stable = (kind, source, id) => kind + '_' + hash([source, id]).slice(0, 32);
function validateExport(data) {
  const errors = [];
  try {
    check(data?.schema === 1, 'schema debe ser 1.');
    text(data.sourceId, 'sourceId', 100);
    for (const table of ['parties', 'products', 'credits'])
      check(Array.isArray(data[table]) && data[table].length <= 50000, 'Tabla inválida: ' + table);
    const unique = (rows, key, label) => {
      const ids = new Set();
      for (const row of rows) {
        const value = text(key(row), label, 150);
        check(!ids.has(value), 'Identificador duplicado: ' + label);
        ids.add(value);
      }
    };
    for (const table of ['parties', 'products', 'credits'])
      unique(data[table], (r) => r.externalId, table + '.externalId');
    unique(data.products, (r) => r.sku, 'sku');
    unique(data.parties, (r) => r.kind + ':' + r.document, 'tercero/documento');
    for (const p of data.parties) {
      check(['customer', 'supplier'].includes(p.kind), 'Tipo de tercero inválido.');
      text(p.name, 'Nombre');
      text(p.document, 'Documento', 80);
    }
    for (const p of data.products) {
      text(p.name, 'Nombre');
      text(p.sku, 'SKU', 80);
      money(p.price);
      money(p.stock, true);
    }
    for (const c of data.credits) {
      check(
        data.parties.some((p) => p.externalId === c.customerExternalId && p.kind === 'customer'),
        'Crédito sin cliente relacionado.'
      );
      text(c.reference, 'Referencia');
      check(
        Array.isArray(c.installments) && c.installments.length > 0 && c.installments.length <= 120,
        'Calendario inválido.'
      );
      c.installments.forEach((i, n) => {
        date(i.dueDate);
        money(i.amount);
        money(i.paid, true);
        check(i.paid <= i.amount, 'Cobranza histórica excede cuota.');
        if (n) check(i.dueDate > c.installments[n - 1].dueDate, 'Vencimientos no crecientes.');
      });
    }
    const computed = {
      parties: data.parties.length,
      products: data.products.length,
      credits: data.credits.length,
      stockUnits: sum(data.products.map((p) => p.stock)),
      creditOutstanding: sum(
        data.credits.flatMap((c) => c.installments.map((i) => i.amount - i.paid))
      )
    };
    check(
      data.controls &&
        Object.keys(computed).every(
          (k) => Number.isSafeInteger(data.controls[k]) && data.controls[k] === computed[k]
        ),
      'Diferencia en conteos/saldos de control independientes.'
    );
    return { valid: true, sourceId: data.sourceId, sha256: hash(data), computed, errors };
  } catch (error) {
    errors.push(error.message);
    return { valid: false, errors };
  }
}
function applyExport(db, data) {
  const report = validateExport(data);
  check(report.valid, report.errors.join('; '));
  check(
    db.prepare('SELECT value FROM configuration WHERE key=?').get('alternative')?.value === 'B',
    'Migración propia solo para B.'
  );
  db.exec('BEGIN IMMEDIATE');
  try {
    const key = 'migration:' + data.sourceId,
      prior = db.prepare('SELECT value FROM configuration WHERE key=?').get(key);
    if (prior) {
      check(prior.value === report.sha256, 'Origen ya importado con contenido diferente.');
      db.exec('COMMIT');
      return { ...report, replayed: true };
    }
    const row = db.prepare('SELECT * FROM snapshot WHERE id=1').get(),
      state = JSON.parse(row.business);
    check(
      [
        'parties',
        'products',
        'credits',
        'sales',
        'purchases',
        'cashMovements',
        'cashes',
        'legacyEvents'
      ].every((k) => state[k].length === 0),
      'Base ocupada; migrar sobre copia vacía y validar antes de corte.'
    );
    const actor = db.prepare('SELECT id FROM users WHERE role=? LIMIT 1').get('admin').id;
    state.parties = data.parties.map((p) => ({
      id: stable('party', data.sourceId, p.externalId),
      kind: p.kind,
      name: p.name,
      document: p.document,
      legacyId: p.externalId
    }));
    state.products = data.products.map((p) => ({
      id: stable('product', data.sourceId, p.externalId),
      sku: p.sku,
      name: p.name,
      price: p.price,
      stock: p.stock,
      legacyId: p.externalId
    }));
    state.credits = data.credits.map((c) => ({
      id: stable('credit', data.sourceId, c.externalId),
      customerId: stable('party', data.sourceId, c.customerExternalId),
      reference: c.reference,
      saleId: null,
      createdBy: actor,
      legacyId: c.externalId,
      amount: sum(c.installments.map((i) => i.amount)),
      installments: c.installments.map((i, n) => ({
        id: stable('installment', data.sourceId, c.externalId + ':' + n),
        number: n + 1,
        dueDate: i.dueDate,
        amount: i.amount,
        paid: i.paid
      }))
    }));
    const at = new Date().toISOString(),
      revision = row.revision + 1;
    state.stockMovements = state.products
      .filter((p) => p.stock > 0)
      .map((p) => ({
        id: stable('stock', data.sourceId, p.id),
        productId: p.id,
        quantity: p.stock,
        balance: p.stock,
        reason: 'Apertura de migración validada',
        date: at.slice(0, 10),
        userId: actor,
        origin: { kind: 'migration', sourceId: data.sourceId, externalId: p.legacyId }
      }));
    state.audit.push({
      id: stable('migration', data.sourceId, report.sha256),
      at,
      userId: actor,
      command: 'migration.import',
      revision
    });
    db.prepare('UPDATE snapshot SET revision=?,business=? WHERE id=1').run(
      revision,
      JSON.stringify(state)
    );
    db.prepare('INSERT INTO configuration(key,value) VALUES (?,?)').run(key, report.sha256);
    db.prepare('INSERT INTO audit(at,actor_id,command,revision,details) VALUES (?,?,?,?,?)').run(
      at,
      actor,
      'migration.import',
      revision,
      JSON.stringify(report)
    );
    db.exec('COMMIT');
    return { ...report, imported: true, revision };
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}
if (require.main === module) {
  try {
    const [command, input, target] = process.argv.slice(2);
    check(
      ['validate', 'apply'].includes(command) && input,
      'Uso: node tools/migration.cjs validate export.json | apply export.json copia.sqlite'
    );
    const data = JSON.parse(fs.readFileSync(input, 'utf8')),
      report = validateExport(data);
    if (command === 'validate') {
      console.log(JSON.stringify(report, null, 2));
      if (!report.valid) process.exitCode = 1;
    } else {
      check(target && fs.existsSync(target), 'Se requiere una base existente de ensayo.');
      const db = new DatabaseSync(target);
      try {
        db.exec('PRAGMA busy_timeout=5000');
        console.log(JSON.stringify(applyExport(db, data), null, 2));
      } finally {
        db.close();
      }
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
module.exports = { validateExport, applyExport };
