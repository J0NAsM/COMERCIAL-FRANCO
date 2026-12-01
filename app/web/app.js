'use strict';
// All business effects and permissions belong to the server. No operational data is persisted here.
let snapshot,
  page = 'dashboard',
  pending;
const $ = (selector) => document.querySelector(selector);
const escapeHTML = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
const money = (value) => new Intl.NumberFormat('es-PY').format(value ?? 0);
const operationKey = () =>
  crypto.randomUUID
    ? crypto.randomUUID()
    : [...crypto.getRandomValues(new Uint8Array(24))]
        .map((x) => x.toString(16).padStart(2, '0'))
        .join('');
const day = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Asuncion',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date());
const tell = (text, error = false) => {
  $('#message').textContent = text;
  $('#message').className = error ? 'error' : 'success';
};
async function request(path, options = {}) {
  const response = await fetch('/api/' + path, {
    credentials: 'same-origin',
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers }
  });
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(
      data.error?.message || data.error || data.message || 'No se pudo completar la operación.'
    );
    error.status = response.status;
    throw error;
  }
  return data;
}
async function load() {
  try {
    snapshot = await request('state');
  } catch (error) {
    if (error.status === 401) showLogin();
    throw error;
  }
  $('#login').hidden = true;
  $('#workspace').hidden = false;
  $('#refresh').hidden = $('#logout').hidden = false;
  $('#identity').textContent =
    `Alternativa ${snapshot.alternative} · ${snapshot.user.name || snapshot.user.username} · ${snapshot.user.role}`;
  render();
}
function showLogin() {
  snapshot = null;
  $('#workspace').hidden = true;
  $('#login').hidden = false;
  $('#refresh').hidden = $('#logout').hidden = true;
}
const business = () => snapshot.business;
const findName = (id) =>
  [...business().parties, ...business().products, ...business().cashes].find((x) => x.id === id)
    ?.name ||
  id ||
  '—';
const optionRows = (table, filter = () => true) =>
  business()
    [table].filter(filter)
    .map((x) => [x.id, x.name || x.reference || x.id]);
