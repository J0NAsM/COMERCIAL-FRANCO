/* Run: node tests/domain.cjs. Uses the actual inline application, without dependencies. */
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const script = require('./demo-source.cjs')();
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
  localStorage: { getItem: (k) => disk.get(k) || null, setItem: (k, v) => disk.set(k, v) },
  window: {},
  document: { addEventListener: () => {} },
  setTimeout,
  clearTimeout,
  URL,
  Blob,
  TextEncoder
};
vm.createContext(context);
if (script) vm.runInContext(script, context);
const T = context.window.Treasury;
assert.ok(T, 'The financial application must expose its service boundary');
let passed = 0;
function test(name, fn) {
  T.Store.resetForTests();
  fn();
  passed++;
  console.log('PASS ' + name);
}
const { Services: S, Store, Finance: F, Money: M, Domain: D } = T;
function setup() {
  const bank = S.save('banks', { name: 'Banco prueba', code: 'TST', status: 'active' });
  const account = S.save('accounts', {
    bankId: bank.id,
    holder: 'Empresa',
    document: '80000001-1',
    number: '0001',
    alias: 'Principal',
    currency: 'PYG',
    type: 'Corriente',
    initial: 100000000,
    overdraft: 0,
    status: 'active'
  });
  const beneficiary = S.save('beneficiaries', {
    name: 'Proveedor',
    document: '80000002-2',
    type: 'Proveedor'
  });
  const book = S.createBook({
    accountId: account.id,
    series: 'A',
    start: '000001',
    end: '000050',
    status: 'active',
    responsible: 'Tesorería'
  });
  return { bank, account, beneficiary, book };
}
function emit(o = {}) {
  const x = setup();
  return {
    ...x,
    check: S.issue({
      bookId: x.book.id,
      beneficiaryId: x.beneficiary.id,
      amount: 1000000,
      issueDate: D.today(),
      dueDate: D.addDays(D.today(), 3),
      concept: 'Factura',
      ...o
    })[0]
  };
}
test('demostración íntegra con fechas y relaciones coherentes', () => {
  assert.ok(D.validate(T.seedState()));
});
test('precisión monetaria y rechazo de fracciones PYG', () => {
  assert.equal(M.parse('0.10', 'USD') + M.parse('0.20', 'USD'), 30);
  assert.throws(() => M.parse('1.2', 'PYG'));
  assert.throws(() => M.parse('9007199254740992', 'PYG'));
});
test('genera 50 números con ceros iniciales y rechaza superposición', () => {
  const x = setup();
  assert.equal(Store.get().checks.length, 50);
  assert.equal(Store.get().checks[0].number, '000001');
  assert.throws(() =>
    S.createBook({
      accountId: x.account.id,
      series: 'A',
      start: '000040',
      end: '000060',
      status: 'active'
    })
  );
  assert.equal(Store.get().checks.length, 50);
});
test('no permite transiciones arbitrarias ni doble débito', () => {
  const x = emit();
  assert.equal(x.check.status, 'pending');
  assert.throws(() => S.transition(x.check.id, 'paid', 'Salto inválido'));
  Store.setUser('approver');
  S.approve(x.check.id, 'Revisado');
  Store.setUser('admin');
  S.transition(x.check.id, 'issued', 'Emisión');
  Store.setUser('signer');
  S.transition(x.check.id, 'signed', 'Firma');
  Store.setUser('admin');
  S.transition(x.check.id, 'delivered', 'Entrega');
  S.transition(x.check.id, 'presented', 'Presentación');
  S.transition(x.check.id, 'paid', 'Débito');
  assert.equal(F.account(x.account.id).registered, 99000000);
  assert.throws(() => S.transition(x.check.id, 'paid', 'Repetido'));
  assert.equal(Store.get().transactions.filter((t) => t.checkId === x.check.id).length, 1);
});
test('separación emisor/aprobador y doble aprobación', () => {
  const x = emit({ amount: 30000000 });
  assert.throws(() => S.approve(x.check.id, 'Propia'));
  Store.setUser('approver');
  S.approve(x.check.id, 'Primera');
  assert.equal(Store.get().checks.find((c) => c.id === x.check.id).status, 'pending');
  assert.throws(() => S.approve(x.check.id, 'Repetida'));
  Store.setUser('supervisor');
  S.approve(x.check.id, 'Segunda');
  assert.equal(Store.get().checks.find((c) => c.id === x.check.id).status, 'approved');
});
test('un lote inválido no emite parcialmente', () => {
  const x = setup();
  const before = JSON.stringify(Store.get());
  assert.throws(() =>
    S.issueBatch([
      {
        bookId: x.book.id,
        beneficiaryId: x.beneficiary.id,
        amount: 1000,
        issueDate: D.today(),
        dueDate: D.today(),
        concept: 'Uno'
      },
      {
        bookId: x.book.id,
        beneficiaryId: 'missing',
        amount: 2000,
        issueDate: D.today(),
        dueDate: D.today(),
        concept: 'Dos'
      }
    ])
  );
  assert.equal(JSON.stringify(Store.get()), before);
});
test('bloqueo de chequera impide emisión', () => {
  const x = setup();
  S.bookStatus(x.book.id, 'blocked', 'Control preventivo');
  assert.throws(() =>
    S.issue({
      bookId: x.book.id,
      beneficiaryId: x.beneficiary.id,
      amount: 1,
      issueDate: D.today(),
      dueDate: D.today(),
      concept: 'Bloqueado'
    })
  );
});
test('rechaza moneda mezclada en transferencias', () => {
  const x = setup();
  const b = S.save('accounts', {
    bankId: x.bank.id,
    holder: 'Empresa',
    number: 'USD',
    alias: 'USD',
    currency: 'USD',
    initial: 100000,
    type: 'Corriente',
    status: 'active',
    overdraft: 0
  });
  assert.throws(() =>
    S.movement({
      accountId: x.account.id,
      toAccountId: b.id,
      type: 'transfer',
      amount: 1000,
      date: D.today(),
      reason: 'Transferencia'
    })
  );
});
test('solo lectura no puede registrar movimientos', () => {
  const x = setup();
  Store.setUser('reader');
  assert.throws(() =>
    S.movement({
      accountId: x.account.id,
      type: 'credit',
      amount: 100,
      date: D.today(),
      reason: 'Intento'
    })
  );
});
test('persistencia conserva los datos y valida respaldos', () => {
  setup();
  const backup = JSON.stringify(Store.get());
  assert.ok(disk.size);
  const bad = JSON.parse(backup);
  bad.checks[0].accountId = 'unknown';
  assert.throws(() => S.importBackup(bad));
  assert.equal(Store.get().checks.length, 50);
  assert.equal(JSON.parse(disk.get(T.StorageKey)).checks.length, 50);
});
test('fracaso de persistencia revierte operación completa', () => {
  const x = setup();
  const before = JSON.stringify(Store.get());
  const save = context.localStorage.setItem;
  context.localStorage.setItem = () => {
    throw Error('Quota exceeded');
  };
  assert.throws(() =>
    S.movement({
      accountId: x.account.id,
      type: 'credit',
      amount: 100,
      date: D.today(),
      reason: 'Sin espacio'
    })
  );
  context.localStorage.setItem = save;
  assert.equal(JSON.stringify(Store.get()), before);
});
test('reglas de fecha se parametrizan por tipo de cheque', () => {
  const x = setup();
  S.configure({ checkRules: [{ type: 'Diferido', minDays: 3, maxDays: 30, expiryDays: 7 }] });
  assert.throws(() =>
    S.issue({
      bookId: x.book.id,
      beneficiaryId: x.beneficiary.id,
      amount: 1000,
      issueDate: D.today(),
      dueDate: D.today(),
      concept: 'Plazo fuera de regla'
    })
  );
  assert.equal(Store.get().checks.filter((c) => c.amount > 0).length, 0);
});
test('regularización bancaria no se contabiliza dos veces', () => {
  const x = setup();
  const line = S.statement({
    accountId: x.account.id,
    amount: -500,
    date: D.today(),
    reference: 'BANK-500'
  });
  S.regularizeStatement(line.id, 'Comisión');
  assert.throws(() => S.regularizeStatement(line.id, 'Repetición'));
  assert.equal(F.account(x.account.id).registered, 99999500);
});
test('un extracto ya conciliado no admite otro ajuste de regularización', () => {
  const x = setup();
  const tx = S.movement({
    accountId: x.account.id,
    type: 'debit',
    amount: 500,
    date: D.today(),
    reason: 'Comisión'
  });
  const st = S.statement({
    accountId: x.account.id,
    amount: -500,
    date: D.today(),
    reference: 'BANK-MATCHED'
  });
  S.reconcile(tx.id, st.id, 'Importe verificado');
  assert.throws(() => S.regularizeStatement(st.id, 'Ajuste repetido'));
  assert.equal(F.account(x.account.id).registered, 99999500);
});
console.log(`${passed} tests passed, 0 failed`);
