/* Independent financial review. Run from repository root: node tests/review.cjs */
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const script = require('./demo-source.cjs')();
assert.ok(script, 'Complete extracted application domain exists');
const disk = new Map();
const context = {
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
  crypto: require('node:crypto').webcrypto,
  localStorage: {
    getItem: (key) => disk.get(key) || null,
    setItem: (key, val) => disk.set(key, val)
  },
  window: {},
  document: { addEventListener: () => {} },
  setTimeout,
  clearTimeout,
  URL,
  Blob,
  TextEncoder
};
vm.createContext(context);
vm.runInContext(script, context);
const T = context.window.Treasury;
assert.ok(T, 'Exposed service boundary exists');
const { Services: S, Store, Finance: F, Domain: D, Money: M } = T;
let passed = 0;
let failed = 0;
function test(name, fn) {
  try {
    Store.resetForTests();
    fn();
    passed++;
    console.log('PASS ' + name);
  } catch (error) {
    failed++;
    console.error('FAIL ' + name + ': ' + error.message);
  }
}
function setup() {
  const bank = S.save('banks', { name: 'Banco Revisión', code: 'REV', status: 'active' });
  const account = S.save('accounts', {
    bankId: bank.id,
    holder: 'Compañía ficticia',
    document: '80000000-0',
    number: '000-001',
    alias: 'Revisión PYG',
    currency: 'PYG',
    type: 'Corriente',
    initial: 100000000,
    overdraft: 0,
    status: 'active'
  });
  const beneficiary = S.save('beneficiaries', {
    name: 'Proveedor ficticio',
    document: '90000000-1',
    type: 'Proveedor'
  });
  const book = S.createBook({
    accountId: account.id,
    series: 'R',
    start: '000001',
    end: '000006',
    status: 'active'
  });
  return { bank, account, beneficiary, book };
}
function emit(x, extra = {}) {
  return S.issue({
    bookId: x.book.id,
    beneficiaryId: x.beneficiary.id,
    amount: 1000000,
    issueDate: D.today(),
    dueDate: D.addDays(D.today(), 5),
    concept: 'Revisión independiente',
    ...extra
  })[0];
}
function current(id) {
  return Store.get().checks.find((c) => c.id === id);
}
function approve(check) {
  Store.setUser('approver');
  S.approve(check.id, 'Verificación independiente');
  Store.setUser('admin');
}
function advanceToPaid(check) {
  approve(check);
  S.transition(check.id, 'issued', 'Emisión aprobada');
  Store.setUser('signer');
  S.transition(check.id, 'signed', 'Firma autorizada');
  Store.setUser('admin');
  S.transition(check.id, 'delivered', 'Recibo de entrega');
  S.transition(check.id, 'presented', 'Presentación bancaria');
  S.transition(check.id, 'paid', 'Débito bancario informado');
}

test('conciliar y revertir no altera el saldo efectivo ni duplica débitos', () => {
  const x = setup(),
    check = emit(x);
  advanceToPaid(check);
  const before = F.account(x.account.id).registered;
  const tx = Store.get().transactions.find((t) => t.checkId === check.id);
  const line = S.statement({
    accountId: x.account.id,
    amount: -check.amount,
    date: D.today(),
    reference: 'REV-1',
    bankBalance: before
  });
  const r = S.reconcile(tx.id, line.id, 'Número e importe verificados');
  assert.equal(current(check.id).status, 'reconciled');
  assert.equal(F.account(x.account.id).registered, before);
  assert.equal(F.account(x.account.id).reconciled, before);
  assert.throws(() => S.reconcile(tx.id, line.id, 'Duplicación'));
  S.reverseReconciliation(r.id, 'Corrección documentada');
  assert.equal(current(check.id).status, 'paid');
  assert.equal(F.account(x.account.id).registered, before);
  assert.equal(Store.get().transactions.filter((t) => t.checkId === check.id).length, 1);
  assert.equal(Store.get().reconciliations.find((v) => v.id === r.id).active, false);
});