const selectField = (name, label, options, required = true) => ({ name, label, options, required });
const numberField = (name, label, min = 1, value = '') => ({
  name,
  label,
  type: 'number',
  min,
  value
});
const textField = (name, label, value = '') => ({ name, label, value });
const dateField = (name, label) => ({ name, label, type: 'date', value: day() });
function field(f) {
  const attrs = `name="${f.name}" ${f.required === false ? '' : 'required'}`;
  return `<label>${escapeHTML(f.label)}${f.options ? `<select ${attrs} ${f.multiple ? 'multiple' : ''}><option value="">Seleccionar…</option>${f.options.map(([v, l]) => `<option value="${escapeHTML(v)}">${escapeHTML(l)}</option>`).join('')}</select>` : `<input ${attrs} type="${f.type || 'text'}" value="${escapeHTML(f.value || '')}" ${f.type === 'number' ? `step="${f.step || 1}" min="${f.min ?? 1}"` : ''} ${f.type === 'password' ? 'autocomplete="new-password"' : ''}>`}</label>`;
}
function limitUnits(value, digits) {
  if (
    !new RegExp('^\\d+(?:\\.\\d{1,' + Math.max(1, digits) + '})?$').test(value) ||
    (!digits && value.includes('.'))
  )
    throw Error('Límite monetario inválido.');
  const [whole, decimal = ''] = value.split('.');
  const units = BigInt(whole) * 10n ** BigInt(digits) + BigInt(decimal.padEnd(digits, '0') || '0');
  if (units > BigInt(Number.MAX_SAFE_INTEGER))
    throw Error('El límite supera la precisión admitida.');
  return Number(units);
}
const forms = new Map();
function operation(title, type, fields, convert = (x) => x, basket = '') {
  const key = 'form-' + forms.size;
  forms.set(key, { type, convert, basket });
  return `<details><summary>${escapeHTML(title)}</summary><form data-command="${key}"><div class="form-grid">${fields.map(field).join('')}</div>${basket ? `<div class="lines" data-basket="${basket}"></div><button type="button" data-add-line="${basket}">Agregar producto</button>` : ''}<button>${escapeHTML(title)}</button></form></details>`;
}
function table(headers, rows) {
  if (!rows.length) return '<p class="muted">Todavía no hay registros.</p>';
  return `<div class="table-wrap"><table><thead><tr>${headers.map((h) => `<th scope="col">${escapeHTML(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((c) => `<td>${escapeHTML(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
const isManager = () => ['admin', 'manager'].includes(snapshot.user.role);
const canWrite = () => snapshot.user.role !== 'auditor';
function cashPage() {
  const cashes = optionRows('cashes', (x) => x.status === 'open');
  return (
    '<h1>Cajas y cierres</h1><p>Registrá ingresos y egresos en tu caja abierta. El arqueo compara el conteo físico con el saldo del servidor.</p>' +
    (canWrite()
      ? operation(
          'Abrir caja',
          'cash.open',
          [textField('name', 'Caja / punto de venta'), numberField('opening', 'Fondo inicial', 0)],
          (x) => ({ ...x, opening: +x.opening })
        ) +
        operation(
          'Registrar ingreso o egreso',
          'cash.move',
          [
            selectField('cashId', 'Caja', cashes),
            selectField('direction', 'Movimiento', [
              ['in', 'Ingreso'],
              ['out', 'Egreso']
            ]),
            numberField('amount', 'Importe en Gs.'),
            dateField('date', 'Fecha'),
            textField('reason', 'Motivo')
          ],
          (x) => ({ ...x, amount: +x.amount })
        ) +
        operation(
          'Registrar arqueo',
          'cash.count',
          [
            selectField('cashId', 'Caja', cashes),
            numberField('counted', 'Efectivo contado en Gs.', 0),
            textField('reason', 'Observaciones del conteo')
          ],
          (x) => ({ ...x, counted: +x.counted })
        ) +
        operation(
          'Cerrar caja',
          'cash.close',
          [
            selectField('cashId', 'Caja', cashes),
            numberField('counted', 'Efectivo final en Gs.', 0),
            textField('reason', 'Fundamento del cierre / diferencia')
          ],
          (x) => ({ ...x, counted: +x.counted })
        )
      : '') +
    '<h2>Supervisión de cajas</h2>' +
    table(
      ['Caja', 'Estado', 'Responsable', 'Saldo / esperado', 'Contado', 'Diferencia'],
      business().cashes.map((c) => [
        c.name,
        c.status,
        c.ownerId || c.userId,
        money(c.balance ?? c.expected),
        c.counted == null ? '—' : money(c.counted),
        c.difference == null ? '—' : money(c.difference)
      ])
    ) +
    '<h2>Movimientos</h2>' +
    table(
      ['Fecha', 'Caja', 'Movimiento', 'Importe', 'Motivo'],
      business()
        .cashMovements.slice()
        .reverse()
        .map((m) => [m.date, findName(m.cashId), m.direction || m.type, money(m.amount), m.reason])
    )
  );
}
function partiesPage() {
  return (
    '<h1>Clientes y proveedores</h1>' +
    (isManager()
      ? operation('Registrar cliente o proveedor', 'party.create', [
          selectField('kind', 'Tipo', [
            ['customer', 'Cliente'],
            ['supplier', 'Proveedor']
          ]),
          textField('name', 'Nombre'),
          textField('document', 'Documento / RUC')
        ])
      : '') +
    table(
      ['Nombre', 'Tipo', 'Documento'],
      business().parties.map((p) => [p.name, p.kind, p.document])
    )
  );
}
function inventoryPage() {
  return (
    '<h1>Inventario</h1><p>Las recepciones aumentan existencias; las ventas las descuentan en una transacción. No se admite stock negativo.</p>' +
    (isManager()
      ? operation(
          'Registrar producto',
          'product.create',
          [
            textField('sku', 'Código único'),
            textField('name', 'Descripción'),
            numberField('price', 'Precio en Gs.')
          ],
          (x) => ({ ...x, price: +x.price })
        ) +
        operation(
          'Ajustar inventario',
          'stock.adjust',
          [
            selectField('productId', 'Producto', optionRows('products')),
            {
              ...numberField('quantity', 'Diferencia en unidades (+ entrada / − salida)'),
              min: -Number.MAX_SAFE_INTEGER
            },
            dateField('date', 'Fecha'),
            textField('reason', 'Motivo del ajuste')
          ],
          (x) => ({ ...x, quantity: +x.quantity })
        )
      : '') +
    table(
      ['Código', 'Producto', 'Precio Gs.', 'Existencia'],
      business().products.map((p) => [p.sku, p.name, money(p.price), p.stock ?? p.quantity])
    ) +
    '<h2>Kardex</h2>' +
    table(
      ['Fecha', 'Producto', 'Unidades', 'Saldo', 'Motivo'],
      business().stockMovements.map((m) => [
        m.date,
        findName(m.productId),
        m.quantity,
        m.balance,
        m.reason
      ])
    )
  );
}
function purchasePage() {
  const checkForm =
    snapshot.user.role === 'admin'
      ? operation(
          'Pagar compra con cheque',
          'purchase.issueCheck',
          [
            selectField(
              'purchaseId',
              'Compra',
              business().purchases.map((p) => [p.id, p.reference])
            ),
            selectField(
              'bookId',
              'Chequera',
              snapshot.treasury.books.map((b) => [b.id, b.series + ' · ' + b.id])
            ),
            selectField(
              'beneficiaryId',
              'Beneficiario (mismo documento del proveedor)',
              snapshot.treasury.beneficiaries.map((b) => [b.id, b.name])
            ),
            numberField('amount', 'Importe Gs.'),
            dateField('issueDate', 'Emisión'),
            dateField('dueDate', 'Pago'),
            textField('concept', 'Concepto')
          ],
          (x) => ({ ...x, amount: +x.amount })
        )
      : '';
  return (
    '<h1>Compras y recepción</h1><p>Controlá la referencia del proveedor antes de confirmar la recepción. Los cheques reservan el saldo hasta su disposición final.</p>' +
    (isManager()
      ? operation(
          'Recibir compra',
          'purchase.receive',
          [
            selectField(
              'supplierId',
              'Proveedor',
              optionRows('parties', (x) => x.kind === 'supplier')
            ),
            textField('reference', 'Referencia del proveedor')
          ],
          (x) => x,
          'purchase'
        ) +
        operation(
          'Pagar compra',
          'purchase.pay',
          [
            selectField(
              'purchaseId',
              'Compra',
              business()
                .purchases.filter((p) => p.paid + (p.reserved || 0) < p.total)
                .map((p) => [
                  p.id,
                  p.reference + ' · disponible ' + money(p.total - p.paid - (p.reserved || 0))
                ])
            ),
            selectField(
              'cashId',
              'Caja propia',
              optionRows('cashes', (x) => x.status === 'open')
            ),
            numberField('amount', 'Importe Gs.'),
            dateField('date', 'Fecha')
          ],
          (x) => ({ ...x, amount: +x.amount })
        ) +
        checkForm
      : '') +
    table(
      ['Referencia', 'Proveedor', 'Total Gs.', 'Pagado Gs.', 'Reservado cheque Gs.', 'Fecha'],
      business().purchases.map((p) => [
        p.reference,
        findName(p.supplierId),
        money(p.total),
        money(p.paid),
        money(p.reserved),
        p.date || p.at
      ])
    )
  );
}
function salesPage() {
  return (
    '<h1>Ventas / punto de venta</h1><p>Los precios se consultan en el servidor. Para crédito, indicá vencimientos separados por coma; el principal se reparte sin perder guaraníes.</p>' +
    (canWrite()
      ? operation(
          'Confirmar venta',
          'sale.create',
          [
            selectField(
              'customerId',
              'Cliente',
              optionRows('parties', (x) => x.kind === 'customer')
            ),
            selectField(
              'cashId',
              'Caja para cobro al contado',
              optionRows('cashes', (x) => x.status === 'open'),
              false
            ),
            selectField('payment', 'Condición', [
              ['cash', 'Contado'],
              ['credit', 'Crédito']
            ]),
            {
              ...textField('dueDates', 'Vencimientos crédito AAAA-MM-DD, separados por coma'),
              required: false
            }
          ],
          (x) => ({ ...x, dueDates: x.dueDates ? x.dueDates.split(',').map((d) => d.trim()) : [] }),
          'sale'
        )
      : '') +
    table(
      ['Documento interno', 'Cliente', 'Total Gs.', 'Condición'],
      business().sales.map((s) => [s.id, findName(s.customerId), money(s.total), s.payment])
    )
  );
}
function creditsPage() {
  const credits = business().credits;
  const installments = credits.flatMap((c) =>
    c.installments.map((i) => [
      i.id,
      `${findName(c.customerId)} · ${i.dueDate} · ${money(i.amount - (i.paid || 0))} Gs.`
    ])
  );
  return (
    '<h1>Créditos y cobranzas</h1><p>Seleccioná el crédito y su cuota. La cobranza genera un ingreso de caja y reduce el saldo en la misma transacción.</p>' +
    (canWrite()
      ? operation(
          'Cobrar cuota',
          'credit.collect',
          [
            selectField(
              'creditId',
              'Crédito',
              credits.map((c) => [c.id, findName(c.customerId) + ' · ' + c.id])
            ),
            selectField('installmentId', 'Cuota', installments),
            selectField(
              'cashId',
              'Caja',
              optionRows('cashes', (x) => x.status === 'open')
            ),
            numberField('amount', 'Importe Gs.'),
            dateField('date', 'Fecha')
          ],
          (x) => ({ ...x, amount: +x.amount })
        )
      : '') +
    table(
      ['Crédito', 'Cliente', 'Cuota', 'Vencimiento', 'Principal Gs.', 'Cobrado Gs.', 'Estado'],
      credits.flatMap((c) =>
        c.installments.map((i) => [
          c.id,
          findName(c.customerId),
          i.id,
          i.dueDate,
          money(i.amount),
          money(i.paid),
          i.amount === (i.paid || 0) ? 'Pagada' : i.dueDate < day() ? 'Vencida' : 'Pendiente'
        ])
      )
    )
  );
}
function legacyPage() {
  return (
    '<h1>Integración con el sistema actual</h1><p>Alternativa A: ventas, productos y documentos del sistema anterior siguen bajo su responsabilidad. Los eventos se importan mediante el contrato autenticado de integración. No registres manualmente dos veces la misma operación.</p><p>La conexión con SQL Server requiere una copia autorizada, el mapeo de tablas y la conciliación aprobada por el responsable del cliente. El contrato disponible no acredita esa conexión.</p>' +
    table(
      ['Origen', 'Identificador externo', 'Tipo'],
      business().legacyEvents.map((e) => [e.sourceId, e.externalId, e.kind])
    )
  );
}
function fiscalPage() {
  return (
    '<h1>Documentos electrónicos</h1><p>Emisión externa pendiente de proveedor / habilitación SIFEN y certificado. Encolar una solicitud interna no emite una factura válida. El cargo mensual de emisión está pendiente de definición comercial.</p>' +
    (canWrite() && snapshot.alternative === 'B'
      ? operation('Preparar solicitud de emisión', 'fiscal.queue', [
          selectField(
            'saleId',
            'Venta',
            business().sales.map((s) => [s.id, s.id + ' · ' + money(s.total) + ' Gs.'])
          )
        ])
      : '') +
    table(
      ['Documento', 'Venta / origen', 'Estado', 'Motivo'],
      business().fiscalDocuments.map((f) => [f.id, f.saleId, f.status, f.reason || f.blockedReason])
    )
  );
}
function treasuryPage() {
  const t = snapshot.treasury,
    rows = (key) => (t[key] || []).map((x) => [x.id, x.alias || x.name || x.number || x.id]);
  const treasury = (title, method, fields, args) =>
    operation(title, 'treasury', fields, (x) => ({ method, args: args(x) }));
  return (
    '<h1>Tesorería y cheques</h1><p>Reglas financieras del proyecto original ejecutadas en el servidor. La aprobación y firma requieren usuarios distintos según el rol asignado.</p>' +
    (isManager()
      ? treasury(
          'Registrar banco',
          'save',
          [textField('name', 'Nombre'), textField('code', 'Código')],
          (x) => ['banks', { ...x, status: 'active' }]
        ) +
        treasury(
          'Registrar cuenta',
          'save',
          [
            selectField('bankId', 'Banco', rows('banks')),
            textField('holder', 'Titular'),
            textField('document', 'RUC / documento'),
            textField('number', 'Número'),
            textField('alias', 'Alias'),
            numberField('initial', 'Saldo inicial Gs.', 0)
          ],
          (x) => [
            'accounts',
            {
              ...x,
              initial: +x.initial,
              overdraft: 0,
              currency: 'PYG',
              type: 'Corriente',
              status: 'active'
            }
          ]
        ) +
        treasury(
          'Registrar beneficiario',
          'save',
          [textField('name', 'Nombre'), textField('document', 'Documento')],
          (x) => ['beneficiaries', { ...x, type: 'Proveedor' }]
        ) +
        treasury(
          'Registrar chequera',
          'createBook',
          [
            selectField('accountId', 'Cuenta', rows('accounts')),
            textField('series', 'Serie'),
            textField('start', 'Desde (con ceros iniciales)'),
            textField('end', 'Hasta (con ceros iniciales)')
          ],
          (x) => [{ ...x, status: 'active' }]
        )
      : '') +
    (canWrite()
      ? treasury(
          'Emitir cheque',
          'issue',
          [
            selectField('bookId', 'Chequera', rows('books')),
            selectField('beneficiaryId', 'Beneficiario', rows('beneficiaries')),
            numberField('amount', 'Importe Gs.'),
            dateField('issueDate', 'Emisión'),
            dateField('dueDate', 'Pago'),
            textField('concept', 'Concepto')
          ],
          (x) => [{ ...x, amount: +x.amount }]
        ) +
        treasury(
          'Aprobar cheque',
          'approve',
          [
            selectField(
              'id',
              'Cheque pendiente',
              (t.checks || []).filter((x) => x.status === 'pending').map((x) => [x.id, x.number])
            ),
            textField('reason', 'Motivo')
          ],
          (x) => [x.id, x.reason]
        ) +
        treasury(
          'Cambiar estado de cheque',
          'transition',
          [
            selectField(
              'id',
              'Cheque',
              (t.checks || [])
                .filter((x) => x.amount > 0)
                .map((x) => [x.id, x.number + ' · ' + x.status])
            ),
            selectField('to', 'Siguiente estado', [
              ['issued', 'Emitido'],
              ['signed', 'Firmado'],
              ['delivered', 'Entregado'],
              ['presented', 'Presentado'],
              ['paid', 'Cobrado'],
              ['rejected', 'Rechazado']
            ]),
            textField('reason', 'Motivo')
          ],
          (x) => [x.id, x.to, x.reason]
        ) +
        treasury(
          'Registrar movimiento bancario',
          'movement',
          [
            selectField('accountId', 'Cuenta', rows('accounts')),
            selectField('type', 'Tipo', [
              ['credit', 'Crédito'],
              ['debit', 'Débito']
            ]),
            numberField('amount', 'Importe Gs.'),
            dateField('date', 'Fecha'),
            textField('reason', 'Motivo')
          ],
          (x) => [{ ...x, amount: +x.amount }]
        )
      : '') +
    (isManager()
      ? treasury(
          'Registrar línea de extracto',
          'statement',
          [
            selectField('accountId', 'Cuenta', rows('accounts')),
            { ...numberField('amount', 'Importe firmado Gs.'), min: -Number.MAX_SAFE_INTEGER },
            dateField('date', 'Fecha'),
            textField('reference', 'Referencia bancaria')
          ],
          (x) => [{ ...x, amount: +x.amount }]
        ) +
        treasury(
          'Conciliar movimiento',
          'reconcile',
          [
            selectField('transactionId', 'Movimiento', rows('transactions')),
            selectField('statementId', 'Extracto', rows('statements')),
            textField('reason', 'Fundamento')
          ],
          (x) => [x.transactionId, x.statementId, x.reason]
        ) +
        treasury(
          'Cerrar período bancario',
          'closePeriod',
          [
            selectField('accountId', 'Cuenta', rows('accounts')),
            textField('month', 'Mes AAAA-MM'),
            textField('reason', 'Fundamento')
          ],
          (x) => [x.accountId, x.month, x.reason]
        )
      : '') +
    table(
      ['Cheque', 'Estado', 'Moneda', 'Importe'],
      (t.checks || [])
        .filter((x) => x.amount > 0)
        .map((c) => [c.number, c.status, c.currency, money(c.amount)])
    )
  );
}
function usersPage() {
  const passwordForm = operation('Cambiar mi contraseña', 'password.change', [
    { name: 'currentPassword', label: 'Contraseña actual', type: 'password' },
    { name: 'newPassword', label: 'Nueva contraseña (mínimo 14 caracteres)', type: 'password' }
  ]);
  let administration = '';
  if (snapshot.user.role === 'admin') {
    administration =
      operation('Crear usuario', 'user.create', [
        textField('username', 'Usuario'),
        textField('name', 'Nombre'),
        { name: 'password', label: 'Contraseña (mínimo 14 caracteres)', type: 'password' },
        selectField('role', 'Rol', [
          ['cashier', 'Caja'],
          ['manager', 'Supervisión'],
          ['auditor', 'Auditoría'],
          ['admin', 'Administración']
        ])
      ]) +
      operation('Deshabilitar usuario', 'user.disable', [
        selectField(
          'userId',
          'Usuario',
          (snapshot.users || [])
            .filter((u) => !u.disabled && u.id !== snapshot.user.id)
            .map((u) => [u.id, u.name + ' · ' + u.role])
        ),
        textField('reason', 'Motivo')
      ]) +
      operation(
        'Configurar cuentas y límites',
        'user.configureTreasury',
        [
          selectField(
            'userId',
            'Usuario',
            (snapshot.users || []).filter((u) => !u.disabled).map((u) => [u.id, u.name])
          ),
          {
            ...selectField(
              'accounts',
              'Cuentas habilitadas (selección múltiple; ninguna bloquea tesorería)',
              [
                ['*', 'Todas las cuentas'],
                ...snapshot.treasury.accounts.map((a) => [a.id, a.alias])
              ],
              false
            ),
            multiple: true
          },
          numberField('limitPYG', 'Máximo por cheque / aprobación en Gs.', 0),
          { ...numberField('limitUSD', 'Máximo en USD', 0), step: '0.01' },
          { ...numberField('limitEUR', 'Máximo en EUR', 0), step: '0.01' },
          { ...numberField('limitBRL', 'Máximo en BRL', 0), step: '0.01' },
          textField('reason', 'Motivo de la autorización')
        ],
        (values, form) => ({
          userId: values.userId,
          accounts: new FormData(form).getAll('accounts').filter(Boolean),
          limit: {
            PYG: limitUnits(values.limitPYG, 0),
            USD: limitUnits(values.limitUSD, 2),
            EUR: limitUnits(values.limitEUR, 2),
            BRL: limitUnits(values.limitBRL, 2)
          },
          reason: values.reason
        })
      ) +
      table(
        ['Usuario', 'Nombre', 'Rol', 'Estado'],
        (snapshot.users || []).map((u) => [
          u.username,
          u.name,
          u.role,
          u.disabled ? 'Deshabilitado' : 'Activo'
        ])
      );
  }
  return (
    '<h1>Usuarios y auditoría</h1>' +
    passwordForm +
    administration +
    '<h2>Actividad</h2>' +
    table(
      ['Fecha', 'Actor', 'Operación'],
      business()
        .audit.slice()
        .reverse()
        .map((a) => [a.at, a.actorId || a.userId, a.command || a.type || a.operation])
    )
  );
}
async function dashboard() {
  const b = business();
  const totalSales = b.sales.reduce((n, s) => n + s.total, 0),
    debt = b.credits
      .flatMap((c) => c.installments)
      .reduce((n, i) => n + i.amount - (i.paid || 0), 0);
  return (
    '<h1>Resumen del negocio</h1><p class="muted">Datos centrales · revisión ' +
    snapshot.revision +
    ' · alternativa ' +
    snapshot.alternative +
    '</p><div class="metrics"><div><strong>' +
    money(totalSales) +
    '</strong><span>Ventas registradas · Gs.</span></div><div><strong>' +
    money(debt) +
    '</strong><span>Cartera pendiente · Gs.</span></div><div><strong>' +
    b.cashes.filter((c) => c.status === 'open').length +
    '</strong><span>Cajas abiertas</span></div></div><h2>Cuotas vencidas</h2>' +
    table(
      ['Cliente', 'Vencimiento', 'Saldo Gs.'],
      b.credits.flatMap((c) =>
        c.installments
          .filter((i) => i.dueDate < day() && i.amount > (i.paid || 0))
          .map((i) => [findName(c.customerId), i.dueDate, money(i.amount - (i.paid || 0))])
      )
    ) +
    '<h2>Antes de operar</h2><p>Revisá la caja y los saldos iniciales. Una confirmación registra efectos centrales; si se corta la conexión, usá Reintentar operación para consultar el mismo identificador sin duplicar el efecto.</p>'
  );
}
async function render() {
  forms.clear();
  const modules = [
    ['dashboard', 'Resumen'],
    ['cash', 'Cajas'],
    ['parties', 'Clientes / proveedores'],
    ...(snapshot.alternative === 'B'
      ? [
          ['sales', 'Ventas'],
          ...(isManager() || snapshot.user.role === 'auditor' ? [['purchases', 'Compras']] : []),
          ['inventory', 'Inventario']
        ]
      : [['legacy', 'Sistema actual']]),
    ['credits', 'Créditos / cuotas'],
    ['treasury', 'Tesorería'],
    ['fiscal', 'Facturación electrónica'],
    ...(snapshot.user.role !== 'cashier' ? [['reports', 'Reportes']] : []),
    ['users', 'Usuarios / auditoría']
  ];
  $('#navigation').innerHTML = modules
    .map(
      ([id, title]) =>
        `<button data-page="${id}" ${page === id ? 'aria-current="page"' : ''}>${title}</button>`
    )
    .join('');
  const pages = {
    cash: cashPage,
    parties: partiesPage,
    sales: salesPage,
    purchases: purchasePage,
    inventory: inventoryPage,
    credits: creditsPage,
    legacy: legacyPage,
    treasury: treasuryPage,
    fiscal: fiscalPage,
    users: usersPage,
    dashboard
  };
  if (page === 'reports') {
    const report = await request('reports');
    const rows = [
      ['Ventas', report.salesTotal],
      ['Compras', report.purchasesTotal],
      ['Deuda a proveedores', report.supplierOutstanding],
      ['Saldo de cajas abiertas', report.cashBalance],
      ['Cartera pendiente', report.creditOutstanding],
      ['Cartera vencida', report.overdueTotal]
    ];
    $('#main').innerHTML =
      '<h1>Reportes gerenciales</h1><p>Situación al ' +
      escapeHTML(report.asOf) +
      ' · importes en Gs.</p><button id="export-report">Descargar resumen CSV</button><h2>Saldos</h2>' +
      table(
        ['Concepto', 'Importe Gs.'],
        rows.map(([label, value]) => [label, money(value)])
      ) +
      '<h2>Morosidad</h2>' +
      table(
        ['Cliente', 'Vencimiento', 'Saldo Gs.'],
        report.overdue.map((i) => [findName(i.customerId), i.dueDate, money(i.outstanding)])
      );
    $('#export-report').onclick = () => {
      const csv = [['Concepto', 'Importe PYG'], ...rows]
        .map((r) => r.map((v) => '"' + String(v).replace(/"/g, '""') + '"').join(';'))
        .join('\r\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' }));
      a.download = 'reporte-franco.csv';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
  } else $('#main').innerHTML = await (pages[page] || dashboard)();
}
function addLine(container, type) {
  const line = document.createElement('div');
  line.className = 'line';
  line.innerHTML =
    field(selectField('productId', 'Producto', optionRows('products'))) +
    field(numberField('quantity', 'Cantidad', 1, 1)) +
    (type === 'purchase' ? field(numberField('unitCost', 'Costo Gs.')) : '') +
    '<button type="button" data-remove-line>Quitar</button>';
  container.append(line);
}
async function sendPending() {
  const item = pending;
  if (!item) return;
  try {
    const response = await request('commands', {
      method: 'POST',
      headers: { 'If-Match': String(item.revision), 'Idempotency-Key': item.key },
      body: JSON.stringify(item.command)
    });
    if (response.result?.reauthenticate) {
      pending = null;
      showLogin();
      tell('Contraseña cambiada. Ingresá nuevamente.');
      return;
    }
  } catch (error) {
    if (error.status && error.status < 500) {
      pending = null;
      try {
        await load();
      } catch {}
      tell(
        error.message + ' Revisá los datos actualizados y volvé a completar el formulario.',
        true
      );
    } else {
      tell(
        'No se pudo confirmar la respuesta. Reintentá la misma operación para evitar duplicados.',
        true
      );
      const button = document.createElement('button');
      button.textContent = 'Reintentar operación';
      button.onclick = () => sendPending();
      $('#message').append(' ', button);
    }
    return;
  }
  pending = null;
  try {
    await load();
    tell('Operación registrada.');
  } catch {
    tell(
      'Operación registrada. No se pudo actualizar la vista; usá Actualizar antes de registrar otra operación.',
      true
    );
  }
}
document.addEventListener('click', (event) => {
  const target = event.target.closest('button');
  if (!target) return;
  if (target.dataset.page) {
    page = target.dataset.page;
    render().catch((e) => tell(e.message, true));
  }
  if (target.dataset.addLine)
    addLine(target.closest('form').querySelector('.lines'), target.dataset.addLine);
  if (target.hasAttribute('data-remove-line')) target.closest('.line').remove();
});
document.addEventListener('submit', async (event) => {
  const form = event.target;
  event.preventDefault();
  const button = form.querySelector('button[type=submit],button:not([type])');
  if (button) button.disabled = true;
  try {
    if (form.id === 'login-form') {
      await request('login', {
        method: 'POST',
        body: JSON.stringify(Object.fromEntries(new FormData(form)))
      });
      form.reset();
      await load();
      tell('Sesión iniciada.');
    } else if (form.dataset.command) {
      if (pending)
        throw Error('Hay una operación pendiente de respuesta. Reintentala antes de crear otra.');
      const spec = forms.get(form.dataset.command),
        payload = spec.convert(Object.fromEntries(new FormData(form)), form);
      if (spec.basket)
        payload.items = [...form.querySelectorAll('.line')].map((line) =>
          Object.fromEntries(
            [...line.querySelectorAll('input,select')].map((input) => [
              input.name,
              input.type === 'number' ? +input.value : input.value
            ])
          )
        );
      pending = {
        key: operationKey(),
        revision: snapshot.revision,
        command: { type: spec.type, payload }
      };
      await sendPending();
    }
  } catch (error) {
    tell(error.message, true);
  } finally {
    if (button) button.disabled = false;
  }
});
$('#refresh').onclick = () => load().catch((e) => tell(e.message, true));
$('#logout').onclick = async () => {
  try {
    await request('logout', { method: 'POST', body: '{}' });
    snapshot = null;
    pending = null;
    $('#workspace').hidden = true;
    $('#login').hidden = false;
    $('#refresh').hidden = $('#logout').hidden = true;
    tell('Sesión cerrada.');
  } catch (e) {
    tell(e.message, true);
  }
};
load().catch((error) => {
  if (error.status !== 401) tell(error.message, true);
});
