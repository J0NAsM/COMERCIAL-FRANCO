'use strict';
/* FOLIO · Standalone client. Repository → transaction boundary → domain services → UI.
   Amounts are integers in minor units. API adapters can replace Services/Repository.
   This demo has no authentication, bank connectivity, or tamper-proof audit storage. */
const StorageKey = 'folio.treasury.v1';
const uid = (prefix = 'id') => prefix + '_' + crypto.randomUUID();
const clone = (v) => structuredClone(v);
const ensure = (condition, message) => {
  if (!condition) throw new Error(message);
};
const today = () => {
  if (window.FinancialClock) return window.FinancialClock.today();
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const addDays = (date, n) => {
  const d = new Date(date + 'T12:00:00');
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const validDate = (s) =>
  typeof s === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(s) &&
  !Number.isNaN(Date.parse(s + 'T12:00:00')) &&
  new Date(s + 'T12:00:00').toISOString().slice(0, 10) === s;
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
const currencies = {
  PYG: { digits: 0, symbol: '₲', name: 'guaraníes' },
  USD: { digits: 2, symbol: 'US$', name: 'dólares estadounidenses' },
  EUR: { digits: 2, symbol: '€', name: 'euros' },
  BRL: { digits: 2, symbol: 'R$', name: 'reales' }
};
const Money = {
  parse(value, currency = 'PYG') {
    ensure(currencies[currency], 'Moneda no admitida.');
    const s = String(value).trim();
    const d = currencies[currency].digits;
    ensure(
      new RegExp('^\\d+(?:\\.\\d{1,' + Math.max(d, 1) + '})?$').test(s) &&
        (d > 0 || !s.includes('.')),
      'Importe inválido. Use punto decimal; PYG no admite fracciones.'
    );
    const [whole, decimal = ''] = s.split('.');
    const n = BigInt(whole) * 10n ** BigInt(d) + BigInt(decimal.padEnd(d, '0') || 0);
    ensure(n <= BigInt(Number.MAX_SAFE_INTEGER), 'El importe supera la precisión admitida.');
    return Number(n);
  },
  sum(items) {
    let n = 0n;
    for (const x of items) {
      ensure(Number.isSafeInteger(x), 'Importe fuera de precisión.');
      n += BigInt(x);
    }
    ensure(
      n <= BigInt(Number.MAX_SAFE_INTEGER) && n >= BigInt(Number.MIN_SAFE_INTEGER),
      'El total supera la precisión admitida.'
    );
    return Number(n);
  },
  format(n, c = 'PYG', compact = false) {
    ensure(currencies[c], 'Moneda inválida.');
    return (
      currencies[c].symbol +
      ' ' +
      new Intl.NumberFormat('es-PY', {
        minimumFractionDigits: currencies[c].digits,
        maximumFractionDigits: currencies[c].digits,
        notation: compact ? 'compact' : 'standard'
      }).format(n / 10 ** currencies[c].digits)
    );
  },
  input(n, c = 'PYG') {
    const digits = currencies[c].digits;
    const sign = n < 0 ? '-' : '';
    const abs = BigInt(Math.abs(n));
    const base = 10n ** BigInt(digits);
    return (
      sign +
      (abs / base).toString() +
      (digits ? '.' + (abs % base).toString().padStart(digits, '0') : '')
    );
  },
  words(n, c = 'PYG') {
    const units = [
      'cero',
      'uno',
      'dos',
      'tres',
      'cuatro',
      'cinco',
      'seis',
      'siete',
      'ocho',
      'nueve',
      'diez',
      'once',
      'doce',
      'trece',
      'catorce',
      'quince',
      'dieciséis',
      'diecisiete',
      'dieciocho',
      'diecinueve',
      'veinte',
      'veintiuno',
      'veintidós',
      'veintitrés',
      'veinticuatro',
      'veinticinco',
      'veintiséis',
      'veintisiete',
      'veintiocho',
      'veintinueve'
    ];
    const tens = [
      '',
      '',
      '',
      'treinta',
      'cuarenta',
      'cincuenta',
      'sesenta',
      'setenta',
      'ochenta',
      'noventa'
    ];
    const hundreds = [
      '',
      'ciento',
      'doscientos',
      'trescientos',
      'cuatrocientos',
      'quinientos',
      'seiscientos',
      'setecientos',
      'ochocientos',
      'novecientos'
    ];
    function w(x) {
      if (x < 30) return units[x];
      if (x < 100) return tens[Math.floor(x / 10)] + (x % 10 ? ' y ' + w(x % 10) : '');
      if (x === 100) return 'cien';
      if (x < 1000) return hundreds[Math.floor(x / 100)] + (x % 100 ? ' ' + w(x % 100) : '');
      if (x < 1e6)
        return (
          (x < 2000 ? 'mil' : w(Math.floor(x / 1000)) + ' mil') +
          (x % 1000 ? ' ' + w(x % 1000) : '')
        );
      if (x < 1e12)
        return (
          (x < 2e6 ? 'un millón' : w(Math.floor(x / 1e6)) + ' millones') +
          (x % 1e6 ? ' ' + w(x % 1e6) : '')
        );
      return w(Math.floor(x / 1e12)) + ' billones' + (x % 1e12 ? ' ' + w(x % 1e12) : '');
    }
    const digits = currencies[c].digits,
      base = 10 ** digits;
    return (
      w(Math.floor(n / base)).replace(/uno$/, 'un') +
      ' ' +
      currencies[c].name +
      (digits ? ' con ' + String(n % base).padStart(digits, '0') + '/100' : '')
    ).replace(/^./, (x) => x.toUpperCase());
  }
};
const statusLabels = {
  available: 'Disponible',
  reserved: 'Reservado',
  preparing: 'En preparación',
  pending: 'Pendiente de aprobación',
  approved: 'Aprobado',
  issued: 'Emitido',
  signed: 'Firmado',
  delivered: 'Entregado',
  presented: 'Presentado',
  paid: 'Cobrado',
  reconciled: 'Conciliado',
  rejected: 'Rechazado',
  void: 'Anulado',
  expired: 'Vencido',
  lost: 'Extraviado',
  stolen: 'Robado',
  blocked: 'Bloqueado',
  stop_requested: 'No pago solicitado',
  replaced: 'Reemplazado',
  returned: 'Devuelto',
  received: 'Recibido',
  deposited: 'Depositado',
  endorsed: 'Endosado',
  recovered: 'Deuda recuperada'
};
const statusColors = {
  available: ['#347456', '#eaf3ec'],
  reserved: ['#3c71ad', '#edf3fb'],
  preparing: ['#a17724', '#fcf4dc'],
  pending: ['#a17724', '#fcf4dc'],
  approved: ['#388279', '#e6f4f1'],
  issued: ['#7854a1', '#f1ebf9'],
  signed: ['#7854a1', '#f1ebf9'],
  delivered: ['#5774a4', '#edf1f9'],
  presented: ['#6378a0', '#eff0fa'],
  paid: ['#286546', '#e5f0e9'],
  reconciled: ['#286546', '#e5f0e9'],
  rejected: ['#b24549', '#faeded'],
  void: ['#738087', '#eef0f1'],
  expired: ['#a26930', '#fbf0e5'],
  lost: ['#b46b26', '#fff0dd'],
  stolen: ['#b24549', '#faeded'],
  blocked: ['#374047', '#e8eaec'],
  stop_requested: ['#a26930', '#fbf0e5'],
  replaced: ['#738087', '#eef0f1'],
  returned: ['#a26930', '#fbf0e5']
};
const transitions = {
  available: ['reserved', 'preparing', 'void', 'lost', 'stolen', 'blocked'],
  reserved: ['available', 'preparing', 'void', 'lost', 'blocked'],
  preparing: ['reserved', 'pending', 'void', 'lost', 'blocked'],
  pending: ['preparing', 'approved', 'void', 'lost', 'blocked'],
  approved: ['issued', 'void', 'lost', 'blocked'],
  issued: ['signed', 'void', 'lost', 'stolen', 'blocked', 'stop_requested'],
  signed: ['delivered', 'void', 'lost', 'stolen', 'blocked', 'stop_requested'],
  delivered: ['presented', 'returned', 'lost', 'stolen', 'stop_requested', 'expired'],
  presented: ['paid', 'rejected', 'stop_requested'],
  paid: ['reconciled'],
  reconciled: [],
  rejected: ['stop_requested', 'returned', 'replaced', 'void'],
  void: [],
  expired: ['stop_requested', 'replaced', 'void'],
  lost: ['stop_requested', 'replaced', 'void'],
  stolen: ['stop_requested', 'replaced', 'void'],
  blocked: ['stop_requested', 'replaced', 'void'],
  stop_requested: ['replaced', 'void'],
  replaced: [],
  returned: ['preparing', 'replaced', 'void']
};
const receivedTransitions = {
  received: ['deposited', 'endorsed', 'returned', 'lost'],
  deposited: ['paid', 'rejected'],
  paid: ['reconciled'],
  reconciled: [],
  rejected: ['returned', 'recovered'],
  endorsed: [],
  returned: ['recovered'],
  lost: ['returned'],
  recovered: ['reconciled']
};
const bookLabels = {
  requested: 'Solicitada',
  received: 'Recibida',
  active: 'Activa',
  partial: 'Parcialmente utilizada',
  exhausted: 'Agotada',
  blocked: 'Bloqueada',
  cancelled: 'Cancelada',
  archived: 'Archivada',
  lost: 'Extraviada'
};
const roles = {
  Administrador: [
    'manage',
    'issue',
    'transition',
    'approve',
    'sign',
    'reconcile',
    'config',
    'export',
    'audit'
  ],
  Tesorería: ['manage', 'issue', 'transition', 'export'],
  Operador: ['issue', 'transition', 'export'],
  Supervisor: ['approve', 'transition', 'export', 'audit'],
  Aprobador: ['approve', 'export'],
  Firmante: ['sign', 'export'],
  Contabilidad: ['reconcile', 'manage', 'export', 'audit'],
  Auditor: ['export', 'audit'],
  'Solo lectura': []
};
const makeUsers = () =>
  [
    { id: 'admin', name: 'Lucía Martínez', role: 'Administrador' },
    { id: 'treasury', name: 'Diego Benítez', role: 'Tesorería' },
    { id: 'operator', name: 'Ana Rojas', role: 'Operador' },
    { id: 'supervisor', name: 'Carlos Duarte', role: 'Supervisor' },
    { id: 'approver', name: 'María Vera', role: 'Aprobador' },
    { id: 'approver2', name: 'Pablo Núñez', role: 'Aprobador' },
    { id: 'signer', name: 'Elena Acosta', role: 'Firmante' },
    { id: 'accountant', name: 'Roberto León', role: 'Contabilidad' },
    { id: 'auditor', name: 'Sofía López', role: 'Auditor' },
    { id: 'reader', name: 'Invitado', role: 'Solo lectura' }
  ].map((x) => ({
    ...x,
    accounts: ['*'],
    limit: { PYG: 500000000, USD: 10000000, EUR: 10000000, BRL: 50000000 }
  }));
const tables = [
  'banks',
  'accounts',
  'books',
  'checks',
  'received',
  'beneficiaries',
  'orders',
  'invoices',
  'allocations',
  'transactions',
  'statements',
  'reconciliations',
  'approvals',
  'audit',
  'notifications',
  'attachments',
  'templates',
  'exchangeRates',
  'costCenters',
  'history',
  'closedPeriods'
];
function emptyState() {
  const s = {
    schema: 1,
    revision: 0,
    updatedAt: new Date().toISOString(),
    users: makeUsers(),
    currencies: Object.entries(currencies).map(([id, v]) => ({ id, ...v })),
    roles: Object.keys(roles).map((name, i) => ({
      id: 'role_' + i,
      name,
      permissions: roles[name]
    })),
    permissions: [...new Set(Object.values(roles).flat())].map((id) => ({ id })),
    config: {
      requireApproval: true,
      doubleThreshold: { PYG: 25000000, USD: 500000, EUR: 500000, BRL: 2500000 },
      alertDays: 7,
      lowBook: 10,
      allowOverdraft: false,
      expiryDays: 0,
      holidays: [],
      dashboardCharts: true,
      notificationPriority: 'normal',
      autonomyLimit: { PYG: 5000000, USD: 100000, EUR: 100000, BRL: 500000 }
    },
    demo: false
  };
  tables.forEach((t) => (s[t] = []));
  return s;
}
let state = emptyState(),
  sessionUser = 'admin',
  testMode = false,
  storageRecovery = false;
const Repository = {
  load() {
    const raw = localStorage.getItem(StorageKey);
    return raw ? JSON.parse(raw) : null;
  },
  save(s) {
    localStorage.setItem(StorageKey, JSON.stringify(s));
  }
};
const Store = {
  get: () => state,
  user: () => state.users.find((u) => u.id === sessionUser) || state.users[0],
  setUser(id) {
    ensure(
      state.users.some((u) => u.id === id),
      'Usuario inválido.'
    );
    sessionUser = id;
  },
  resetForTests() {
    testMode = true;
    state = emptyState();
    sessionUser = 'admin';
    Repository.save(state);
  },
  transact(operation, { recover = false } = {}) {
    ensure(!storageRecovery || recover, 'Recupere los datos desde Configuracion antes de operar.');
    const before = clone(state),
      previousUser = sessionUser,
      previousRecovery = storageRecovery;
    const disk = storageRecovery ? null : Repository.load();
    ensure(
      !disk || disk.revision === state.revision,
      'Los datos cambiaron en otra pestaña. Recargue antes de operar.'
    );
    try {
      const result = operation(state);
      Domain.validate(state);
      state.revision++;
      state.updatedAt = new Date().toISOString();
      Repository.save(state);
      storageRecovery = false;
      return clone(result ?? null);
    } catch (error) {
      state = before;
      sessionUser = previousUser;
      storageRecovery = previousRecovery;
      throw error;
    }
  }
};
const Auth = {
  can(permission, accountId) {
    const u = Store.user();
    return (
      !!u &&
      roles[u.role]?.includes(permission) &&
      (!accountId || u.accounts.includes('*') || u.accounts.includes(accountId))
    );
  },
  require(permission, accountId) {
    ensure(
      this.can(permission, accountId),
      'Su perfil no tiene permiso para esta operación o cuenta.'
    );
  }
};
const find = (table, id) => {
  const entity = state[table]?.find((x) => x.id === id);
  ensure(entity, 'No se encontró el registro en ' + table + '.');
  return entity;
};
const audit = (operation, entity, id, before, after, reason, result = 'Correcto') => {
  ensure(String(reason || '').trim(), 'Debe indicar un motivo.');
  state.audit.push({
    id: uid('log'),
    at: new Date().toISOString(),
    userId: Store.user().id,
    user: Store.user().name,
    operation,
    entity,
    entityId: id,
    before: clone(before ?? null),
    after: clone(after ?? null),
    reason: String(reason),
    result
  });
};
const history = (check, previous, next, reason, extra = {}) => {
  state.history.push({
    id: uid('hist'),
    checkId: check.id,
    at: new Date().toISOString(),
    userId: Store.user().id,
    from: previous,
    to: next,
    reason,
    ...extra
  });
};
const isCommitted = (c) =>
  c.amount > 0 && !['available', 'paid', 'reconciled', 'void', 'replaced'].includes(c.status);
const Finance = {
  account(id, until = null) {
    const a = find('accounts', id);
    const tx = state.transactions.filter((t) => t.accountId === id && (!until || t.date <= until));
    const registered = Money.sum([a.initial, ...tx.filter((t) => !t.planned).map((t) => t.amount)]);
    const commitments = state.checks.filter(
      (c) => c.accountId === id && isCommitted(c) && (!until || c.dueDate <= until)
    );
    const committed = Money.sum(commitments.map((c) => c.amount));
    const received = Money.sum(
      state.received
        .filter(
          (c) =>
            c.accountId === id &&
            ['received', 'deposited'].includes(c.status) &&
            (!until || c.dueDate <= until)
        )
        .map((c) => c.amount)
    );
    const planned = tx.filter((t) => t.planned);
    const income = Money.sum([
      received,
      ...planned.filter((t) => t.amount > 0).map((t) => t.amount)
    ]);
    const outgoing = Money.sum(planned.filter((t) => t.amount < 0).map((t) => -t.amount));
    const projected = Money.sum([registered, -committed, income, -outgoing]);
    const reconciled = Money.sum([
      a.initial,
      ...tx
        .filter(
          (t) =>
            !t.planned && state.reconciliations.some((r) => r.transactionId === t.id && r.active)
        )
        .map((t) => t.amount)
    ]);
    const latest = state.statements
      .filter((s) => s.accountId === id && s.bankBalance !== null && s.bankBalance !== undefined)
      .sort((a, b) => b.date.localeCompare(a.date))[0];
    return {
      registered,
      committed,
      pendingDebit: committed,
      received,
      income,
      outgoing,
      projected,
      available: Money.sum([registered, -committed, a.overdraft || 0]),
      reconciled,
      bankBalance: latest?.bankBalance ?? null,
      debited: Money.sum(tx.filter((t) => !t.planned && t.amount < 0).map((t) => -t.amount))
    };
  },
  totals(currency = 'PYG', accountId = '') {
    const rows = state.accounts
      .filter(
        (a) =>
          a.currency === currency &&
          (!accountId || a.id === accountId) &&
          (Store.user().accounts.includes('*') || Store.user().accounts.includes(a.id))
      )
      .map((a) => this.account(a.id));
    return Object.fromEntries(
      [
        'registered',
        'committed',
        'pendingDebit',
        'received',
        'income',
        'outgoing',
        'projected',
        'available',
        'reconciled',
        'debited'
      ].map((k) => [k, Money.sum(rows.map((r) => r[k]))])
    );
  },
  projection(currency = 'PYG', accountId = '', days = 30, start = today()) {
    const accounts = state.accounts.filter(
      (a) =>
        a.currency === currency &&
        (!accountId || a.id === accountId) &&
        (Store.user().accounts.includes('*') || Store.user().accounts.includes(a.id))
    );
    const ids = accounts.map((a) => a.id);
    let balance = Money.sum(accounts.map((a) => this.account(a.id).registered));
    const items = [
      ...state.checks
        .filter((c) => ids.includes(c.accountId) && isCommitted(c))
        .map((c) => ({
          date: c.dueDate,
          amount: -c.amount,
          id: c.id,
          kind: 'Débito',
          label: c.number
        })),
      ...state.received
        .filter((c) => ids.includes(c.accountId) && ['received', 'deposited'].includes(c.status))
        .map((c) => ({
          date: c.dueDate,
          amount: c.amount,
          id: c.id,
          kind: 'Acreditación',
          label: c.number
        })),
      ...state.transactions
        .filter((t) => ids.includes(t.accountId) && t.planned)
        .map((t) => ({
          ...t,
          label: t.reason,
          kind: t.amount > 0 ? 'Ingreso previsto' : 'Egreso previsto'
        }))
    ];
    const overdue = Money.sum(items.filter((x) => x.date < start).map((x) => x.amount));
    balance = Money.sum([balance, overdue]);
    return Array.from({ length: days }, (_, i) => {
      const date = addDays(start, i);
      const events = items.filter((x) => x.date === date);
      const debit = Money.sum(events.filter((x) => x.amount < 0).map((x) => -x.amount)),
        credit = Money.sum(events.filter((x) => x.amount > 0).map((x) => x.amount));
      balance = Money.sum([balance, credit, -debit]);
      return { date, balance, debit, credit, events };
    });
  },
  exposure(beneficiaryId, currency) {
    return Money.sum(
      state.checks
        .filter(
          (c) => c.beneficiaryId === beneficiaryId && c.currency === currency && isCommitted(c)
        )
        .map((c) => c.amount)
    );
  }
};
const Domain = {
  today,
  addDays,
  transitions,
  receivedTransitions,
  isCommitted,
  emptyState,
  bookState(book) {
    if (['blocked', 'cancelled', 'archived', 'lost', 'requested', 'received'].includes(book.status))
      return book.status;
    const all = state.checks.filter((c) => c.bookId === book.id);
    const available = all.filter((c) => c.status === 'available').length;
    return available === 0 ? 'exhausted' : available === all.length ? 'active' : 'partial';
  },
  validate(s) {
    ensure(
      s && s.schema === 1 && Number.isSafeInteger(s.revision) && s.revision >= 0,
      'Versión o revisión de respaldo inválida.'
    );
    for (const table of [...tables, 'users', 'currencies', 'roles', 'permissions']) {
      ensure(
        Array.isArray(s[table]) && s[table].length <= 50000,
        'Tabla inválida o demasiado grande: ' + table
      );
      const ids = new Set();
      for (const row of s[table]) {
        ensure(
          row &&
            typeof row.id === 'string' &&
            /^[a-zA-Z0-9_-]{1,100}$/.test(row.id) &&
            !ids.has(row.id),
          'Identificador duplicado o inválido: ' + table
        );
        ids.add(row.id);
      }
    }
    ensure(
      s.users.length > 0 && s.users.some((u) => u.role === 'Administrador'),
      'Falta un administrador.'
    );
    const has = (table, id) => s[table].some((r) => r.id === id);
    for (const u of s.users) {
      ensure(roles[u.role] && Array.isArray(u.accounts) && u.limit, 'Usuario/rol inválido.');
      for (const id of u.accounts)
        ensure(id === '*' || has('accounts', id), 'Permiso de cuenta inválido.');
      for (const c of Object.keys(currencies))
        ensure(Number.isSafeInteger(u.limit[c]) && u.limit[c] >= 0, 'Límite inválido.');
    }
    for (const a of s.accounts) {
      ensure(has('banks', a.bankId) && currencies[a.currency], 'Cuenta sin banco o moneda.');
      ensure(
        Number.isSafeInteger(a.initial) &&
          a.initial >= 0 &&
          Number.isSafeInteger(a.overdraft || 0) &&
          (a.overdraft || 0) >= 0,
        'Saldo inicial o sobregiro inválido.'
      );
      ensure(['active', 'inactive'].includes(a.status), 'Estado de cuenta inválido.');
    }
    const keys = new Set();
    for (const b of s.books) {
      ensure(has('accounts', b.accountId) && bookLabels[b.status], 'Chequera inválida.');
      ensure(
        /^\d{1,12}$/.test(b.start) &&
          /^\d{1,12}$/.test(b.end) &&
          Number(b.end) >= Number(b.start) &&
          Number(b.end) - Number(b.start) < 1000,
        'Rango de chequera inválido.'
      );
      ensure(
        s.checks.filter((c) => c.bookId === b.id).length === Number(b.end) - Number(b.start) + 1,
        'Chequera con numeración incompleta.'
      );
    }
    for (const c of s.checks) {
      const b = s.books.find((b) => b.id === c.bookId),
        a = s.accounts.find((a) => a.id === c.accountId);
      ensure(
        b && a && b.accountId === c.accountId && c.series === b.series && c.currency === a.currency,
        'Relación de cheque inconsistente.'
      );
      ensure(
        /^\d{1,12}$/.test(c.number) &&
          Number(c.number) >= Number(b.start) &&
          Number(c.number) <= Number(b.end) &&
          c.number.length === Math.max(b.start.length, b.end.length),
        'Numeración de cheque inválida.'
      );
      const k = c.accountId + '|' + c.series + '|' + Number(c.number);
      ensure(!keys.has(k), 'Número de cheque duplicado.');
      keys.add(k);
      ensure(
        transitions[c.status] && Number.isSafeInteger(c.amount) && c.amount >= 0,
        'Estado o importe de cheque inválido.'
      );
      if (c.amount > 0)
        ensure(
          has('beneficiaries', c.beneficiaryId) && validDate(c.issueDate) && validDate(c.dueDate),
          'Cheque emitido sin beneficiario o fechas.'
        );
      if (c.replacesId)
        ensure(
          has('checks', c.replacesId) &&
            s.checks.find((x) => x.id === c.replacesId).replacedById === c.id,
          'Reemplazo inconsistente.'
        );
    }
    for (const c of s.received) {
      const a = s.accounts.find((a) => a.id === c.accountId);
      ensure(
        a &&
          has('banks', c.bankId) &&
          a.currency === c.currency &&
          receivedTransitions[c.status] &&
          Number.isSafeInteger(c.amount) &&
          c.amount > 0 &&
          validDate(c.issueDate) &&
          validDate(c.dueDate),
        'Cheque recibido inválido.'
      );
    }
    for (const t of s.transactions) {
      const a = s.accounts.find((a) => a.id === t.accountId);
      ensure(
        a &&
          t.currency === a.currency &&
          Number.isSafeInteger(t.amount) &&
          t.amount !== 0 &&
          validDate(t.date),
        'Movimiento inválido.'
      );
      if (t.checkId) ensure(has('checks', t.checkId), 'Movimiento sin cheque.');
      if (t.receivedId) ensure(has('received', t.receivedId), 'Movimiento sin cheque recibido.');
    }
    for (const st of s.statements) {
      const a = s.accounts.find((a) => a.id === st.accountId);
      ensure(
        a &&
          st.currency === a.currency &&
          Number.isSafeInteger(st.amount) &&
          st.amount !== 0 &&
          validDate(st.date),
        'Extracto inválido.'
      );
      ensure(
        st.bankBalance == null || Number.isSafeInteger(st.bankBalance),
        'Saldo de extracto inválido.'
      );
    }
    const linked = new Set();
    for (const r of s.reconciliations) {
      ensure(
        has('transactions', r.transactionId) && has('statements', r.statementId),
        'Conciliación sin referencias.'
      );
      if (r.active) {
        ensure(
          !linked.has('t' + r.transactionId) && !linked.has('s' + r.statementId),
          'Movimiento conciliado dos veces.'
        );
        linked.add('t' + r.transactionId);
        linked.add('s' + r.statementId);
        const t = s.transactions.find((x) => x.id === r.transactionId),
          st = s.statements.find((x) => x.id === r.statementId);
        ensure(
          t.accountId === st.accountId &&
            t.currency === st.currency &&
            t.amount === st.amount &&
            !t.planned,
          'Conciliación inconsistente.'
        );
      }
    }
    const effectKeys = new Set();
    for (const t of s.transactions.filter((x) => !x.planned && (x.checkId || x.receivedId))) {
      const k = (t.checkId ? 'own:' : 'received:') + (t.checkId || t.receivedId);
      ensure(!effectKeys.has(k), 'Doble contabilización de cheque.');
      effectKeys.add(k);
    }
    for (const c of s.checks.filter((c) => ['paid', 'reconciled'].includes(c.status))) {
      const tx = s.transactions.find((t) => t.checkId === c.id && !t.planned);
      ensure(
        tx && tx.amount === -c.amount && tx.accountId === c.accountId,
        'Cheque cobrado sin débito consistente.'
      );
      if (c.status === 'reconciled')
        ensure(
          s.reconciliations.some((r) => r.transactionId === tx.id && r.active),
          'Cheque conciliado sin conciliación.'
        );
    }
    for (const c of s.received.filter((c) =>
      ['paid', 'reconciled', 'recovered'].includes(c.status)
    )) {
      ensure(
        s.transactions.some((t) => t.receivedId === c.id && t.amount === c.amount && !t.planned),
        'Cobro recibido sin crédito.'
      );
    }
    for (const h of s.history)
      ensure(has('checks', h.checkId) || has('received', h.checkId), 'Historial sin cheque.');
    for (const a of s.approvals)
      ensure(has('checks', a.checkId) && has('users', a.userId), 'Aprobación inválida.');
    for (const a of s.attachments)
      ensure(
        (has('checks', a.entityId) || has('received', a.entityId)) &&
          typeof a.data === 'string' &&
          /^data:(application\/pdf|image\/(png|jpeg));base64,[A-Za-z0-9+/=]+$/.test(a.data) &&
          a.data.length < 1500000,
        'Adjunto inválido.'
      );
    ensure(
      s.config &&
        Number.isInteger(s.config.alertDays) &&
        s.config.alertDays >= 0 &&
        s.config.alertDays <= 365 &&
        Array.isArray(s.config.holidays) &&
        s.config.holidays.every(validDate),
      'Configuración inválida.'
    );
    for (const c of Object.keys(currencies))
      ensure(
        Number.isSafeInteger(s.config.doubleThreshold[c]) &&
          s.config.doubleThreshold[c] >= 0 &&
          Number.isSafeInteger(s.config.autonomyLimit[c]) &&
          s.config.autonomyLimit[c] >= 0,
        'Umbral de autorización inválido.'
      );
    for (const o of s.orders)
      ensure(
        has('beneficiaries', o.beneficiaryId) &&
          currencies[o.currency] &&
          Number.isSafeInteger(o.amount) &&
          o.amount > 0 &&
          validDate(o.dueDate),
        'Orden de pago inválida.'
      );
    for (const i of s.invoices)
      ensure(
        has('beneficiaries', i.beneficiaryId) &&
          currencies[i.currency] &&
          Number.isSafeInteger(i.amount) &&
          i.amount > 0,
        'Factura inválida.'
      );
    for (const a of s.allocations)
      ensure(
        has('checks', a.checkId) &&
          has('orders', a.orderId) &&
          Number.isSafeInteger(a.amount) &&
          a.amount > 0,
        'Aplicación de pago inválida.'
      );
    for (const a of s.accounts) {
      const total = Money.sum([
        a.initial,
        ...s.transactions.filter((t) => t.accountId === a.id && !t.planned).map((t) => t.amount)
      ]);
      ensure(Number.isSafeInteger(total), 'Saldo fuera de precisión.');
    }
    return true;
  }
};
function transitionRaw(c, to, reason, opts = {}) {
  const from = c.status;
  ensure(
    transitions[from]?.includes(to),
    'Transición no permitida: ' + statusLabels[from] + ' → ' + (statusLabels[to] || to)
  );
  ensure(to !== 'replaced' || opts.replacement, 'Utilice la operación de reemplazo.');
  ensure(
    to !== 'approved' || opts.approval,
    'La aprobación debe pasar por el control de autorizaciones.'
  );
  ensure(to !== 'reconciled' || opts.reconciliation, 'Debe conciliar contra un extracto bancario.');
  if (to === 'expired') {
    const rule = state.config.checkRules?.find(
      (r) => r.type === (find('books', c.bookId).type || 'Diferido')
    );
    const expiry = rule?.expiryDays ?? state.config.expiryDays;
    ensure(
      expiry > 0 && addDays(c.dueDate, expiry) < today(),
      'Vencimiento no habilitado o plazo no cumplido.'
    );
  }
  const circulated = state.history.some(
    (h) => h.checkId === c.id && ['issued', 'signed', 'delivered', 'presented'].includes(h.to)
  );
  if (['void', 'replaced'].includes(to) && circulated)
    ensure(opts.bankConfirmed === true, 'Se requiere confirmación bancaria efectiva de no pago.');
  if (to === 'issued') {
    activeAccount(c.accountId);
    ensure(
      ['active', 'partial', 'exhausted'].includes(Domain.bookState(find('books', c.bookId))),
      'La chequera no se encuentra habilitada para emitir.'
    );
    ensure(c.approvalReady || !state.config.requireApproval, 'Falta aprobación.');
  }
  if (to === 'paid') {
    ensure(
      !state.transactions.some((t) => t.checkId === c.id && !t.planned),
      'El débito ya fue registrado.'
    );
    const tx = {
      id: uid('tx'),
      accountId: c.accountId,
      currency: c.currency,
      amount: -c.amount,
      date: today(),
      type: 'check_debit',
      checkId: c.id,
      reason: 'Débito cheque ' + c.number,
      planned: false
    };
    checkPeriod(c.accountId, tx.date);
    state.transactions.push(tx);
    c.debitDate = tx.date;
  }
  const dateFields = {
    issued: 'emittedDate',
    signed: 'signedDate',
    delivered: 'deliveryDate',
    presented: 'presentationDate'
  };
  if (dateFields[to]) c[dateFields[to]] = today();
  c.status = to;
  c.updatedAt = new Date().toISOString();
  history(c, from, to, reason, {
    observations: opts.observations || '',
    document: opts.document || '',
    bankConfirmed: opts.bankConfirmed === true
  });
  audit('Cambio de estado', 'checks', c.id, { status: from }, { status: to }, reason);
}
function checkPeriod(accountId, date) {
  ensure(
    !state.closedPeriods.some((p) => p.accountId === accountId && date.startsWith(p.month)),
    'El período está cerrado. No se admiten modificaciones.'
  );
}
function activeAccount(id) {
  const a = find('accounts', id);
  ensure(
    a.status === 'active' && find('banks', a.bankId).status === 'active',
    'La cuenta o entidad bancaria está inactiva.'
  );
  return a;
}
function validateIssue(input) {
  const b = find('books', input.bookId),
    a = activeAccount(b.accountId);
  Auth.require('issue', a.id);
  ensure(
    ['active', 'partial'].includes(Domain.bookState(b)) ||
      (input.checkId &&
        b.status === 'active' &&
        state.checks.some(
          (c) => c.id === input.checkId && c.bookId === b.id && c.status === 'reserved'
        )),
    'La chequera no está habilitada o está agotada.'
  );
  const c = input.checkId
    ? state.checks.find(
        (c) =>
          c.id === input.checkId &&
          c.bookId === b.id &&
          ['available', 'reserved'].includes(c.status)
      )
    : state.checks
        .filter((c) => c.bookId === b.id && c.status === 'available')
        .sort((x, y) => Number(x.number) - Number(y.number))[0];
  ensure(c, 'No hay cheques disponibles.');
  find('beneficiaries', input.beneficiaryId);
  ensure(
    Number.isSafeInteger(input.amount) && input.amount > 0,
    'El importe debe ser un entero positivo en unidades menores.'
  );
  ensure(
    input.amount <= Store.user().limit[a.currency],
    'El importe supera su límite de autorización.'
  );
  ensure(
    validDate(input.issueDate) && validDate(input.dueDate) && input.dueDate >= input.issueDate,
    'Fechas inválidas: el pago no puede preceder a la emisión.'
  );
  ensure(input.concept?.trim(), 'Ingrese un concepto.');
  const rule = state.config.checkRules?.find((r) => r.type === (b.type || 'Diferido'));
  if (rule) {
    const days =
      (Date.parse(input.dueDate + 'T00:00:00Z') - Date.parse(input.issueDate + 'T00:00:00Z')) /
      86400000;
    ensure(
      days >= rule.minDays && (!rule.maxDays || days <= rule.maxDays),
      'La fecha no cumple los plazos parametrizados para este tipo de cheque.'
    );
  }
  const f = Finance.account(a.id);
  ensure(
    Money.sum([f.available, -input.amount]) >= 0 ||
      (state.config.allowOverdraft && input.fundsAcknowledged && input.duplicateReason?.trim()),
    'Fondos insuficientes. Registre fondos o habilite excepción justificada.'
  );
  if (
    state.checks.some(
      (x) =>
        x.beneficiaryId === input.beneficiaryId &&
        x.amount === input.amount &&
        x.currency === a.currency &&
        x.dueDate === input.dueDate &&
        !['void', 'replaced', 'available'].includes(x.status)
    )
  )
    ensure(
      input.duplicateAcknowledged && input.duplicateReason?.trim(),
      'Posible pago duplicado. Confirme y justifique antes de emitir.'
    );
  if (input.orderId) {
    const o = find('orders', input.orderId);
    ensure(
      o.beneficiaryId === input.beneficiaryId && o.currency === a.currency,
      'La orden no corresponde al beneficiario o moneda.'
    );
    const allocated = Money.sum(
      state.allocations
        .filter(
          (x) =>
            x.orderId === o.id && !['void', 'replaced'].includes(find('checks', x.checkId).status)
        )
        .map((x) => x.amount)
    );
    ensure(
      Money.sum([allocated, input.amount]) <= o.amount,
      'La orden de pago ya está cubierta o el importe excede el saldo.'
    );
  }
  return { b, a, c };
}
function issueRaw(input) {
  const { a, c } = validateIssue(input);
  Object.assign(c, {
    beneficiaryId: input.beneficiaryId,
    amount: input.amount,
    issueDate: input.issueDate,
    dueDate: input.dueDate,
    concept: input.concept,
    reference: input.reference || '',
    invoices: input.invoices || '',
    orderId: input.orderId || '',
    costCenter: input.costCenter || '',
    category: input.category || '',
    observations: input.observations || '',
    issuerId: Store.user().id,
    signers: [],
    words: Money.words(input.amount, a.currency)
  });
  transitionRaw(c, 'preparing', 'Preparación de emisión');
  transitionRaw(c, 'pending', input.duplicateReason || 'Solicitud de emisión');
  if (input.orderId)
    state.allocations.push({
      id: uid('allocation'),
      orderId: input.orderId,
      checkId: c.id,
      amount: c.amount
    });
  if (!state.config.requireApproval && c.amount <= state.config.autonomyLimit[c.currency]) {
    c.approvalReady = true;
    transitionRaw(c, 'approved', 'Emisión dentro del nivel de autonomía', { approval: true });
    transitionRaw(c, 'issued', 'Emisión autorizada');
  }
  return c;
}
const Services = {
  save(table, input) {
    ensure(
      ['banks', 'accounts', 'beneficiaries', 'orders', 'invoices', 'costCenters'].includes(table),
      'Maestro no editable.'
    );
    Auth.require('manage', table === 'accounts' && input.id ? input.id : undefined);
    return Store.transact(() => {
      const existing = input.id ? find(table, input.id) : null;
      const data = { ...clone(input), id: existing?.id || uid(table.slice(0, -1)) };
      const before = clone(existing);
      if (table === 'banks') {
        ensure(data.name?.trim() && data.code?.trim(), 'Nombre y código son obligatorios.');
        ensure(
          !state.banks.some(
            (x) => x.id !== data.id && x.code.toLowerCase() === data.code.toLowerCase()
          ),
          'Código bancario duplicado.'
        );
        ensure(
          !data.logo ||
            (/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(data.logo) &&
              data.logo.length < 300000),
          'El logotipo debe ser una imagen PNG/JPEG local menor a 200 KB.'
        );
        if (data.status === 'inactive')
          ensure(
            !state.accounts.some((a) => a.bankId === data.id && a.status === 'active'),
            'Inactive primero las cuentas de este banco.'
          );
      }
      if (table === 'accounts') {
        find('banks', data.bankId);
        ensure(
          data.holder?.trim() && data.number?.trim() && data.alias?.trim(),
          'Titular, número y alias son obligatorios.'
        );
        ensure(
          !state.accounts.some(
            (x) =>
              x.id !== data.id &&
              x.bankId === data.bankId &&
              x.number === data.number &&
              x.currency === data.currency
          ),
          'Cuenta duplicada.'
        );
        if (existing) {
          ensure(
            data.currency === existing.currency &&
              data.bankId === existing.bankId &&
              data.initial === existing.initial,
            'Banco, moneda y saldo inicial son inmutables; registre un ajuste.'
          );
          if (data.status === 'inactive')
            ensure(
              !state.checks.some((c) => c.accountId === data.id && isCommitted(c)),
              'La cuenta tiene obligaciones pendientes.'
            );
        }
        data.overdraft = data.overdraft || 0;
      }
      if (table === 'beneficiaries') {
        ensure(data.name?.trim() && data.document?.trim(), 'Nombre y documento son obligatorios.');
        ensure(
          !state.beneficiaries.some(
            (x) =>
              x.id !== data.id &&
              x.document.replace(/\W/g, '').toLowerCase() ===
                data.document.replace(/\W/g, '').toLowerCase()
          ),
          'Documento de beneficiario duplicado.'
        );
      }
      if (table === 'orders' || table === 'invoices') {
        ensure(data.reference?.trim(), 'Ingrese una referencia.');
        ensure(
          !state[table].some(
            (x) =>
              x.id !== data.id &&
              x.reference === data.reference &&
              x.beneficiaryId === data.beneficiaryId
          ),
          'Referencia duplicada.'
        );
        data.status = data.status || 'pending';
      }
      if (existing) Object.assign(existing, data);
      else state[table].push(data);
      audit(
        existing ? 'Actualizar' : 'Registrar',
        table,
        data.id,
        before,
        data,
        input.reason || 'Registro administrativo'
      );
      return data;
    });
  },
  createBook(input) {
    Auth.require('manage', input.accountId);
    return Store.transact(() => {
      const a = activeAccount(input.accountId);
      ensure(
        /^\d{1,12}$/.test(input.start) && /^\d{1,12}$/.test(input.end),
        'Use numeración de hasta 12 dígitos.'
      );
      const start = Number(input.start),
        end = Number(input.end);
      ensure(start <= end && end - start < 1000, 'El rango debe contener entre 1 y 1.000 cheques.');
      ensure(input.series?.trim(), 'La serie es obligatoria.');
      ensure(
        !state.checks.some(
          (c) =>
            c.accountId === a.id &&
            c.series === input.series &&
            Number(c.number) >= start &&
            Number(c.number) <= end
        ),
        'El rango se superpone con cheques ya registrados en esta cuenta y serie.'
      );
      const b = {
        ...clone(input),
        id: uid('book'),
        status: input.status || 'active',
        createdAt: new Date().toISOString(),
        receivedDate: input.receivedDate || today()
      };
      ensure(
        !input.code || !state.books.some((x) => x.code === input.code),
        'Identificador interno duplicado.'
      );
      state.books.push(b);
      const width = Math.max(input.start.length, input.end.length);
      for (let n = start; n <= end; n++) {
        const c = {
          id: uid('check'),
          bookId: b.id,
          accountId: a.id,
          number: String(n).padStart(width, '0'),
          series: b.series,
          currency: a.currency,
          status: 'available',
          amount: 0,
          beneficiaryId: null,
          createdAt: b.createdAt
        };
        state.checks.push(c);
        history(c, null, 'available', 'Alta de chequera');
      }
      audit('Alta y generación de numeración', 'books', b.id, null, b, 'Registro de chequera');
      return b;
    });
  },
  bookStatus(id, status, reason) {
    const b = find('books', id);
    Auth.require('manage', b.accountId);
    return Store.transact(() => {
      ensure(
        bookLabels[status] && !['partial', 'exhausted'].includes(status),
        'Estado administrativo inválido.'
      );
      ensure(reason?.trim(), 'Indique un motivo.');
      const before = clone(b);
      b.status = status;
      if (status === 'lost') {
        for (const c of state.checks.filter(
          (c) => c.bookId === id && !['paid', 'reconciled', 'void', 'replaced'].includes(c.status)
        )) {
          const previous = c.status;
          c.status = 'lost';
          history(c, previous, 'lost', reason);
          audit(
            'Extravío de chequera',
            'checks',
            c.id,
            { status: previous },
            { status: 'lost' },
            reason
          );
        }
      }
      audit('Estado de chequera', 'books', id, before, b, reason);
      return b;
    });
  },
  issue(input) {
    return this.issueBatch([input]);
  },
  issueBatch(inputs) {
    ensure(
      Array.isArray(inputs) && inputs.length > 0 && inputs.length <= 100,
      'El lote admite entre 1 y 100 cheques.'
    );
    return Store.transact(() => inputs.map(issueRaw));
  },
  transition(id, to, reason, opts = {}) {
    const c = find('checks', id);
    Auth.require(to === 'signed' ? 'sign' : 'transition', c.accountId);
    ensure(
      !['approved', 'replaced', 'reconciled'].includes(to),
      'Utilice la operación específica para este estado.'
    );
    return Store.transact(() => {
      ensure(reason?.trim(), 'El motivo es obligatorio.');
      ensure(
        !['preparing', 'pending'].includes(to) || c.amount > 0,
        'Complete el asistente de emisión antes de preparar el cheque.'
      );
      if (to === 'pending') {
        c.issuerId = Store.user().id;
        c.approvalReady = false;
        state.approvals = state.approvals.filter((a) => a.checkId !== c.id);
      }
      transitionRaw(c, to, reason, opts);
      if (to === 'signed') c.signers = [...(c.signers || []), Store.user().id];
      return c;
    });
  },
  approve(id, reason) {
    const c = find('checks', id);
    Auth.require('approve', c.accountId);
    return Store.transact(() => {
      ensure(c.status === 'pending', 'El cheque no está pendiente de aprobación.');
      ensure(c.issuerId !== Store.user().id, 'El emisor no puede aprobar su propio cheque.');
      ensure(
        c.amount <= Store.user().limit[c.currency],
        'El importe supera su límite de aprobación.'
      );
      ensure(
        !state.approvals.some((a) => a.checkId === id && a.userId === Store.user().id),
        'Usted ya aprobó este cheque.'
      );
      ensure(reason?.trim(), 'Ingrese el fundamento de aprobación.');
      state.approvals.push({
        id: uid('approval'),
        checkId: id,
        userId: Store.user().id,
        at: new Date().toISOString(),
        reason
      });
      const needed = c.amount >= state.config.doubleThreshold[c.currency] ? 2 : 1;
      const count = state.approvals.filter((a) => a.checkId === id).length;
      audit(
        'Aprobación ' + count + '/' + needed,
        'checks',
        id,
        null,
        { userId: Store.user().id },
        reason
      );
      if (count >= needed) {
        c.approvalReady = true;
        transitionRaw(c, 'approved', reason, { approval: true });
      }
      return c;
    });
  },
  replace(id, input, reason, bankConfirmed) {
    const old = find('checks', id);
    Auth.require('issue', old.accountId);
    Auth.require('transition', old.accountId);
    return Store.transact(() => {
      ensure(
        transitions[old.status]?.includes('replaced'),
        'El estado actual no permite reemplazo.'
      );
      const before = clone(old);
      transitionRaw(old, 'replaced', reason, { replacement: true, bankConfirmed });
      const next = issueRaw({
        ...input,
        beneficiaryId: old.beneficiaryId,
        amount: old.amount,
        concept: old.concept,
        issueDate: today(),
        dueDate: input.dueDate || old.dueDate,
        duplicateAcknowledged: true,
        duplicateReason: 'Reemplazo de ' + old.number
      });
      ensure(next.currency === old.currency, 'El reemplazo debe conservar la moneda.');
      next.replacesId = old.id;
      next.orderId = old.orderId || '';
      next.reference = old.reference || '';
      next.invoices = old.invoices || '';
      next.costCenter = old.costCenter || '';
      next.category = old.category || '';
      old.replacedById = next.id;
      for (const a of state.allocations.filter((a) => a.checkId === old.id)) {
        state.allocations.push({ ...a, id: uid('allocation'), checkId: next.id });
      }
      audit(
        'Reemplazo de cheque',
        'checks',
        id,
        before,
        { original: old, replacement: next },
        reason
      );
      return next;
    });
  },
  movement(input) {
    Auth.require('manage', input.accountId);
    return Store.transact(() => {
      const a = activeAccount(input.accountId);
      ensure(
        Number.isSafeInteger(input.amount) &&
          input.amount > 0 &&
          validDate(input.date) &&
          input.reason?.trim(),
        'Movimiento inválido; importe, fecha y justificación son obligatorios.'
      );
      checkPeriod(a.id, input.date);
      ensure(
        [
          'credit',
          'debit',
          'deposit',
          'transfer',
          'adjustment_credit',
          'adjustment_debit'
        ].includes(input.type),
        'Tipo de movimiento inválido.'
      );
      const debit = ['debit', 'transfer', 'adjustment_debit'].includes(input.type);
      const t = {
        ...clone(input),
        id: uid('tx'),
        currency: a.currency,
        amount: debit ? -input.amount : input.amount,
        planned: !!input.planned
      };
      if (input.type === 'transfer') {
        const target = activeAccount(input.toAccountId);
        Auth.require('manage', target.id);
        ensure(
          target.id !== a.id && target.currency === a.currency,
          'Las transferencias requieren cuentas distintas de la misma moneda. Registre la conversión por separado.'
        );
        checkPeriod(target.id, input.date);
        const link = uid('transfer');
        t.transferId = link;
        state.transactions.push({
          ...t,
          id: uid('tx'),
          accountId: target.id,
          amount: input.amount,
          transferId: link,
          type: 'transfer_in'
        });
      }
      state.transactions.push(t);
      audit(
        t.planned ? 'Movimiento previsto' : 'Movimiento bancario',
        'accounts',
        a.id,
        null,
        t,
        input.reason
      );
      return t;
    });
  },
  receive(input) {
    Auth.require('manage', input.accountId);
    return Store.transact(() => {
      const a = activeAccount(input.accountId);
      find('banks', input.bankId);
      ensure(
        input.drawer?.trim() && input.number?.trim() && input.custody?.trim(),
        'Librador, número y custodia son obligatorios.'
      );
      ensure(
        Number.isSafeInteger(input.amount) &&
          input.amount > 0 &&
          validDate(input.issueDate) &&
          validDate(input.dueDate) &&
          input.dueDate >= input.issueDate,
        'Importe o fechas inválidas.'
      );
      ensure(
        !state.received.some(
          (c) =>
            c.bankId === input.bankId &&
            c.originAccount === input.originAccount &&
            c.number === input.number
        ),
        'Cheque de tercero duplicado.'
      );
      const c = {
        ...clone(input),
        id: uid('received'),
        currency: a.currency,
        status: 'received',
        receivedDate: today()
      };
      state.received.push(c);
      history(c, null, 'received', 'Recepción en custodia');
      audit('Recepción de tercero', 'received', c.id, null, c, 'Registro de recepción');
      return c;
    });
  },
  receivedTransition(id, to, reason, opts = {}) {
    const c = find('received', id);
    Auth.require(to === 'reconciled' ? 'reconcile' : 'manage', c.accountId);
    return Store.transact(() => {
      ensure(
        reason?.trim() && receivedTransitions[c.status]?.includes(to),
        'Transición o motivo inválido.'
      );
      ensure(to !== 'reconciled', 'Utilice la conciliación bancaria.');
      if (to === 'endorsed')
        ensure(opts.recipient?.trim(), 'Indique el tercero receptor del endoso.');
      const before = clone(c);
      if (['paid', 'recovered'].includes(to)) {
        ensure(
          !state.transactions.some((t) => t.receivedId === id),
          'El crédito ya fue registrado.'
        );
        checkPeriod(c.accountId, today());
        state.transactions.push({
          id: uid('tx'),
          accountId: c.accountId,
          currency: c.currency,
          receivedId: id,
          amount: c.amount,
          date: today(),
          reason: to === 'recovered' ? 'Recuperación de deuda' : 'Cobro cheque recibido',
          type: 'received_credit',
          planned: false
        });
        c.debitDate = today();
      }
      c.status = to;
      c.recipient = opts.recipient || c.recipient;
      c.updatedAt = new Date().toISOString();
      history(c, before.status, to, reason, {
        observations: opts.observations || '',
        document: opts.document || '',
        recipient: opts.recipient || ''
      });
      audit('Cheque recibido · ' + statusLabels[to], 'received', id, before, c, reason);
      return c;
    });
  },
  statement(input) {
    Auth.require('reconcile', input.accountId);
    return Store.transact(() => this.statementRaw(input));
  },
  statementRaw(input) {
    Auth.require('reconcile', input.accountId);
    const a = activeAccount(input.accountId);
    ensure(
      Number.isSafeInteger(input.amount) &&
        input.amount !== 0 &&
        validDate(input.date) &&
        input.reference?.trim(),
      'Movimiento de extracto inválido.'
    );
    checkPeriod(a.id, input.date);
    ensure(
      !state.statements.some((s) => s.accountId === a.id && s.reference === input.reference),
      'Referencia bancaria duplicada.'
    );
    const s = {
      ...clone(input),
      id: uid('statement'),
      currency: a.currency,
      bankBalance: input.bankBalance ?? null
    };
    state.statements.push(s);
    audit('Alta de extracto', 'statements', s.id, null, s, 'Registro de información bancaria');
    return s;
  },
  importStatement(accountId, rows) {
    Auth.require('reconcile', accountId);
    return Store.transact(() => rows.map((r) => this.statementRaw({ ...r, accountId })));
  },
  reconcile(transactionId, statementId, reason) {
    const t = find('transactions', transactionId),
      s = find('statements', statementId);
    Auth.require('reconcile', t.accountId);
    return Store.transact(() => {
      ensure(reason?.trim(), 'Indique el fundamento de conciliación.');
      checkPeriod(t.accountId, t.date);
      checkPeriod(s.accountId, s.date);
      ensure(
        !t.planned &&
          t.accountId === s.accountId &&
          t.currency === s.currency &&
          t.amount === s.amount,
        'No coinciden cuenta, moneda, dirección o importe.'
      );
      ensure(
        !state.reconciliations.some(
          (r) => r.active && (r.transactionId === t.id || r.statementId === s.id)
        ),
        'Uno de los movimientos ya está conciliado.'
      );
      const r = {
        id: uid('reconciliation'),
        transactionId,
        statementId,
        accountId: t.accountId,
        date: today(),
        at: new Date().toISOString(),
        userId: Store.user().id,
        active: true,
        reason
      };
      state.reconciliations.push(r);
      if (t.checkId) {
        const c = find('checks', t.checkId);
        transitionRaw(c, 'reconciled', reason, { reconciliation: true });
      }
      if (t.receivedId) {
        const c = find('received', t.receivedId);
        ensure(
          ['paid', 'recovered'].includes(c.status),
          'El cheque recibido debe estar cobrado o recuperado.'
        );
        r.previousReceivedStatus = c.status;
        const previous = c.status;
        c.status = 'reconciled';
        history(c, previous, 'reconciled', reason);
      }
      audit('Conciliación confirmada', 'reconciliations', r.id, null, r, reason);
      return r;
    });
  },
  reverseReconciliation(id, reason) {
    const r = find('reconciliations', id);
    Auth.require('reconcile', r.accountId);
    return Store.transact(() => {
      ensure(r.active && reason?.trim(), 'Conciliación inactiva o falta motivo.');
      const t = find('transactions', r.transactionId),
        s = find('statements', r.statementId);
      checkPeriod(t.accountId, t.date);
      checkPeriod(s.accountId, s.date);
      const before = clone(r);
      r.active = false;
      r.reversedAt = new Date().toISOString();
      r.reversalReason = reason;
      const c = t.checkId
        ? find('checks', t.checkId)
        : t.receivedId
          ? find('received', t.receivedId)
          : null;
      if (c) {
        const previous = r.previousReceivedStatus || 'paid';
        c.status = previous;
        history(c, 'reconciled', previous, 'Reversión: ' + reason);
      }
      audit('Reversión de conciliación', 'reconciliations', id, before, r, reason);
      return r;
    });
  },
  closePeriod(accountId, month, reason) {
    Auth.require('reconcile', accountId);
    return Store.transact(() => {
      ensure(
        /^\d{4}-(0[1-9]|1[0-2])$/.test(month) && month <= today().slice(0, 7),
        'Período inválido o futuro.'
      );
      ensure(
        !state.closedPeriods.some((p) => p.accountId === accountId && p.month === month),
        'El período ya está cerrado.'
      );
      const tx = state.transactions.filter(
        (t) => t.accountId === accountId && !t.planned && t.date.startsWith(month)
      );
      const st = state.statements.filter(
        (s) => s.accountId === accountId && s.date.startsWith(month)
      );
      ensure(
        [
          ...tx.map((t) => state.reconciliations.some((r) => r.active && r.transactionId === t.id)),
          ...st.map((s) => state.reconciliations.some((r) => r.active && r.statementId === s.id))
        ].every(Boolean),
        'Hay movimientos sin conciliar en el período.'
      );
      const p = { id: uid('period'), accountId, month, date: today(), reason };
      state.closedPeriods.push(p);
      audit('Cierre de período', 'accounts', accountId, null, p, reason);
      return p;
    });
  },
  configure(config) {
    Auth.require('config');
    return Store.transact(() => {
      const before = clone(state.config);
      state.config = { ...state.config, ...clone(config) };
      audit(
        'Configuración',
        'configuration',
        'system',
        before,
        state.config,
        'Cambio de parámetros'
      );
      return state.config;
    });
  },
  template(data) {
    Auth.require('config');
    return Store.transact(() => {
      ensure(
        data.width >= 100 && data.width <= 300 && data.height >= 50 && data.height <= 180,
        'Dimensiones fuera de rango.'
      );
      for (const f of data.fields)
        ensure(
          f.x >= 0 &&
            f.y >= 0 &&
            f.x < data.width &&
            f.y < data.height &&
            f.size >= 6 &&
            f.size <= 24,
          'Posición o tamaño de campo inválido.'
        );
      const old = state.templates.find((t) => t.bankId === data.bankId);
      const next = { ...clone(data), id: old?.id || uid('template') };
      if (old) Object.assign(old, next);
      else state.templates.push(next);
      audit('Plantilla de impresión', 'templates', next.id, null, next, 'Diseño de impresión');
      return next;
    });
  },
  attachment(entityId, file) {
    const c = state.checks.find((c) => c.id === entityId) || find('received', entityId);
    Auth.require('manage', c.accountId);
    return Store.transact(() => {
      const a = {
        ...file,
        id: uid('attachment'),
        entityId,
        at: new Date().toISOString(),
        userId: Store.user().id
      };
      state.attachments.push(a);
      audit(
        'Adjuntar documento',
        'attachments',
        a.id,
        null,
        { name: a.name, entityId },
        'Respaldo documental'
      );
      return a;
    });
  },
  importBackup(data) {
    Auth.require('config');
    Domain.validate(data);
    return Store.transact(() => {
      const previousAudit = clone(state.audit),
        revision = state.revision;
      state = clone(data);
      state.revision = revision;
      state.audit = [...previousAudit, ...state.audit.map((a) => ({ ...a, id: uid('imported') }))];
      if (!state.users.some((u) => u.id === sessionUser))
        sessionUser = state.users.find((u) => u.role === 'Administrador').id;
      audit(
        'Importación de respaldo',
        'system',
        'backup',
        null,
        { records: state.checks.length },
        'Restauración explícita de respaldo JSON'
      );
      return true;
    });
  },
  reset(demo) {
    Auth.require('config');
    return Store.transact(
      () => {
        const revision = state.revision,
          logs = state.audit;
        state = demo ? seedState() : emptyState();
        state.revision = revision;
        state.audit = [...logs, ...state.audit];
        sessionUser = 'admin';
        audit(
          demo ? 'Restaurar demostración' : 'Comenzar desde cero',
          'system',
          'data',
          null,
          { demo },
          'Acción confirmada por administrador'
        );
        return true;
      },
      { recover: true }
    );
  }
};
function seedState() {
  const s = emptyState();
  s.demo = true;
  const now = today();
  s.banks = [
    {
      id: 'b1',
      name: 'Banco del Litoral',
      code: 'LIT',
      status: 'active',
      contact: 'tesoreria@litoral.example',
      phone: '021 000 101',
      color: '#2d685b',
      background: '#e8f1eb',
      observations: 'Entidad ficticia de demostración'
    },
    {
      id: 'b2',
      name: 'Banco Horizonte',
      code: 'HOR',
      status: 'active',
      contact: 'contacto@horizonte.example',
      phone: '021 000 202',
      color: '#505d99',
      background: '#ececf8'
    },
    {
      id: 'b3',
      name: 'Banco Capital',
      code: 'CAP',
      status: 'active',
      contact: 'empresas@capital.example',
      color: '#a66e35',
      background: '#f7eedf'
    }
  ];
  s.accounts = [
    {
      id: 'a1',
      bankId: 'b1',
      holder: 'Comercial Franco S.A. (Demo)',
      document: '80000001-0',
      number: '001-104028-9',
      alias: 'Operativa principal',
      currency: 'PYG',
      type: 'Corriente',
      initial: 395000000,
      overdraft: 15000000,
      status: 'active',
      branch: 'Casa matriz',
      openedDate: addDays(now, -365)
    },
    {
      id: 'a2',
      bankId: 'b2',
      holder: 'Comercial Franco S.A. (Demo)',
      document: '80000001-0',
      number: '002-882160-1',
      alias: 'Proveedores',
      currency: 'PYG',
      type: 'Corriente',
      initial: 245000000,
      overdraft: 0,
      status: 'active',
      branch: 'Villa Morra',
      openedDate: addDays(now, -300)
    },
    {
      id: 'a3',
      bankId: 'b3',
      holder: 'Comercial Franco S.A. (Demo)',
      document: '80000001-0',
      number: '003-554190-2',
      alias: 'Reserva de tesorería',
      currency: 'PYG',
      type: 'Corriente',
      initial: 172500000,
      overdraft: 0,
      status: 'active'
    },
    {
      id: 'a4',
      bankId: 'b1',
      holder: 'Comercial Franco S.A. (Demo)',
      document: '80000001-0',
      number: '001-104029-7',
      alias: 'Comercio exterior',
      currency: 'USD',
      type: 'Corriente',
      initial: 4250000,
      overdraft: 0,
      status: 'active'
    }
  ];
  s.beneficiaries = [
    {
      id: 'p1',
      name: 'Distribuidora Itapúa S.R.L.',
      document: '80010001-1',
      type: 'Proveedor',
      email: 'pagos@itapua.example',
      phone: '071 000 101'
    },
    {
      id: 'p2',
      name: 'Logística del Sur S.A.',
      document: '80010002-2',
      type: 'Proveedor',
      email: 'cobros@logsur.example'
    },
    { id: 'p3', name: 'Insumos Guaraní S.A.', document: '80010003-3', type: 'Proveedor' },
    { id: 'p4', name: 'María Fernanda Ruiz', document: '4000001', type: 'Empleado' },
    { id: 'p5', name: 'Servicios Ñandutí S.R.L.', document: '80010005-5', type: 'Proveedor' },
    { id: 'p6', name: 'Comercial San Lorenzo', document: '80010006-6', type: 'Cliente' }
  ];
  s.costCenters = [
    { id: 'cc1', name: 'Administración' },
    { id: 'cc2', name: 'Operaciones' },
    { id: 'cc3', name: 'Comercial' }
  ];
  const books = [
    ['bk1', 'a1', '000101', '000150', 'A', 'CHQ-2026-001', 'active'],
    ['bk2', 'a2', '000201', '000250', 'B', 'CHQ-2026-002', 'active'],
    ['bk3', 'a3', '000301', '000325', 'A', 'CHQ-2026-003', 'active'],
    ['bk4', 'a1', '000001', '000010', 'A', 'CHQ-2026-004', 'active'],
    ['bk5', 'a4', '000501', '000520', 'USD', 'CHQ-2026-005', 'active']
  ];
  let n = 0;
  for (const [id, accountId, start, end, series, code, status] of books) {
    s.books.push({
      id,
      accountId,
      start,
      end,
      series,
      code,
      status,
      responsible: 'Diego Benítez',
      location: 'Caja fuerte · Tesorería',
      type: 'Diferido',
      requestDate: addDays(now, -45),
      receivedDate: addDays(now, -30),
      enabledDate: addDays(now, -28),
      observations: 'Numeración ficticia'
    });
    for (let i = Number(start); i <= Number(end); i++) {
      n++;
      const a = s.accounts.find((a) => a.id === accountId);
      const c = {
        id: 'c' + n,
        bookId: id,
        accountId,
        number: String(i).padStart(6, '0'),
        series,
        currency: a.currency,
        status: 'available',
        amount: 0,
        beneficiaryId: null,
        createdAt: addDays(now, -30) + 'T10:00:00.000Z'
      };
      s.checks.push(c);
      s.history.push({
        id: 'h' + n,
        checkId: c.id,
        at: c.createdAt,
        userId: 'admin',
        from: null,
        to: 'available',
        reason: 'Recepción de chequera · demostración'
      });
    }
  }
  const seeded = [
    ['pending', 8500000, 2],
    ['delivered', 12800000, 3],
    ['issued', 5250000, 5],
    ['signed', 18400000, 7],
    ['presented', 7200000, 1],
    ['paid', 14500000, -3],
    ['pending', 35000000, 8],
    ['delivered', 6200000, 10],
    ['void', 0, 0],
    ['rejected', 9800000, -2],
    ['lost', 4500000, 12],
    ['approved', 3750000, 14],
    ['delivered', 21000000, 18],
    ['paid', 11200000, -5],
    ['blocked', 0, 0],
    ['delivered', 5600000, 22]
  ];
  const applyDemo = (c, st, amount, offset, i) => {
    Object.assign(c, {
      status: st,
      amount,
      beneficiaryId: amount ? s.beneficiaries[i % 5].id : null,
      issueDate: addDays(now, Math.min(-10 - i, offset - 5)),
      dueDate: addDays(now, offset),
      issuerId: 'treasury',
      concept: [
        'Reposición de mercadería',
        'Servicios de distribución',
        'Insumos y materiales',
        'Liquidación de haberes',
        'Servicios profesionales'
      ][i % 5],
      reference: 'FAC-001-001-' + String(230 + i).padStart(7, '0'),
      costCenter: 'Operaciones',
      category: 'Proveedores',
      words: Money.words(amount, c.currency),
      observations: 'Operación ficticia de demostración',
      approvalReady: !['pending', 'preparing'].includes(st),
      signers: ['signer']
    });
    const path = [
      'preparing',
      'pending',
      ...(!['pending', 'preparing'].includes(st) ? ['approved', 'issued'] : [])
    ];
    if (!path.includes(st)) path.push(st);
    let prev = 'available';
    for (let p = 0; p < path.length; p++) {
      const next = path[p];
      s.history.push({
        id: uid('hist'),
        checkId: c.id,
        from: prev,
        to: next,
        at: addDays(now, -9 - i) + 'T' + String(10 + p).padStart(2, '0') + ':00:00.000Z',
        userId: next === 'approved' ? 'approver' : 'treasury',
        reason: 'Escenario de demostración'
      });
      prev = next;
    }
    if (['paid', 'reconciled'].includes(st)) {
      c.debitDate = addDays(now, offset);
      s.transactions.push({
        id: 'tx_' + c.id,
        accountId: c.accountId,
        currency: c.currency,
        checkId: c.id,
        amount: -amount,
        date: c.debitDate,
        type: 'check_debit',
        reason: 'Débito cheque ' + c.number,
        planned: false
      });
    }
    if (st === 'approved')
      s.approvals.push({
        id: uid('approval'),
        checkId: c.id,
        userId: 'approver',
        at: new Date().toISOString(),
        reason: 'Demo revisada'
      });
  };
  seeded.forEach((x, i) => applyDemo(s.checks[i], ...x, i));
  seeded
    .slice(0, 9)
    .forEach((x, i) =>
      applyDemo(s.checks[50 + i], x[0], Math.floor(x[1] / 10) * 7, x[2] + 1, i + 2)
    );
  for (let i = 0; i < 10; i++)
    applyDemo(s.checks[125 + i], 'paid', 1200000 + i * 100000, -18 + i, i);
  for (let i = 0; i < 4; i++)
    applyDemo(
      s.checks[135 + i],
      ['pending', 'delivered', 'paid', 'rejected'][i],
      120000 + i * 45000,
      4 + i * 3,
      i
    );
  s.orders = [
    {
      id: 'o1',
      reference: 'OP-2026-0042',
      beneficiaryId: 'p1',
      amount: 24000000,
      currency: 'PYG',
      dueDate: addDays(now, 4),
      concept: 'Compra de mercadería · lote 42',
      status: 'pending',
      invoiceIds: ['i1']
    },
    {
      id: 'o2',
      reference: 'OP-2026-0043',
      beneficiaryId: 'p2',
      amount: 7500000,
      currency: 'PYG',
      dueDate: addDays(now, 8),
      concept: 'Distribución mensual',
      status: 'pending',
      invoiceIds: ['i2']
    }
  ];
  s.invoices = [
    {
      id: 'i1',
      reference: '001-001-0002042',
      beneficiaryId: 'p1',
      amount: 24000000,
      currency: 'PYG'
    },
    {
      id: 'i2',
      reference: '001-002-0000631',
      beneficiaryId: 'p2',
      amount: 7500000,
      currency: 'PYG'
    }
  ];
  s.received = [
    {
      id: 'r1',
      number: '002541',
      bankId: 'b2',
      accountId: 'a1',
      originAccount: '001-840001',
      drawer: 'Comercial San Lorenzo',
      client: 'Comercial San Lorenzo',
      document: '80010006-6',
      amount: 18500000,
      currency: 'PYG',
      issueDate: addDays(now, -8),
      dueDate: addDays(now, 3),
      receivedDate: addDays(now, -7),
      custody: 'Caja fuerte · sobre R-01',
      status: 'received',
      invoices: '001-001-0000301',
      concept: 'Cobro de venta mayorista'
    },
    {
      id: 'r2',
      number: '008922',
      bankId: 'b3',
      accountId: 'a2',
      originAccount: '002-000777',
      drawer: 'Mercado Regional S.A.',
      client: 'Mercado Regional',
      amount: 12750000,
      currency: 'PYG',
      issueDate: addDays(now, -5),
      dueDate: addDays(now, 10),
      receivedDate: addDays(now, -4),
      custody: 'Banco · boleta DEMO-001',
      status: 'deposited'
    },
    {
      id: 'r3',
      number: '009481',
      bankId: 'b1',
      accountId: 'a1',
      drawer: 'Servicios Regionales',
      amount: 3200000,
      currency: 'PYG',
      issueDate: addDays(now, -18),
      dueDate: addDays(now, -2),
      receivedDate: addDays(now, -16),
      custody: 'Tesorería · rechazados',
      status: 'rejected'
    }
  ];
  for (const c of s.received)
    s.history.push({
      id: uid('hist'),
      checkId: c.id,
      from: null,
      to: c.status,
      userId: 'treasury',
      at: c.receivedDate + 'T11:00:00.000Z',
      reason: 'Recepción de demostración'
    });
  s.transactions.push(
    {
      id: 'tx_deposit1',
      accountId: 'a1',
      currency: 'PYG',
      amount: 45000000,
      date: addDays(now, -2),
      type: 'deposit',
      reason: 'Cobranza del día · demostración',
      planned: false
    },
    {
      id: 'tx_planned1',
      accountId: 'a2',
      currency: 'PYG',
      amount: 22000000,
      date: addDays(now, 16),
      type: 'credit',
      reason: 'Cobranza comercial prevista',
      planned: true
    }
  );
  const t = s.transactions[0];
  s.statements.push(
    {
      id: 'st1',
      accountId: t.accountId,
      currency: t.currency,
      amount: t.amount,
      date: t.date,
      reference: 'EXT-DEMO-001',
      description: 'Débito cheque ' + s.checks.find((c) => c.id === t.checkId).number,
      bankBalance: Money.sum([s.accounts.find((a) => a.id === t.accountId).initial, t.amount])
    },
    {
      id: 'st2',
      accountId: 'a1',
      currency: 'PYG',
      amount: 45000000,
      date: addDays(now, -2),
      reference: 'EXT-DEMO-002',
      description: 'Depósito de caja',
      bankBalance: null
    },
    {
      id: 'st3',
      accountId: 'a2',
      currency: 'PYG',
      amount: -150000,
      date: addDays(now, -1),
      reference: 'EXT-DEMO-003',
      description: 'Comisión bancaria sin registrar',
      bankBalance: null
    }
  );
  s.reconciliations.push({
    id: 'rec1',
    transactionId: t.id,
    statementId: 'st1',
    accountId: t.accountId,
    date: today(),
    at: new Date().toISOString(),
    userId: 'accountant',
    active: true,
    reason: 'Importe y número verificados · demo'
  });
  const paid = s.checks.find((c) => c.id === t.checkId);
  paid.status = 'reconciled';
  s.history.push({
    id: uid('hist'),
    checkId: paid.id,
    from: 'paid',
    to: 'reconciled',
    at: new Date().toISOString(),
    userId: 'accountant',
    reason: 'Conciliación demo'
  });
  s.exchangeRates = [
    {
      id: 'fx1',
      from: 'USD',
      to: 'PYG',
      numerator: 7500,
      denominator: 1,
      date: now,
      observations: 'Referencia ficticia; no aplicada a los totales'
    }
  ];
  s.templates = s.banks.map((b) => ({
    id: 'tpl_' + b.id,
    bankId: b.id,
    width: 180,
    height: 80,
    font: 'Arial',
    dateFormat: 'dd/mm/yyyy',
    fields: [
      { key: 'date', x: 135, y: 12, size: 10, align: 'left' },
      { key: 'beneficiary', x: 24, y: 28, size: 11, align: 'left' },
      { key: 'amount', x: 135, y: 28, size: 11, align: 'left' },
      { key: 'words', x: 24, y: 40, size: 10, align: 'left' }
    ]
  }));
  for (const c of s.checks.filter((c) => c.amount > 0).slice(0, 12))
    s.audit.push({
      id: uid('log'),
      at: c.issueDate + 'T14:30:00.000Z',
      userId: 'treasury',
      user: 'Diego Benítez',
      operation: 'Emisión de demostración',
      entity: 'checks',
      entityId: c.id,
      before: { status: 'available' },
      after: { status: c.status, amount: c.amount },
      reason: c.concept,
      result: 'Correcto'
    });
  return s;
}

/* Additional service methods share the same authorization and atomic repository boundary. */
Object.assign(Services, {
  regularizeStatement(id, reason) {
    const st = find('statements', id);
    Auth.require('manage', st.accountId);
    return Store.transact(() => {
      ensure(
        !state.reconciliations.some((r) => r.active && r.statementId === id),
        'El extracto ya esta conciliado y no admite otro ajuste.'
      );
      ensure(reason?.trim(), 'La justificación es obligatoria.');
      ensure(
        !state.transactions.some(
          (t) =>
            t.statementOriginId === id ||
            (t.accountId === st.accountId && t.reference === st.reference && !t.planned)
        ),
        'Ya existe un movimiento registrado para esta referencia bancaria.'
      );
      checkPeriod(st.accountId, st.date);
      const t = {
        id: uid('tx'),
        accountId: st.accountId,
        currency: st.currency,
        amount: st.amount,
        date: st.date,
        type: st.amount < 0 ? 'adjustment_debit' : 'adjustment_credit',
        reason,
        reference: st.reference,
        statementOriginId: id,
        planned: false
      };
      state.transactions.push(t);
      audit('Regularizar diferencia bancaria', 'accounts', st.accountId, null, t, reason);
      return t;
    });
  },
  realize(id, reason) {
    const tx = find('transactions', id);
    Auth.require('manage', tx.accountId);
    return Store.transact(() => {
      ensure(tx.planned && reason?.trim(), 'Movimiento ya efectivo o falta motivo.');
      checkPeriod(tx.accountId, today());
      const related = tx.transferId
        ? state.transactions.filter((t) => t.transferId === tx.transferId)
        : [tx];
      for (const t of related) {
        Auth.require('manage', t.accountId);
        checkPeriod(t.accountId, today());
        const before = clone(t);
        t.planned = false;
        t.date = today();
        audit('Efectivizar movimiento', 'accounts', t.accountId, before, t, reason);
      }
      return tx;
    });
  },
  updateUser(id, accounts, limit) {
    Auth.require('config');
    return Store.transact(() => {
      const u = find('users', id),
        before = clone(u);
      u.accounts = accounts;
      u.limit = limit;
      audit(
        'Permisos por usuario',
        'users',
        id,
        before,
        u,
        'Configuración de cuentas y límites de simulación'
      );
      return u;
    });
  },
  addRate(input) {
    Auth.require('config');
    return Store.transact(() => {
      ensure(
        currencies[input.from] &&
          currencies[input.to] &&
          input.from !== input.to &&
          Number.isSafeInteger(input.numerator) &&
          input.numerator > 0 &&
          Number.isSafeInteger(input.denominator) &&
          input.denominator > 0 &&
          validDate(input.date),
        'Tipo de cambio inválido.'
      );
      const rate = { ...input, id: uid('rate') };
      state.exchangeRates.push(rate);
      audit('Tipo de cambio', 'exchangeRates', rate.id, null, rate, 'Registro explícito de tasa');
      return rate;
    });
  },
  convert(amount, rateId) {
    const r = find('exchangeRates', rateId);
    ensure(Number.isSafeInteger(amount) && amount >= 0, 'Importe inválido.');
    const n = BigInt(amount) * BigInt(r.numerator) * 10n ** BigInt(currencies[r.to].digits);
    const d = BigInt(r.denominator) * 10n ** BigInt(currencies[r.from].digits);
    const result = (n + d / 2n) / d;
    ensure(result <= BigInt(Number.MAX_SAFE_INTEGER), 'Conversión fuera de precisión.');
    return {
      amount: Number(result),
      currency: r.to,
      rateId,
      rounding: 'Al entero menor más próximo, mitad hacia arriba',
      remainder: (n % d).toString()
    };
  }
});
function validateReferences(s) {
  const lookup = (table, id) => s[table].find((x) => x.id === id);
  const unique = (rows, key, label) => {
    const keys = new Set();
    for (const row of rows) {
      const k = key(row);
      ensure(!keys.has(k), 'Duplicado en ' + label + '.');
      keys.add(k);
    }
  };
  const text = (v) => typeof v === 'string' && v.trim().length > 0;
  for (const b of s.banks)
    ensure(
      text(b.name) &&
        text(b.code) &&
        ['active', 'inactive'].includes(b.status) &&
        (!b.logo ||
          (typeof b.logo === 'string' &&
            /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(b.logo) &&
            b.logo.length < 300000)),
      'Datos de entidad bancaria inválidos.'
    );
  for (const a of s.accounts)
    ensure(
      text(a.holder) && text(a.number) && text(a.alias) && Object.hasOwn(currencies, a.currency),
      'Datos de cuenta inválidos.'
    );
  for (const b of s.beneficiaries)
    ensure(text(b.name) && text(b.document), 'Datos de beneficiario inválidos.');
  for (const u of s.users)
    ensure(Object.hasOwn(roles, u.role) && text(u.name), 'Perfil de usuario inválido.');
  for (const c of s.checks)
    ensure(Object.hasOwn(transitions, c.status), 'Estado de cheque desconocido.');
  for (const c of s.received)
    ensure(
      Object.hasOwn(receivedTransitions, c.status) && text(c.drawer) && text(c.custody),
      'Datos de cheque de tercero inválidos.'
    );
  if (s.config.homeWidgets !== undefined)
    ensure(
      Array.isArray(s.config.homeWidgets) &&
        s.config.homeWidgets.length > 0 &&
        s.config.homeWidgets.every((x) =>
          ['balance', 'committed', 'projected', 'available'].includes(x)
        ),
      'Indicadores de dashboard inválidos.'
    );
  if (s.config.checkRules !== undefined) {
    ensure(Array.isArray(s.config.checkRules), 'Reglas por tipo inválidas.');
    unique(s.config.checkRules, (r) => r.type, 'reglas por tipo');
    for (const r of s.config.checkRules)
      ensure(
        ['Diferido', 'A la vista', 'Otro parametrizado'].includes(r.type) &&
          [r.minDays, r.maxDays, r.expiryDays].every(
            (n) => Number.isInteger(n) && n >= 0 && n <= 3650
          ) &&
          (!r.maxDays || r.maxDays >= r.minDays),
        'Plazos por tipo de cheque inválidos.'
      );
  }
  for (const t of s.transactions)
    if (t.statementOriginId) {
      const source = lookup('statements', t.statementOriginId);
      ensure(
        source &&
          source.accountId === t.accountId &&
          source.currency === t.currency &&
          source.amount === t.amount,
        'Origen de ajuste bancario inconsistente.'
      );
      ensure(
        s.transactions.filter((x) => x.statementOriginId === t.statementOriginId).length === 1,
        'Ajuste bancario duplicado.'
      );
    }
  unique(
    s.received,
    (c) => [c.bankId, c.originAccount || '', c.number].join('|'),
    'cheques recibidos'
  );
  unique(s.statements, (t) => t.accountId + '|' + t.reference, 'extractos bancarios');
  unique(s.banks, (b) => String(b.code).toLowerCase(), 'códigos bancarios');
  unique(s.accounts, (a) => [a.bankId, a.currency, a.number].join('|'), 'cuentas bancarias');
  unique(
    s.beneficiaries,
    (b) => String(b.document).replace(/\W/g, '').toLowerCase(),
    'documentos de beneficiarios'
  );
  unique(s.closedPeriods, (p) => p.accountId + '|' + p.month, 'períodos cerrados');
  for (const a of s.allocations) {
    const c = lookup('checks', a.checkId),
      o = lookup('orders', a.orderId);
    ensure(
      c.beneficiaryId === o.beneficiaryId && c.currency === o.currency && a.amount === c.amount,
      'Aplicación de pago inconsistente.'
    );
    ensure(
      !s.allocations.some(
        (x) => x.id !== a.id && x.checkId === a.checkId && x.orderId === a.orderId
      ),
      'Aplicación de pago duplicada.'
    );
  }
  for (const o of s.orders) {
    const total = Money.sum(
      s.allocations
        .filter(
          (a) =>
            a.orderId === o.id && !['void', 'replaced'].includes(lookup('checks', a.checkId).status)
        )
        .map((a) => a.amount)
    );
    ensure(total <= o.amount, 'La orden de pago tiene cobertura superior al importe.');
    for (const id of o.invoiceIds || [])
      ensure(
        lookup('invoices', id)?.beneficiaryId === o.beneficiaryId &&
          lookup('invoices', id)?.currency === o.currency,
        'Factura asociada incompatible.'
      );
  }
  for (const b of s.books) {
    ensure(b.series?.trim(), 'Serie de chequera vacía.');
    for (const f of ['requestDate', 'receivedDate', 'enabledDate'])
      ensure(!b[f] || validDate(b[f]), 'Fecha de chequera inválida.');
    if (b.requestDate && b.receivedDate)
      ensure(b.receivedDate >= b.requestDate, 'La recepción no puede preceder a la solicitud.');
    if (b.receivedDate && b.enabledDate)
      ensure(b.enabledDate >= b.receivedDate, 'La habilitación no puede preceder a la recepción.');
  }
  for (const t of s.transactions) {
    ensure(typeof t.planned === 'boolean', 'Clasificación efectivo/previsto inválida.');
    ensure(!t.checkId || !t.receivedId, 'Movimiento enlazado simultáneamente a dos instrumentos.');
    if (t.transferId) {
      const pair = s.transactions.filter((x) => x.transferId === t.transferId);
      ensure(
        pair.length === 2 &&
          pair[0].accountId !== pair[1].accountId &&
          pair[0].currency === pair[1].currency &&
          pair[0].planned === pair[1].planned &&
          Money.sum(pair.map((x) => x.amount)) === 0,
        'Transferencia inconsistente.'
      );
    }
  }
  for (const t of s.templates) {
    ensure(
      lookup('banks', t.bankId) &&
        Number.isFinite(t.width) &&
        t.width >= 100 &&
        t.width <= 300 &&
        Number.isFinite(t.height) &&
        t.height >= 50 &&
        t.height <= 180 &&
        ['Arial', 'Georgia', 'Courier New'].includes(t.font) &&
        Array.isArray(t.fields) &&
        t.fields.length === 4,
      'Plantilla de impresión inválida.'
    );
    unique(t.fields, (f) => f.key, 'campos de impresión');
    for (const f of t.fields)
      ensure(
        ['date', 'beneficiary', 'amount', 'words'].includes(f.key) &&
          Number.isFinite(f.x) &&
          f.x >= 0 &&
          f.x < t.width &&
          Number.isFinite(f.y) &&
          f.y >= 0 &&
          f.y < t.height &&
          Number.isFinite(f.size) &&
          f.size >= 6 &&
          f.size <= 24 &&
          ['left', 'center', 'right'].includes(f.align),
        'Campo de impresión inválido.'
      );
  }
  for (const c of s.checks)
    if (c.amount > 0) ensure(c.dueDate >= c.issueDate, 'Fecha de pago anterior a emisión.');
  for (const c of s.received)
    ensure(c.dueDate >= c.issueDate, 'Fecha de pago de tercero anterior a emisión.');
  for (const k of ['requireApproval', 'allowOverdraft', 'dashboardCharts'])
    ensure(typeof s.config[k] === 'boolean', 'Indicador de configuración inválido.');
  return true;
}
const baseValidate = Domain.validate;
Domain.validate = function (s) {
  baseValidate(s);
  validateReferences(s);
  const lookup = (t, id) => s[t].find((x) => x.id === id);
  for (const c of s.checks) {
    if (
      [
        'preparing',
        'pending',
        'approved',
        'issued',
        'signed',
        'delivered',
        'presented',
        'paid',
        'reconciled',
        'rejected',
        'expired',
        'replaced',
        'returned'
      ].includes(c.status)
    )
      ensure(c.amount > 0, 'El estado del cheque requiere un importe positivo.');
    if (c.amount > 0) ensure(lookup('users', c.issuerId), 'Cheque sin emisor válido.');
    if (c.status === 'replaced')
      ensure(
        lookup('checks', c.replacedById)?.replacesId === c.id,
        'Reemplazo sin vínculo recíproco.'
      );
    if (c.orderId)
      ensure(
        lookup('orders', c.orderId)?.beneficiaryId === c.beneficiaryId &&
          lookup('orders', c.orderId)?.currency === c.currency,
        'Orden de cheque inconsistente.'
      );
  }
  for (const t of s.transactions.filter((t) => !t.planned)) {
    if (t.checkId) {
      const c = lookup('checks', t.checkId);
      ensure(
        c &&
          ['paid', 'reconciled'].includes(c.status) &&
          t.accountId === c.accountId &&
          t.currency === c.currency &&
          t.amount === -c.amount,
        'Débito sin cheque cobrado consistente.'
      );
    }
    if (t.receivedId) {
      const c = lookup('received', t.receivedId);
      ensure(
        c &&
          ['paid', 'reconciled', 'recovered'].includes(c.status) &&
          t.accountId === c.accountId &&
          t.currency === c.currency &&
          t.amount === c.amount,
        'Crédito sin cheque recibido cobrado consistente.'
      );
    }
  }
  for (const a of s.approvals) {
    const c = lookup('checks', a.checkId);
    ensure(c.issuerId !== a.userId, 'Aprobación del propio emisor.');
    ensure(
      s.approvals.filter((x) => x.checkId === a.checkId && x.userId === a.userId).length === 1,
      'Aprobador duplicado.'
    );
  }
  for (const r of s.exchangeRates)
    ensure(
      currencies[r.from] &&
        currencies[r.to] &&
        r.from !== r.to &&
        Number.isSafeInteger(r.numerator) &&
        r.numerator > 0 &&
        Number.isSafeInteger(r.denominator) &&
        r.denominator > 0 &&
        validDate(r.date),
      'Tipo de cambio inválido.'
    );
  ensure(
    Number.isInteger(s.config.expiryDays) &&
      s.config.expiryDays >= 0 &&
      s.config.expiryDays <= 3650 &&
      Number.isInteger(s.config.lowBook) &&
      s.config.lowBook >= 0 &&
      s.config.lowBook <= 1000,
    'Parámetros de plazo o inventario inválidos.'
  );
  for (const log of s.audit)
    ensure(
      typeof log.operation === 'string' &&
        typeof log.reason === 'string' &&
        typeof log.at === 'string' &&
        !Number.isNaN(Date.parse(log.at)),
      'Evento de auditoría inválido.'
    );
  return true;
};

function parseCSV(text, requiredHeaders = ['date', 'amount', 'reference']) {
  ensure(text.length < 2000000, 'El CSV supera 2 MB.');
  text = text.replace(/^\uFEFF/, '');
  const first = text.split(/\r?\n/)[0],
    sep = first.includes(';') ? ';' : ',';
  let rows = [],
    row = [],
    cell = '',
    quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') {
      if (quoted && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else {
        ensure(quoted || !cell, 'Comillas CSV mal formadas.');
        quoted = !quoted;
      }
    } else if (ch === sep && !quoted) {
      row.push(cell);
      cell = '';
    } else if ((ch === '\n' || ch === '\r') && !quoted) {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell);
      if (row.some((x) => x.trim())) rows.push(row);
      row = [];
      cell = '';
    } else cell += ch;
  }
  ensure(!quoted, 'Comillas CSV sin cerrar.');
  if (cell || row.length) {
    row.push(cell);
    if (row.some((x) => x.trim())) rows.push(row);
  }
  ensure(
    rows.length >= 2 && rows.length <= 1001,
    'El CSV debe contener encabezado y de 1 a 1.000 filas.'
  );
  const headers = rows.shift().map((h) => h.trim());
  ensure(
    requiredHeaders.every((h) => headers.includes(h)),
    'Encabezados requeridos: ' + requiredHeaders.join(';')
  );
  return rows.map((r, i) => {
    ensure(r.length === headers.length, 'Columnas inconsistentes en fila ' + (i + 2));
    return Object.fromEntries(headers.map((h, k) => [h, r[k].trim()]));
  });
}
window.Treasury = {
  Domain,
  Services,
  Finance,
  Store,
  Money,
  Auth,
  Repository,
  StorageKey,
  seedState,
  parseCSV
};