test('cierre impide movimientos y reversión en el período cerrado', () => {
  const x = setup();
  const tx = S.movement({
    accountId: x.account.id,
    type: 'credit',
    amount: 100,
    date: D.today(),
    reason: 'Crédito'
  });
  const line = S.statement({
    accountId: x.account.id,
    amount: 100,
    date: D.today(),
    reference: 'CLOSE-1'
  });
  const r = S.reconcile(tx.id, line.id, 'Coincide');
  S.closePeriod(x.account.id, D.today().slice(0, 7), 'Cierre verificado');
  const before = JSON.stringify(Store.get());
  assert.throws(() => S.reverseReconciliation(r.id, 'Intento posterior al cierre'));
  assert.throws(() =>
    S.movement({
      accountId: x.account.id,
      type: 'credit',
      amount: 100,
      date: D.today(),
      reason: 'Fuera de período'
    })
  );
  assert.equal(JSON.stringify(Store.get()), before);
});

test('recibido previsto se acredita una vez y deja de ser proyección', () => {
  const x = setup();
  const c = S.receive({
    accountId: x.account.id,
    bankId: x.bank.id,
    drawer: 'Cliente ficticio',
    number: '00900',
    originAccount: 'EXT-01',
    custody: 'Caja A',
    amount: 2500000,
    issueDate: D.today(),
    dueDate: D.addDays(D.today(), 1)
  });
  assert.equal(F.account(x.account.id).registered, 100000000);
  assert.equal(F.account(x.account.id).received, 2500000);
  assert.equal(F.account(x.account.id).projected, 102500000);
  S.receivedTransition(c.id, 'deposited', 'Boleta de depósito');
  S.receivedTransition(c.id, 'paid', 'Acreditación informada');
  assert.equal(F.account(x.account.id).registered, 102500000);
  assert.equal(F.account(x.account.id).received, 0);
  assert.equal(F.account(x.account.id).projected, 102500000);
  assert.throws(() => S.receivedTransition(c.id, 'paid', 'Repetición'));
});

test('recuperación de deuda de tercero puede conciliarse y revertirse', () => {
  const x = setup();
  const c = S.receive({
    accountId: x.account.id,
    bankId: x.bank.id,
    drawer: 'Cliente recuperado',
    number: 'REC-1',
    originAccount: 'EXT-02',
    custody: 'Caja B',
    amount: 123000,
    issueDate: D.today(),
    dueDate: D.today()
  });
  for (const next of ['deposited', 'rejected', 'recovered'])
    S.receivedTransition(c.id, next, 'Gestión de recuperación');
  const tx = Store.get().transactions.find((t) => t.receivedId === c.id);
  const line = S.statement({
    accountId: x.account.id,
    amount: c.amount,
    date: D.today(),
    reference: 'RECOVERY-1'
  });
  const r = S.reconcile(tx.id, line.id, 'Crédito recuperado coincide');
  assert.equal(Store.get().received.find((v) => v.id === c.id).status, 'reconciled');
  S.reverseReconciliation(r.id, 'Revisión contable');
  assert.equal(Store.get().received.find((v) => v.id === c.id).status, 'recovered');
  assert.equal(F.account(x.account.id).registered, 100123000);
});

test('reemplazo conserva un solo compromiso y exige confirmación bancaria', () => {
  const x = setup(),
    c = emit(x);
  approve(c);
  S.transition(c.id, 'issued', 'Emisión aprobada');
  S.transition(c.id, 'lost', 'Extravío documentado');
  const before = JSON.stringify(Store.get());
  assert.throws(() => S.replace(c.id, { bookId: x.book.id }, 'Reemplazo', false));
  assert.equal(JSON.stringify(Store.get()), before);
  const replacement = S.replace(c.id, { bookId: x.book.id }, 'No pago confirmado por banco', true);
  assert.equal(current(c.id).status, 'replaced');
  assert.equal(current(c.id).replacedById, replacement.id);
  assert.equal(current(replacement.id).replacesId, c.id);
  assert.notEqual(replacement.number, c.number);
  assert.equal(F.account(x.account.id).committed, c.amount);
  assert.equal(Store.get().checks.length, 6);
});

test('anulación de cheque circulado exige confirmación bancaria', () => {
  const x = setup(),
    c = emit(x);
  approve(c);
  S.transition(c.id, 'issued', 'Emisión');
  assert.throws(() => S.transition(c.id, 'void', 'Error', { bankConfirmed: false }));
  S.transition(c.id, 'void', 'No pago confirmado', { bankConfirmed: true });
  assert.equal(F.account(x.account.id).committed, 0);
  assert.equal(Store.get().checks.length, 6);
  assert.ok(Store.get().history.some((h) => h.checkId === c.id && h.to === 'void'));
});

test('chequera cancelada impide emitir un cheque previamente aprobado', () => {
  const x = setup(),
    c = emit(x);
  approve(c);
  S.bookStatus(x.book.id, 'cancelled', 'Cancelación administrativa');
  assert.throws(() => S.transition(c.id, 'issued', 'Intento de emitir'));
});

test('extravío de chequera conserva numeración e impide nuevas emisiones', () => {
  const x = setup();
  S.bookStatus(x.book.id, 'lost', 'Denuncia de extravío');
  assert.equal(Store.get().checks.length, 6);
  assert.ok(Store.get().checks.every((c) => c.status === 'lost'));
  assert.throws(() => emit(x));
});

test('totales por moneda no mezclan saldos de USD y PYG', () => {
  const x = setup();
  S.save('accounts', {
    bankId: x.bank.id,
    holder: 'Empresa',
    number: 'USD-1',
    alias: 'USD',
    currency: 'USD',
    initial: 34567,
    overdraft: 0,
    status: 'active',
    type: 'Corriente'
  });
  assert.equal(F.totals('PYG').registered, 100000000);
  assert.equal(F.totals('USD').registered, 34567);
});

test('permisos de cuenta impiden emisión sin autorización de esa cuenta', () => {
  const x = setup();
  const backup = structuredClone(Store.get());
  backup.users.find((u) => u.id === 'treasury').accounts = [];
  S.importBackup(backup);
  Store.setUser('treasury');
  assert.throws(() => emit(x));
  assert.throws(() =>
    S.movement({
      accountId: x.account.id,
      type: 'credit',
      amount: 1,
      date: D.today(),
      reason: 'Sin permiso'
    })
  );
});

test('importación de extractos duplicados revierte el lote entero', () => {
  const x = setup(),
    before = JSON.stringify(Store.get());
  const rows = [
    { amount: 100, date: D.today(), reference: 'DUP' },
    { amount: 200, date: D.today(), reference: 'DUP' }
  ];
  assert.throws(() => S.importStatement(x.account.id, rows));
  assert.equal(JSON.stringify(Store.get()), before);
});

test('respaldo rechaza débito de un cheque que continúa disponible', () => {
  const x = setup();
  const backup = structuredClone(Store.get());
  backup.transactions.push({
    id: 'phantom',
    accountId: x.account.id,
    currency: 'PYG',
    amount: -1000,
    date: D.today(),
    type: 'check_debit',
    checkId: backup.checks[0].id,
    planned: false,
    reason: 'Corrupto'
  });
  assert.throws(() => S.importBackup(backup));
  assert.equal(F.account(x.account.id).registered, 100000000);
});

test('respaldo rechaza cheque emitido con importe cero', () => {
  setup();
  const backup = structuredClone(Store.get());
  backup.checks[0].status = 'issued';
  assert.throws(() => S.importBackup(backup));
});

test('conciliación no permite cruzar cuentas aunque coincidan importes', () => {
  const x = setup();
  const other = S.save('accounts', {
    bankId: x.bank.id,
    holder: 'Empresa',
    number: 'OTRA',
    alias: 'Otra',
    currency: 'PYG',
    initial: 100000,
    overdraft: 0,
    status: 'active',
    type: 'Corriente'
  });
  const t = S.movement({
    accountId: x.account.id,
    type: 'credit',
    amount: 1234,
    date: D.today(),
    reason: 'Crédito'
  });
  const s = S.statement({
    accountId: other.id,
    amount: 1234,
    date: D.today(),
    reference: 'OTRA-1'
  });
  assert.throws(() => S.reconcile(t.id, s.id, 'Mismo importe, distinta cuenta'));
  assert.equal(Store.get().reconciliations.length, 0);
});

test('rechazo conserva la obligación y no registra débito', () => {
  const x = setup(),
    c = emit(x);
  approve(c);
  for (const next of ['issued', 'signed', 'delivered', 'presented', 'rejected'])
    S.transition(c.id, next, 'Transición controlada');
  assert.equal(F.account(x.account.id).registered, 100000000);
  assert.equal(F.account(x.account.id).committed, c.amount);
  assert.equal(Store.get().transactions.length, 0);
});

test('previstos afectan proyección y nunca saldo efectivo', () => {
  const x = setup();
  S.movement({
    accountId: x.account.id,
    type: 'deposit',
    amount: 400000,
    date: D.addDays(D.today(), 2),
    reason: 'Depósito previsto',
    planned: true
  });
  assert.equal(F.account(x.account.id).registered, 100000000);
  assert.equal(F.account(x.account.id).projected, 100400000);
  const projections = F.projection('PYG', x.account.id, 5);
  assert.equal(projections[1].balance, 100000000);
  assert.equal(projections[2].balance, 100400000);
});

test('aritmética detecta exceso de precisión y parseo de moneda inválida', () => {
  assert.throws(() => M.sum([Number.MAX_SAFE_INTEGER, 1]));
  assert.throws(() => M.parse('1.00', 'XYZ'));
  assert.equal(M.parse('100.09', 'USD'), 10009);
});

test('CSV de lote admite encabezados distintos del extracto bancario', () => {
  const rows = T.parseCSV('document;amount;dueDate;concept\n90000000-1;1000;2026-12-01;Compra', [
    'document',
    'amount',
    'dueDate',
    'concept'
  ]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].document, '90000000-1');
  assert.equal(rows[0].amount, '1000');
});

test('hoja extraviada sin importe permite registrar solicitud de no pago', () => {
  setup();
  const c = Store.get().checks[0];
  S.transition(c.id, 'lost', 'Extravío de hoja sin emitir');
  S.transition(c.id, 'stop_requested', 'Solicitud presentada al banco');
  assert.equal(current(c.id).status, 'stop_requested');
  assert.equal(current(c.id).amount, 0);
});

test('última hoja reservada todavía puede completarse en emisión', () => {
  const x = setup();
  for (const c of [...Store.get().checks]) S.transition(c.id, 'reserved', 'Reserva preventiva');
  const selected = Store.get().checks[0];
  const c = emit(x, { checkId: selected.id });
  assert.equal(c.id, selected.id);
  assert.equal(current(c.id).status, 'pending');
});

test('respaldo rechaza cheque recibido duplicado con otro identificador', () => {
  const x = setup();
  S.receive({
    accountId: x.account.id,
    bankId: x.bank.id,
    drawer: 'Cliente ficticio',
    number: '000123',
    originAccount: 'EXT-1',
    custody: 'Caja',
    amount: 500000,
    issueDate: D.today(),
    dueDate: D.today()
  });
  const backup = structuredClone(Store.get());
  backup.received.push({ ...backup.received[0], id: 'duplicate_received' });
  assert.throws(() => S.importBackup(backup));
  assert.equal(F.account(x.account.id).received, 500000);
});

test('orden de pago no puede reducirse debajo del importe instrumentado', () => {
  const x = setup();
  const order = S.save('orders', {
    beneficiaryId: x.beneficiary.id,
    currency: 'PYG',
    amount: 1000000,
    reference: 'OP-REV',
    dueDate: D.addDays(D.today(), 5),
    concept: 'Compra autorizada'
  });
  emit(x, { orderId: order.id });
  assert.throws(() =>
    S.save('orders', { ...order, amount: 500000, reason: 'Reducción posterior' })
  );
  assert.equal(Store.get().orders.find((o) => o.id === order.id).amount, 1000000);
});

console.log(`${passed} independent tests passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
