const icons = {
  home: 'M3 10 12 3l9 7M5 9v11h5v-6h4v6h5V9',
  bank: 'm3 9 9-6 9 6H3M4 21h16M6 10v8m6-8v8m6-8v8',
  wallet: 'M3 6h16v14H3V6Zm0 0V4h14v2m-1 7h5v4h-5z',
  book: 'M4 4h14a2 2 0 0 1 2 2v14H6a2 2 0 0 1-2-2V4Zm0 12h16M8 8h7',
  check: 'M3 5h18v14H3zM6 9h6m-6 6h4m5-2 2 2 3-4',
  incoming: 'M4 4h16v16H4zM12 7v9m-4-4 4 4 4-4',
  users:
    'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m16-6a4 4 0 0 1 4 4v2M13 3a4 4 0 0 1 0 8M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  order: 'M6 3h12v18H6zM9 8h6m-6 4h6m-6 4h3',
  approval: 'm12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Zm-4 9 3 3 5-6',
  calendar: 'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16m-12 4h2m4 0h2m-8 4h2',
  reconcile: 'M4 7h16m-4-4 4 4-4 4M20 17H4m4-4-4 4 4 4',
  chart: 'M4 3v17h17M8 16v-5m5 5V6m5 10V9',
  audit: 'M6 3h9l4 4v14H6zM15 3v5h4M9 12h7m-7 4h7',
  settings:
    'm12 3 2 3h4l1 4 2 2-2 2-1 4h-4l-2 3-2-3H6l-1-4-2-2 2-2 1-4h4l2-3Zm3 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  search: 'm16 16 5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
  plus: 'M12 5v14M5 12h14',
  arrow: 'M5 12h14m-5-5 5 5-5 5',
  down: 'M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5',
  up: 'M12 21V9m-4 4 4-4 4 4M4 7V3h16v4',
  bell: 'M5 17h14l-2-4V8a5 5 0 0 0-10 0v5l-2 4Zm5 4h4',
  moon: 'M20 14A9 9 0 0 1 10 3a9 9 0 1 0 10 11',
  sun: 'M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
  menu: 'M4 6h16M4 12h16M4 18h16',
  close: 'm6 6 12 12M6 18 18 6',
  chevron: 'm9 5 7 7-7 7',
  left: 'm15 5-7 7 7 7',
  dots: 'M5 12h.1m7 0h.1m7 0h.1',
  filter: 'M3 4h18l-7 8v7l-4 2v-9L3 4',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  list: 'M8 5h13M8 12h13M8 19h13M3 5h.1M3 12h.1M3 19h.1',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2',
  alert: 'm12 3 10 18H2L12 3Zm0 6v5m0 3h.1',
  tick: 'm5 12 4 4L19 6',
  print: 'M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6z',
  file: 'M6 3h9l4 4v14H6zM15 3v5h4',
  logout: 'M9 5H4v14h5M12 12h9m-4-4 4 4-4 4',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3',
  refresh: 'M20 7v5h-5M4 17v-5h5M6 6a8 8 0 0 1 13 4M5 14a8 8 0 0 0 13 4',
  edit: 'm15 4 5 5M4 20l5-1L21 7l-4-4L5 15l-1 5',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  attach: 'm8 12 7-7a4 4 0 0 1 6 6L10 22a6 6 0 0 1-8-8L13 3',
  columns: 'M3 4h18v16H3zM10 4v16m6-16v16'
};
const icon = (name) =>
  `<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[name] || icons.file}"/></svg>`;
const statusStyle = (st) =>
  `--status-color:${(statusColors[st] || ['#697c74'])[0]};--status-bg:${(statusColors[st] || ['', '#edf1ee'])[1]}`;
const badge = (st) =>
  `<span class="badge" style="${statusStyle(st)}">${esc(statusLabels[st] || bookLabels[st] || { active: 'Activa', inactive: 'Inactiva' }[st] || st)}</span>`;
const fmtDate = (d, short = false) =>
  d
    ? new Date(d.slice(0, 10) + 'T12:00:00').toLocaleDateString(
        'es-PY',
        short
          ? { day: '2-digit', month: 'short' }
          : { day: '2-digit', month: '2-digit', year: 'numeric' }
      )
    : '—';
const fmtTime = (d) =>
  new Date(d).toLocaleString('es-PY', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });
const bankLogo = (b) =>
  `<div class="bank-logo" style="--bank-bg:${/^#[\da-f]{6}$/i.test(b.background || '') ? b.background : '#edf2f0'};--bank-color:${/^#[\da-f]{6}$/i.test(b.color || '') ? b.color : '#476d60'}">${b.logo ? `<img alt="${esc(b.name)}" src="${esc(b.logo)}">` : esc(b.code?.slice(0, 1) || 'B')}</div>`;
const button = (label, action, cls = '', ic = '', extra = '') =>
  `<button type="button" class="${cls}" data-action="${action}" ${extra}>${ic ? icon(ic) : ''}${label}</button>`;
const empty = (label, description, action = '') =>
  `<div class="empty">${icon('book')}<h3>${label}</h3><p>${description}</p>${action}</div>`;
const field = (label, name, type = 'text', value = '', extra = '') =>
  `<label>${label}<input type="${type}" name="${name}" value="${esc(value)}" ${extra}></label>`;
const options = (items, value = '', labelKey = 'name') =>
  items
    .map(
      (x) =>
        `<option value="${esc(x.id)}" ${x.id === value ? 'selected' : ''}>${esc(x[labelKey] || x.name || x.id)}</option>`
    )
    .join('');
const select = (label, name, items, value = '', extra = '') =>
  `<label>${label}<select name="${name}" ${extra}>${options(items, value)}</select></label>`;
const txt = (label, name, value = '', extra = '') =>
  `<label ${extra}>${label}<textarea name="${name}">${esc(value)}</textarea></label>`;
const permittedAccounts = () =>
  state.accounts.filter(
    (a) => Store.user().accounts.includes('*') || Store.user().accounts.includes(a.id)
  );
const modules = [
  ['home', 'Inicio', 'home', 'GENERAL'],
  ['banks', 'Bancos', 'bank', 'TESORERÍA'],
  ['accounts', 'Cuentas bancarias', 'wallet'],
  ['books', 'Chequeras', 'book'],
  ['checks', 'Cheques emitidos', 'check'],
  ['received', 'Cheques recibidos', 'incoming'],
  ['beneficiaries', 'Beneficiarios', 'users'],
  ['orders', 'Órdenes de pago', 'order', 'OPERACIONES'],
  ['approvals', 'Aprobaciones', 'approval'],
  ['calendar', 'Calendario financiero', 'calendar'],
  ['reconciliation', 'Conciliación bancaria', 'reconcile'],
  ['reports', 'Reportes', 'chart', 'CONTROL'],
  ['audit', 'Auditoría', 'audit'],
  ['settings', 'Configuración', 'settings']
];
const UI = {
  page: 'home',
  sort: 'number',
  currency: 'PYG',
  account: '',
  bank: '',
  status: '',
  query: '',
  view: 'table',
  selectedBook: '',
  bookView: 'grid',
  pageNumber: 1,
  pageSize: 12,
  calendarDate: today(),
  calendarView: 'month',
  drawerId: '',
  drawerType: 'checks',
  drawerTab: 'detail',
  report: 'inventory',
  dateFrom: '',
  dateTo: '',
  columns: { reference: true, concept: true },
  wizard: null,
  chartRange: 30
};
const $ = (selector) => document.querySelector(selector);
function toast(message, error = false) {
  const el = document.createElement('div');
  el.className = 'toast' + (error ? ' err' : '');
  el.innerHTML = icon(error ? 'alert' : 'tick') + esc(message);
  $('#toasts').append(el);
  setTimeout(() => el.remove(), 4500);
}
function notifications() {
  const rows = [];
  const own = state.checks.filter((c) => permittedAccounts().some((a) => a.id === c.accountId));
  const upcoming = own.filter(
    (c) => isCommitted(c) && c.dueDate <= addDays(today(), state.config.alertDays)
  );
  if (upcoming.length)
    rows.push({
      title: `${upcoming.length} cheques requieren previsión de fondos`,
      body:
        'Incluye vencimientos dentro de ' +
        state.config.alertDays +
        ' días y compromisos atrasados.',
      page: 'calendar',
      icon: 'calendar',
      priority: 'Alta'
    });
  const pending = own.filter((c) => c.status === 'pending');
  if (pending.length)
    rows.push({
      title: `${pending.length} emisiones pendientes de aprobación`,
      body: 'Verifique beneficiarios, fechas e importes antes de aprobar.',
      page: 'approvals',
      icon: 'approval',
      priority: 'Media'
    });
  for (const a of permittedAccounts()) {
    const f = Finance.account(a.id);
    if (f.projected < 0)
      rows.push({
        title: 'Insuficiencia proyectada · ' + a.alias,
        body: Money.format(f.projected, a.currency) + ' de saldo proyectado.',
        page: 'accounts',
        icon: 'alert',
        priority: 'Alta'
      });
  }
  const low = state.books.filter(
    (b) =>
      ['partial', 'exhausted'].includes(Domain.bookState(b)) &&
      state.checks.filter((c) => c.bookId === b.id && c.status === 'available').length <=
        state.config.lowBook
  );
  if (low.length)
    rows.push({
      title: `${low.length} chequeras agotadas o con pocas hojas`,
      body: 'Solicite reposición para mantener la continuidad operativa.',
      page: 'books',
      icon: 'book',
      priority: 'Media'
    });
  for (const st of ['rejected', 'lost', 'stolen']) {
    const n = own.filter((c) => c.status === st).length;
    if (n)
      rows.push({
        title: n + ' cheques · ' + statusLabels[st],
        body: 'La obligación se conserva hasta regularización. Las órdenes de no pago requieren confirmación bancaria.',
        page: 'checks',
        status: st,
        icon: 'alert',
        priority: 'Alta'
      });
  }
  const unmatched = state.statements.filter(
    (s) => !state.reconciliations.some((r) => r.active && r.statementId === s.id)
  );
  if (unmatched.length)
    rows.push({
      title: unmatched.length + ' movimientos bancarios por conciliar',
      body: 'Revise las coincidencias sugeridas contra los documentos del banco.',
      page: 'reconciliation',
      icon: 'reconcile',
      priority: 'Media'
    });
  const groups = new Map();
  for (const c of own.filter(isCommitted)) {
    const k = [c.beneficiaryId, c.amount, c.currency, c.dueDate].join('|');
    groups.set(k, (groups.get(k) || 0) + 1);
  }
  if ([...groups.values()].some((n) => n > 1))
    rows.push({
      title: 'Posibles pagos duplicados',
      body: 'Hay beneficiarios con mismo importe, moneda y fecha de pago.',
      page: 'checks',
      icon: 'alert',
      priority: 'Alta'
    });
  for (const a of permittedAccounts())
    if (Finance.account(a.id).committed > Finance.account(a.id).registered * 0.8)
      rows.push({
        title: 'Compromisos elevados · ' + a.alias,
        body: 'Las obligaciones superan el 80% del saldo registrado.',
        page: 'accounts',
        icon: 'wallet',
        priority: 'Alta'
      });
  return rows;
}
function renderChrome() {
  const user = Store.user();
  $('#sidebar').innerHTML =
    `<div class="brand"><div class="brandmark">${icon('book')}</div><div class="brandname">foli<em>o</em></div></div><div class="workspace"><div class="workspace-avatar">CF</div><div><strong class="small">Comercial Franco</strong><p class="muted" style="font-size:10px">Espacio de tesorería</p></div>${icon('chevron')}</div><nav class="nav-scroll">${modules.map(([id, name, ic, group]) => `${group ? `<div class="nav-label">${group}</div>` : ''}<button class="nav-item ${UI.page === id ? 'active' : ''}" data-nav="${id}" ${UI.page === id ? 'aria-current="page"' : ''} title="${name}">${icon(ic)}<span>${name}</span>${id === 'approvals' && state.checks.some((c) => c.status === 'pending') ? `<span class="count">${state.checks.filter((c) => c.status === 'pending').length}</span>` : ''}</button>`).join('')}</nav><div class="sidebar-foot"><div class="avatar">${esc(
      user.name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
    )}</div><div class="user-text"><strong class="small">${esc(user.name)}</strong><p class="muted" style="font-size:10px">${esc(user.role)}</p></div>${button('', 'collapse', 'icon quiet', 'menu', 'aria-label="Colapsar barra lateral" title="Colapsar barra lateral"')}</div>`;
  $('#topbar').innerHTML =
    `${button('', 'mobile-menu', 'icon quiet mobile-only', 'menu', 'aria-label="Abrir navegación"')}<div class="breadcrumb">Tesorería <span style="padding:0 9px;color:var(--line)">/</span> <b>${modules.find((m) => m[0] === UI.page)?.[1] || 'Inicio'}</b></div><span class="spacer"></span>${button(`${icon('search')}<span class="search-label">Buscar en Folio</span><span class="kbd">Ctrl K</span>`, 'command', 'global-search')}<span class="demo">${state.demo ? 'DATOS DEMO' : 'MODO LOCAL'}</span>${button('', 'theme', 'icon quiet', document.body.classList.contains('dark') ? 'sun' : 'moon', 'aria-label="Cambiar tema" title="Cambiar tema"')}${button('', 'notifications', 'icon quiet notification-trigger', 'bell', 'aria-label="Centro de notificaciones" title="Notificaciones"')}<span style="height:24px;border-left:1px solid var(--line)"></span><select class="user-select" id="user-select" aria-label="Cambiar usuario de simulación">${state.users.map((u) => `<option value="${u.id}" ${u.id === user.id ? 'selected' : ''}>${esc(u.name)} · ${esc(u.role)}</option>`).join('')}</select>`;
}
function heading(
  title,
  description,
  actions = '',
  eyebrow = 'TESORERÍA / ' + new Date().getFullYear()
) {
  return `<div class="page-head"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1><p>${description}</p></div><div class="flex wrap">${actions}</div></div>`;
}
function filterBar({ status = false, views = false, dates = false } = {}) {
  return `<div class="toolbar"><select id="currency-filter" aria-label="Filtrar moneda">${Object.keys(
    currencies
  )
    .map((c) => `<option ${UI.currency === c ? 'selected' : ''}>${c}</option>`)
    .join(
      ''
    )}</select><select id="account-filter" ${UI.page === 'orders' ? 'hidden' : ''} aria-label="Filtrar cuenta"><option value="">Todas las cuentas</option>${options(
    permittedAccounts().filter((a) => a.currency === UI.currency),
    UI.account,
    'alias'
  )}</select>${
    status
      ? `<select id="status-filter" aria-label="Filtrar estado"><option value="">Todos los estados</option>${Object.entries(
          statusLabels
        )
          .filter(([k]) => (UI.page === 'received' ? receivedTransitions[k] : transitions[k]))
          .map(
            ([k, v]) => `<option value="${k}" ${k === UI.status ? 'selected' : ''}>${v}</option>`
          )
          .join('')}</select>`
      : ''
  }${dates ? `<input type="date" id="date-from" aria-label="Desde fecha de pago" value="${UI.dateFrom}"><input type="date" id="date-to" aria-label="Hasta fecha de pago" value="${UI.dateTo}">` : ''}<span class="spacer"></span>${
    status
      ? `<select id="sort-filter" aria-label="Ordenar registros">${[
          ['number', 'Numero ascendente'],
          ['dueDate', 'Fecha de pago'],
          ['amount', 'Importe descendente'],
          ['beneficiary', 'Beneficiario A-Z']
        ]
          .map(
            ([id, label]) =>
              `<option value="${id}" ${UI.sort === id ? 'selected' : ''}>${label}</option>`
          )
          .join(
            ''
          )}</select><input type="search" id="table-search" placeholder="Buscar número, beneficiario…" aria-label="Buscar registros" value="${esc(UI.query)}">`
      : ''
  }${
    views
      ? `<div class="segmented" aria-label="Tipo de vista">${[
          ['table', 'Tabla', 'list'],
          ['grid', 'Cuadrícula', 'grid'],
          ['cards', 'Tarjetas', 'check'],
          ['timeline', 'Cronología', 'clock']
        ]
          .map(([id, name, ic]) => button(name, 'view:' + id, UI.view === id ? 'active' : '', ic))
          .join('')}</div>`
      : ''
  }${button('Limpiar', 'clear-filters', 'quiet', 'refresh')}</div>`;
}
function visibleChecks(type = 'checks') {
  const list = state[type].filter(
    (c) =>
      c.currency === UI.currency &&
      (!UI.account || c.accountId === UI.account) &&
      permittedAccounts().some((a) => a.id === c.accountId) &&
      (!UI.status || c.status === UI.status) &&
      (!UI.dateFrom || c.dueDate >= UI.dateFrom) &&
      (!UI.dateTo || c.dueDate <= UI.dateTo) &&
      (!UI.query ||
        [
          c.number,
          c.series,
          c.concept,
          c.drawer,
          c.reference,
          state.beneficiaries.find((b) => b.id === c.beneficiaryId)?.name
        ].some((x) =>
          String(x || '')
            .toLowerCase()
            .includes(UI.query.toLowerCase())
        ))
  );
  return list.sort((a, b) =>
    UI.sort === 'amount'
      ? b.amount - a.amount
      : UI.sort === 'dueDate'
        ? (a.dueDate || '9999').localeCompare(b.dueDate || '9999')
        : UI.sort === 'beneficiary'
          ? (
              a.drawer ||
              state.beneficiaries.find((x) => x.id === a.beneficiaryId)?.name ||
              ''
            ).localeCompare(
              b.drawer || state.beneficiaries.find((x) => x.id === b.beneficiaryId)?.name || ''
            )
          : Number(a.number) - Number(b.number)
  );
}
function paginate(rows) {
  const pages = Math.max(1, Math.ceil(rows.length / UI.pageSize));
  UI.pageNumber = Math.min(UI.pageNumber, pages);
  return {
    rows: rows.slice((UI.pageNumber - 1) * UI.pageSize, UI.pageNumber * UI.pageSize),
    footer: `<div class="table-bottom"><span>${rows.length} registros · Página ${UI.pageNumber} de ${pages}</span><div class="flex">${button('Anterior', 'previous', 'quiet', 'left', UI.pageNumber <= 1 ? 'disabled' : '')}${button('Siguiente', 'next', 'quiet', 'chevron', UI.pageNumber >= pages ? 'disabled' : '')}</div></div>`
  };
}
function checkTable(rows, type = 'checks', limited = false) {
  if (!rows.length)
    return empty(
      'No hay cheques para mostrar',
      'Pruebe otros filtros o registre una nueva operación.',
      type === 'checks'
        ? button('Emitir cheque', 'issue', 'primary', 'plus')
        : button('Registrar recibido', 'new:received', 'primary', 'plus')
    );
  const p = limited ? { rows: rows.slice(0, 5), footer: '' } : paginate(rows);
  return `<div class="table-wrap"><table><thead><tr><th>Cheque / cuenta</th><th>${type === 'received' ? 'Librador' : 'Beneficiario'}</th><th>Fecha de pago</th><th class="num">Importe</th><th>Estado</th>${UI.columns.reference ? '<th>Referencia</th>' : ''}<th></th></tr></thead><tbody>${p.rows
    .map((c) => {
      const a = find('accounts', c.accountId);
      return `<tr data-open="${type}:${c.id}" tabindex="0" aria-label="Ver cheque ${esc(c.number)}"><td><strong class="mono">#${esc(c.number)}</strong><small>${esc(a.alias)} · ${esc(c.series || 'Tercero')}</small></td><td><strong>${esc(c.drawer || state.beneficiaries.find((b) => b.id === c.beneficiaryId)?.name || 'Sin asignar')}</strong>${UI.columns.concept ? `<small>${esc(c.concept || 'Hoja disponible')}</small>` : ''}</td><td>${fmtDate(c.dueDate)}${c.dueDate && c.dueDate < today() && isCommitted(c) ? '<small class="negative">Compromiso atrasado</small>' : ''}</td><td class="num money"><strong>${Money.format(c.amount, c.currency)}</strong></td><td>${badge(c.status)}</td>${UI.columns.reference ? `<td class="mono small muted">${esc(c.reference || '—')}</td>` : ''}<td>${button('', 'detail:' + type + ':' + c.id, 'icon quiet', 'chevron', `aria-label="Detalle del cheque ${esc(c.number)}"`)}</td></tr>`;
    })
    .join('')}</tbody></table></div>${p.footer}`;
}
function lineChart(points) {
  const width = 650,
    height = 220,
    plotH = 160,
    left = 55,
    bottom = 185;
  const vals = points.flatMap((p) => [p.balance, p.debit, 0]);
  let min = Math.min(...vals),
    max = Math.max(...vals);
  if (min === max) max = min + 1;
  const y = (v) => bottom - ((v - min) / (max - min)) * plotH;
  const x = (i) => left + (i / Math.max(points.length - 1, 1)) * (width - left - 12);
  const path = points
    .map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(2)},${y(p.balance).toFixed(2)}`)
    .join(' ');
  return `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Proyección diaria de saldo y débitos durante ${points.length} días"><defs><linearGradient id="area" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#4b977a" stop-opacity=".17"/><stop offset="1" stop-color="#4b977a" stop-opacity="0"/></linearGradient></defs>${Array.from(
    { length: 5 },
    (_, i) => {
      const v = min + ((max - min) / 4) * i;
      return `<line class="grid" x1="${left}" x2="${width}" y1="${y(v)}" y2="${y(v)}"/><text x="${left - 9}" y="${y(v) + 3}" text-anchor="end">${esc(new Intl.NumberFormat('es-PY', { notation: 'compact', maximumFractionDigits: 0 }).format(v / 10 ** currencies[UI.currency].digits))}</text>`;
    }
  ).join(
    ''
  )}<path d="${path} L${x(points.length - 1)},${bottom} L${left},${bottom}Z" fill="url(#area)"/>${points.map((p, i) => `<rect x="${x(i) - 3}" y="${bottom - Math.min((p.debit / (max - min)) * plotH, plotH)}" width="6" height="${Math.max(0, Math.min((p.debit / (max - min)) * plotH, plotH))}" rx="2" fill="#c7dcd1"><title>${fmtDate(p.date)} · Débitos: ${Money.format(p.debit, UI.currency)}</title></rect>`).join('')}<path d="${path}" fill="none" stroke="var(--green)" stroke-width="2.5" stroke-linejoin="round"/>${points
    .filter(
      (_, i) => i % Math.max(1, Math.floor(points.length / 6)) === 0 || i === points.length - 1
    )
    .map((p) => {
      const i = points.indexOf(p);
      return `<circle cx="${x(i)}" cy="${y(p.balance)}" r="3" fill="var(--surface)" stroke="var(--green)" stroke-width="2"><title>${fmtDate(p.date)}: ${Money.format(p.balance, UI.currency)}</title></circle><text x="${x(i)}" y="211" text-anchor="middle">${esc(fmtDate(p.date, true))}</text>`;
    })
    .join('')}</svg>`;
}
function barsChart(items, currency = UI.currency) {
  const max = Math.max(1, ...items.map((x) => x.value));
  return `<div class="stack" style="gap:14px">${items.length ? items.map((x, i) => `<div><div class="flex between small"><span>${esc(x.name)}</span><strong class="money">${x.count ?? Money.format(x.value, currency, true)}</strong></div><div class="progress" style="height:7px"><span style="width:${(x.value / max) * 100}%;background:${['#37795f', '#83ae99', '#b1cbbb', '#667f95', '#a7acc4'][i % 5]}"></span></div></div>`).join('') : '<p class="muted small">Sin datos en este período.</p>'}</div>`;
}
function homePage() {
  const t = Finance.totals(UI.currency, UI.account);
  const checks = visibleChecks();
  const projection = Finance.projection(UI.currency, UI.account, UI.chartRange);
  const banks = state.banks
    .map((b) => ({
      b,
      accounts: permittedAccounts().filter(
        (a) =>
          a.bankId === b.id && a.currency === UI.currency && (!UI.account || a.id === UI.account)
      )
    }))
    .filter((x) => x.accounts.length);
  const activeBooks = state.books.filter((b) =>
    ['active', 'partial'].includes(Domain.bookState(b))
  );
  const book = activeBooks[0];
  const upcoming = checks.filter((c) => isCommitted(c) && c.dueDate <= addDays(today(), 7)).length;
  return (
    heading(
      'Resumen financiero',
      'Una visión clara de tus fondos, compromisos y próximos movimientos.',
      button('Exportar resumen', 'export', '', 'down') +
        button('Emitir cheque', 'issue', 'primary', 'plus') +
        button(
          '',
          'customize-dashboard',
          'icon quiet',
          'settings',
          'aria-label="Personalizar dashboard" title="Personalizar dashboard"'
        ),
      `VISIÓN GENERAL · ${new Date().toLocaleDateString('es-PY', { day: 'numeric', month: 'long', year: 'numeric' }).toUpperCase()}`
    ) +
    filterBar() +
    `<div class="stats"><section class="card stat main" data-widget="balance"><div class="stat-label">Saldo bancario registrado ${icon('wallet')}</div><div class="stat-value money">${Money.format(t.registered, UI.currency)}</div><div class="stat-note"><span class="dot"></span>${banks.reduce((n, b) => n + b.accounts.length, 0)} cuentas · ${UI.currency}</div></section><section class="card stat" data-widget="committed"><div class="stat-label">Importe comprometido ${icon('check')}</div><div class="stat-value money">${Money.format(t.committed, UI.currency)}</div><div class="stat-note">${checks.filter(isCommitted).length} cheques pendientes de débito</div></section><section class="card stat" data-widget="projected"><div class="stat-label">Saldo proyectado ${icon('chart')}</div><div class="stat-value money ${t.projected < 0 ? 'negative' : ''}">${Money.format(t.projected, UI.currency)}</div><div class="stat-note"><span class="dot"></span>Incluye ingresos y egresos previstos</div></section><section class="card stat" data-widget="available"><div class="stat-label">Cheques disponibles ${icon('book')}</div><div class="stat-value">${checks.filter((c) => c.status === 'available').length}<span style="font-size:12px;letter-spacing:0;color:var(--muted);font-weight:400;margin-left:8px">hojas</span></div><div class="stat-note">${activeBooks.length} chequeras habilitadas</div></section></div><div class="dashboard-grid"><section class="card card-pad wide"><div class="card-head"><div><h2>Flujo financiero proyectado</h2><p>Saldo acumulado y obligaciones por fecha de pago</p></div><div class="segmented">${[30, 60, 90].map((n) => button(n + ' días', 'range:' + n, UI.chartRange === n ? 'active' : '')).join('')}</div></div><div class="chart-summary"><strong class="money">${Money.format(projection.at(-1)?.balance || 0, UI.currency)}</strong><span class="muted small">al ${fmtDate(projection.at(-1)?.date, true)}</span><span class="spacer"></span><div class="legend"><span><i style="background:var(--green)"></i>Saldo</span><span><i style="background:#c7dcd1"></i>Débitos</span></div></div>${lineChart(projection)}<div class="chart-caption">Los cheques pendientes son compromisos. Los cheques recibidos se consideran ingresos previstos hasta su cobro.</div></section><section class="card card-pad"><div class="card-head"><h2>Posición por banco</h2>${button('Ver cuentas', 'nav:accounts', 'link', '', 'aria-label="Ver cuentas bancarias"')}</div>${
      banks
        .map(({ b, accounts }) => {
          const value = Money.sum(accounts.map((a) => Finance.account(a.id).registered));
          return `<div class="bank-row">${bankLogo(b)}<div><strong class="small">${esc(b.name)}</strong><small>${accounts.length} ${accounts.length === 1 ? 'cuenta' : 'cuentas'} en ${UI.currency}</small></div><span class="spacer"></span><div class="amount money">${Money.format(value, UI.currency, true)}<small>${t.registered ? Math.round((value / t.registered) * 100) : 0}% del saldo</small></div></div>`;
        })
        .join('') || empty('Sin cuentas', 'Registre una cuenta bancaria.')
    }<div class="status-summary"><div><strong>${state.books.length}</strong><small>Chequeras</small></div><div><strong>${checks.filter((c) => c.amount > 0).length}</strong><small>Utilizados</small></div><div><strong class="positive">${checks.filter((c) => ['paid', 'reconciled'].includes(c.status)).length}</strong><small>Cobrados</small></div><div><strong class="negative">${checks.filter((c) => c.status === 'rejected').length}</strong><small>Rechazados</small></div></div></section></div>${upcoming ? `<div class="alert-strip">${icon('calendar')}<span><strong>${upcoming} cheques próximos a pago o atrasados.</strong> Revise la previsión de fondos de los próximos 7 días.</span><span class="spacer"></span>${button('Ver calendario →', 'nav:calendar', 'link')}</div>` : '<div style="height:20px"></div>'}<div class="dashboard-grid"><section class="card wide"><div class="card-head" style="padding:21px 22px 0"><div><h2>Próximos compromisos</h2><p>Cheques propios que requieren previsión de fondos</p></div>${button('Ver todos →', 'nav:checks', 'link')}</div>${checkTable(
      checks.filter(isCommitted).sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
      'checks',
      true
    )}</section><section class="card card-pad"><div class="card-head"><h2>Inventario de chequeras</h2>${button('', 'nav:books', 'icon quiet', 'arrow', 'aria-label="Ver chequeras"')}</div>${
      book
        ? `<div class="flex">${bankLogo(find('banks', find('accounts', book.accountId).bankId))}<div><strong class="small">${esc(book.code)}</strong><p class="muted small">${esc(find('accounts', book.accountId).alias)}</p></div></div><div class="mini-checks">${state.checks
            .filter((c) => c.bookId === book.id)
            .map(
              (c) =>
                `<button data-action="detail:checks:${c.id}" style="${statusStyle(c.status)}" title="${esc(c.number)} · ${statusLabels[c.status]}" aria-label="Cheque ${esc(c.number)}: ${statusLabels[c.status]}">${Number(c.number) % 100 || '00'}</button>`
            )
            .join(
              ''
            )}</div><div class="flex between small muted"><span class="mono">${book.start} — ${book.end}</span><strong class="positive">${state.checks.filter((c) => c.bookId === book.id && c.status === 'available').length} disponibles</strong></div><div class="divider"></div><div class="legend wrap">${['available', 'pending', 'issued', 'paid', 'void'].map((s) => `<span><i style="background:${statusColors[s][0]}"></i>${statusLabels[s]}</span>`).join('')}</div>`
        : empty('Inventario vacío', 'Registre su primera chequera.')
    }</section></div><div style="margin-top:22px">${button('Ver todos los indicadores y análisis', 'metrics', 'quiet', 'chart')}</div>`
  );
}
function booksPage() {
  if (UI.selectedBook) {
    const b = find('books', UI.selectedBook),
      a = find('accounts', b.accountId),
      checks = visibleChecks().filter((c) => c.bookId === b.id);
    return (
      heading(
        esc(b.code || b.id),
        'Serie ' + esc(b.series) + ' · ' + esc(find('banks', a.bankId).name) + ' · ' + esc(a.alias),
        button('Volver', 'back-books', '', 'left') +
          button('Historial', 'book-history:' + b.id, '', 'clock') +
          button('Administrar estado', 'book-status:' + b.id, '', 'lock') +
          button('Emitir cheque', 'issue:' + b.id, 'primary', 'plus')
      ) +
      `<div class="card card-pad" style="margin-bottom:20px"><div class="flex between wrap"><div><span class="mono">${b.start} — ${b.end}</span> &nbsp; ${badge(Domain.bookState(b))}<p class="muted small" style="margin-top:8px">${esc(b.responsible || 'Sin responsable')} · ${esc(b.location || 'Sin ubicación')}</p></div><div class="flex"><strong>${checks.filter((c) => c.status === 'available').length}</strong><span class="muted small">hojas disponibles</span></div></div></div>` +
      filterBar({ status: true, views: true }) +
      (UI.view === 'table' ? `<div class="card">${checkTable(checks)}</div>` : checkViews(checks))
    );
  }
  return (
    heading(
      'Chequeras',
      'El inventario físico, conectado con cada operación.',
      button('Registrar chequera', 'new:books', 'primary', 'plus')
    ) +
    filterBar() +
    `<div class="book-grid">${
      state.books
        .filter((b) => {
          const a = find('accounts', b.accountId);
          return (
            permittedAccounts().some((x) => x.id === a.id) &&
            a.currency === UI.currency &&
            (!UI.account || a.id === UI.account)
          );
        })
        .map((b) => {
          const a = find('accounts', b.accountId),
            bank = find('banks', a.bankId),
            checks = state.checks.filter((c) => c.bookId === b.id),
            av = checks.filter((c) => c.status === 'available').length;
          return `<section class="card book-card"><div class="flex between">${bankLogo(bank)}${badge(Domain.bookState(b))}</div><h2>${esc(b.code || b.id)}</h2><p class="book-meta">${esc(bank.name)} · ${esc(a.alias)}</p><div class="mini-checks">${checks
            .slice(0, 50)
            .map(
              (c) =>
                `<button style="${statusStyle(c.status)}" data-action="detail:checks:${c.id}" title="${esc(c.number)} · ${statusLabels[c.status]}" aria-label="Cheque ${esc(c.number)}: ${statusLabels[c.status]}"></button>`
            )
            .join(
              ''
            )}</div><p class="mono small muted" style="margin-bottom:17px">${b.start} — ${b.end} &nbsp;·&nbsp; Serie ${esc(b.series)}</p><div class="book-bottom"><span class="small"><strong>${av}</strong><span class="muted"> / ${checks.length} disponibles</span></span>${button('Abrir chequera', 'book:' + b.id, 'link', 'arrow')}</div></section>`;
        })
        .join('') ||
      `<div class="card">${empty('No hay chequeras registradas', 'Cree una cuenta bancaria y registre su primer rango de numeración.', button('Registrar chequera', 'new:books', 'primary', 'plus'))}</div>`
    }</div>`
  );
}
function checkViews(rows, type = 'checks') {
  if (!rows.length) return empty('Sin resultados', 'Cambie los filtros para encontrar cheques.');
  if (UI.view === 'table') return `<div class="card">${checkTable(rows, type)}</div>`;
  if (UI.view === 'timeline')
    return `<div class="card card-pad timeline">${rows
      .filter((c) => c.amount > 0)
      .sort((a, b) => b.issueDate.localeCompare(a.issueDate))
      .slice(0, 100)
      .map(
        (c) =>
          `<div class="event"><div class="flex between"><strong class="small">${fmtDate(c.dueDate)} · #${esc(c.number)}</strong>${badge(c.status)}</div><p>${esc(c.drawer || state.beneficiaries.find((b) => b.id === c.beneficiaryId)?.name)} · ${Money.format(c.amount, c.currency)}</p>${button('Ver operación', 'detail:' + type + ':' + c.id, 'link')}</div>`
      )
      .join('')}</div>`;
  return `<div class="${UI.view === 'grid' ? 'cheque-grid' : 'check-cards'}">${rows.map((c) => `<button class="${UI.view === 'grid' ? 'cheque-tile' : 'card card-pad stack'}" style="${statusStyle(c.status)}" data-action="detail:${type}:${c.id}"><span class="flex between" style="width:100%"><strong class="mono">#${esc(c.number)}</strong>${icon('check')}</span>${badge(c.status)}${UI.view === 'cards' ? `<strong class="small" style="white-space:normal;text-align:left">${esc(c.drawer || state.beneficiaries.find((b) => b.id === c.beneficiaryId)?.name || 'Sin asignar')}</strong><span class="money">${Money.format(c.amount, c.currency)}</span><small class="muted">Pago: ${fmtDate(c.dueDate)}</small>` : `<small>${c.amount ? Money.format(c.amount, c.currency, true) : 'Serie ' + esc(c.series)}</small>`}</button>`).join('')}</div>`;
}
function checksPage(received = false) {
  const type = received ? 'received' : 'checks',
    rows = visibleChecks(type);
  return (
    heading(
      received ? 'Cheques recibidos' : 'Cheques emitidos',
      received
        ? 'Cheques de terceros: recepción, custodia, depósito y recuperación.'
        : 'Del primer número disponible a la conciliación bancaria.',
      received
        ? button('Registrar recibido', 'new:received', 'primary', 'plus')
        : button('Emisión por lotes', 'batch', '', 'list') +
            button('Emitir cheque', 'issue', 'primary', 'plus')
    ) +
    filterBar({ status: true, views: true, dates: true }) +
    `<div class="flex between" style="margin-bottom:17px"><span class="muted small">${rows.length} cheques · ${UI.currency} · ${received ? 'Cartera de terceros' : 'Inventario propio'}</span><div class="flex">${button('Columnas', 'columns', 'quiet', 'columns')}${button('Exportar CSV', 'export', '', 'down')}</div></div>` +
    checkViews(rows, type)
  );
}
function banksPage() {
  return (
    heading(
      'Entidades bancarias',
      'Instituciones, contactos y configuraciones de impresión.',
      button('Registrar banco', 'new:banks', 'primary', 'plus')
    ) +
    `<div class="entity-grid">${state.banks.map((b) => `<section class="card card-pad"><div class="flex between">${bankLogo(b)}${badge(b.status)}</div><h2 style="margin:18px 0 5px">${esc(b.name)}</h2><p class="muted small">Código ${esc(b.code)} · ${state.accounts.filter((a) => a.bankId === b.id).length} cuentas asociadas</p><div class="detail-grid"><div><dt>Contacto</dt><dd>${esc(b.contact || '—')}</dd></div><div><dt>Teléfono</dt><dd>${esc(b.phone || '—')}</dd></div></div><p class="muted small">${esc(b.observations || 'Sin observaciones')}</p><div class="divider"></div><div class="flex between">${button('Editar entidad', 'edit:banks:' + b.id, 'link', 'edit')}${button('Plantilla', 'template:' + b.id, '', 'print')}</div></section>`).join('') || empty('Su primera entidad bancaria', 'Registre el banco antes de crear una cuenta.')}</div>`
  );
}
function accountsPage() {
  return (
    heading(
      'Cuentas bancarias',
      'Saldos registrados, información bancaria y proyección, por separado.',
      button('Registrar movimiento', 'new:movement', '', 'plus') +
        button('Nueva cuenta', 'new:accounts', 'primary', 'plus')
    ) +
    filterBar() +
    `<div class="entity-grid">${
      permittedAccounts()
        .filter((a) => a.currency === UI.currency && (!UI.account || a.id === UI.account))
        .map((a) => {
          const b = find('banks', a.bankId),
            f = Finance.account(a.id);
          return `<section class="card card-pad"><div class="flex between">${bankLogo(b)}<span class="badge">${a.currency} · ${esc(a.type)}</span></div><h2 style="margin:18px 0 7px">${esc(a.alias)}</h2><p class="mono muted small">${esc(a.number)}</p><div class="detail-grid"><div class="full"><dt>Saldo registrado en el sistema</dt><dd style="font-size:25px;font-weight:600" class="money">${Money.format(f.registered, a.currency)}</dd></div><div><dt>Comprometido</dt><dd class="money">${Money.format(f.committed, a.currency)}</dd></div><div><dt>Saldo proyectado</dt><dd class="money ${f.projected < 0 ? 'negative' : 'positive'}">${Money.format(f.projected, a.currency)}</dd></div><div><dt>Saldo conciliado</dt><dd class="money">${Money.format(f.reconciled, a.currency)}</dd></div><div><dt>Último saldo informado por banco</dt><dd class="money">${f.bankBalance === null ? 'No informado' : Money.format(f.bankBalance, a.currency)}</dd></div></div><div class="book-bottom">${badge(a.status)}<div class="flex">${button('Editar', 'edit:accounts:' + a.id, 'quiet', 'edit')}${button('Movimientos', 'ledger:' + a.id, 'link', 'arrow')}</div></div></section>`;
        })
        .join('') ||
      empty('Sin cuentas en esta moneda', 'Registre una cuenta o cambie el filtro de moneda.')
    }</div>`
  );
}
function beneficiariesPage() {
  const q = UI.query.toLowerCase();
  const rows = state.beneficiaries.filter((b) =>
    [b.name, b.document, b.type].some((v) => String(v).toLowerCase().includes(q))
  );
  return (
    heading(
      'Beneficiarios',
      'Una ficha única para cada persona, proveedor y acreedor.',
      button('Nuevo beneficiario', 'new:beneficiaries', 'primary', 'plus')
    ) +
    `<div class="toolbar"><input type="search" id="table-search" placeholder="Buscar nombre o documento…" aria-label="Buscar beneficiario" value="${esc(UI.query)}"><span class="spacer"></span><select id="currency-filter" aria-label="Moneda de importes">${Object.keys(
      currencies
    )
      .map((c) => `<option ${c === UI.currency ? 'selected' : ''}>${c}</option>`)
      .join(
        ''
      )}</select>${button('Exportar', 'export', '', 'down')}</div><div class="card"><div class="table-wrap"><table><thead><tr><th>Beneficiario</th><th>Identificación</th><th>Tipo</th><th class="num">Pagos emitidos · ${UI.currency}</th><th class="num">Pendiente de débito</th><th></th></tr></thead><tbody>${rows
      .map((b) => {
        const total = Money.sum(
          state.checks
            .filter(
              (c) =>
                c.beneficiaryId === b.id &&
                c.currency === UI.currency &&
                !['void', 'replaced'].includes(c.status)
            )
            .map((c) => c.amount)
        );
        return `<tr><td><strong>${esc(b.name)}</strong><small>${esc(b.email || b.phone || 'Sin contacto registrado')}</small></td><td class="mono">${esc(b.document)}</td><td>${esc(b.type)}</td><td class="num money">${Money.format(total, UI.currency)}</td><td class="num money">${Money.format(Finance.exposure(b.id, UI.currency), UI.currency)}</td><td>${button('Historial', 'beneficiary:' + b.id, 'link')}${button('', 'edit:beneficiaries:' + b.id, 'icon quiet', 'edit', `aria-label="Editar ${esc(b.name)}"`)}</td></tr>`;
      })
      .join(
        ''
      )}</tbody></table></div>${!rows.length ? empty('Sin beneficiarios', 'Registre un beneficiario para emitir cheques.') : ''}</div>`
  );
}
function ordersPage() {
  const rows = state.orders.filter((o) => o.currency === UI.currency);
  return (
    heading(
      'Órdenes de pago',
      'Documente obligaciones y controle su cobertura con cheques.',
      button('Registrar factura', 'new:invoices', '', 'file') +
        button('Nueva orden', 'new:orders', 'primary', 'plus')
    ) +
    filterBar() +
    `<div class="card"><div class="table-wrap"><table><thead><tr><th>Orden / referencia</th><th>Beneficiario</th><th>Fecha prevista</th><th class="num">Obligación</th><th class="num">Saldo por instrumentar</th><th></th></tr></thead><tbody>${rows
      .map((o) => {
        const allocated = Money.sum(
            state.allocations
              .filter(
                (a) =>
                  a.orderId === o.id &&
                  !['void', 'replaced'].includes(find('checks', a.checkId).status)
              )
              .map((a) => a.amount)
          ),
          remaining = o.amount - allocated;
        return `<tr><td><strong>${esc(o.reference)}</strong><small>${esc(o.concept)}</small></td><td>${esc(find('beneficiaries', o.beneficiaryId).name)}</td><td>${fmtDate(o.dueDate)}</td><td class="num money">${Money.format(o.amount, o.currency)}</td><td class="num money ${remaining ? '' : 'positive'}">${Money.format(remaining, o.currency)}</td><td>${remaining ? button('Emitir', 'issue-order:' + o.id, 'link', 'arrow') : badge('approved')}</td></tr>`;
      })
      .join(
        ''
      )}</tbody></table></div>${!rows.length ? empty('No hay órdenes pendientes', 'Registre una obligación para asociar su emisión.') : ''}</div><div class="card card-pad" style="margin-top:20px"><div class="card-head"><h2>Facturas registradas</h2><span class="muted small">${state.invoices.length} documentos</span></div>${state.invoices.length ? `<div class="table-wrap"><table><thead><tr><th>Factura</th><th>Beneficiario</th><th class="num">Importe</th></tr></thead><tbody>${state.invoices.map((i) => `<tr><td class="mono">${esc(i.reference)}</td><td>${esc(find('beneficiaries', i.beneficiaryId).name)}</td><td class="num">${Money.format(i.amount, i.currency)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted small">Las facturas pueden vincularse a órdenes de pago y cheques.</p>'}</div>`
  );
}
function approvalsPage() {
  const rows = visibleChecks().filter((c) => c.status === 'pending');
  return (
    heading(
      'Aprobaciones',
      'Separación de funciones y control de límites antes de emitir.',
      button('Ver matriz de permisos', 'permissions', '', 'approval')
    ) +
    filterBar() +
    `<div class="alert-strip">${icon('approval')}<span>El emisor no puede aprobar su propio cheque. A partir del umbral configurado se exigen dos aprobadores distintos.</span></div><div class="card"><div class="table-wrap"><table><thead><tr><th>Cheque</th><th>Beneficiario / emisor</th><th class="num">Importe</th><th>Aprobaciones</th><th></th></tr></thead><tbody>${rows
      .map((c) => {
        const count = state.approvals.filter((a) => a.checkId === c.id).length,
          needed = c.amount >= state.config.doubleThreshold[c.currency] ? 2 : 1;
        return `<tr><td><strong class="mono">#${esc(c.number)}</strong><small>${fmtDate(c.dueDate)}</small></td><td>${esc(find('beneficiaries', c.beneficiaryId).name)}<small>Emitido por ${esc(state.users.find((u) => u.id === c.issuerId)?.name || '—')}</small></td><td class="num money">${Money.format(c.amount, c.currency)}</td><td>${count} / ${needed}<small>${needed === 2 ? 'Doble autorización' : 'Autorización simple'}</small></td><td>${button('Revisar', 'detail:checks:' + c.id, 'quiet', 'eye')}${button('Aprobar', 'approve:' + c.id, 'primary', 'tick', Auth.can('approve', c.accountId) ? '' : 'disabled')}</td></tr>`;
      })
      .join(
        ''
      )}</tbody></table></div>${!rows.length ? empty('Todo revisado', 'No hay emisiones pendientes de aprobación en este filtro.') : ''}</div>`
  );
}
function calendarEvents(date) {
  const ids = permittedAccounts()
    .filter((a) => a.currency === UI.currency && (!UI.account || a.id === UI.account))
    .map((a) => a.id);
  return [
    ...state.checks
      .filter((c) => ids.includes(c.accountId) && isCommitted(c) && c.dueDate === date)
      .map((c) => ({
        type: 'checks',
        id: c.id,
        label: 'Débito #' + c.number,
        amount: -c.amount,
        currency: c.currency,
        accountId: c.accountId
      })),
    ...state.received
      .filter(
        (c) =>
          ids.includes(c.accountId) &&
          ['received', 'deposited'].includes(c.status) &&
          c.dueDate === date
      )
      .map((c) => ({
        type: 'received',
        id: c.id,
        label: 'Cobro #' + c.number,
        amount: c.amount,
        currency: c.currency,
        accountId: c.accountId
      })),
    ...state.transactions
      .filter((t) => ids.includes(t.accountId) && t.planned && t.date === date)
      .map((t) => ({
        type: 'movement',
        id: t.id,
        label: t.reason,
        amount: t.amount,
        currency: t.currency,
        accountId: t.accountId
      })),
    ...state.orders
      .filter(
        (o) =>
          o.currency === UI.currency &&
          o.dueDate === date &&
          Money.sum(
            state.allocations
              .filter(
                (a) =>
                  a.orderId === o.id &&
                  !['void', 'replaced'].includes(find('checks', a.checkId).status)
              )
              .map((a) => a.amount)
          ) < o.amount
      )
      .map((o) => ({
        type: 'order',
        id: o.id,
        label: o.reference + ' · sin instrumentar',
        amount: -(
          o.amount -
          Money.sum(
            state.allocations
              .filter(
                (a) =>
                  a.orderId === o.id &&
                  !['void', 'replaced'].includes(find('checks', a.checkId).status)
              )
              .map((a) => a.amount)
          )
        ),
        currency: o.currency
      }))
  ];
}
function calendarPage() {
  const current = new Date(UI.calendarDate + 'T12:00:00');
  const title = current.toLocaleDateString(
    'es-PY',
    UI.calendarView === 'year' ? { year: 'numeric' } : { month: 'long', year: 'numeric' }
  );
  let body = '';
  if (UI.calendarView === 'year') {
    body = `<div class="calendar-year">${Array.from({ length: 12 }, (_, m) => {
      const month = `${current.getFullYear()}-${String(m + 1).padStart(2, '0')}`,
        events = Array.from(
          { length: new Date(current.getFullYear(), m + 1, 0).getDate() },
          (_, i) => calendarEvents(month + '-' + String(i + 1).padStart(2, '0'))
        ).flat();
      return `<section class="card month-card"><h3 style="text-transform:capitalize">${new Date(current.getFullYear(), m, 1).toLocaleDateString('es-PY', { month: 'long' })}</h3><p class="muted small" style="margin-top:8px">${events.length} operaciones previstas</p>${button('Abrir mes', 'calendar-month:' + month, 'link', 'arrow')}</section>`;
    }).join('')}</div>`;
  } else if (UI.calendarView === 'day') {
    body = dayContent(UI.calendarDate);
  } else {
    let start, end;
    if (UI.calendarView === 'week') {
      start = addDays(UI.calendarDate, -((current.getDay() + 6) % 7));
      end = 7;
    } else {
      const first = `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, '0')}-01`;
      start = addDays(first, -((new Date(first + 'T12:00:00').getDay() + 6) % 7));
      end = 42;
    }
    body = `<div class="card"><div class="calendar-grid">${['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((d) => `<div class="cal-head">${d}</div>`).join('')}${Array.from(
      { length: end },
      (_, i) => {
        const date = addDays(start, i),
          events = calendarEvents(date),
          holiday = state.config.holidays.includes(date);
        return `<button class="calendar-day ${date === today() ? 'today' : ''} ${date.slice(5, 7) !== UI.calendarDate.slice(5, 7) ? 'off' : ''} ${holiday ? 'holiday' : ''}" data-action="day:${date}" aria-label="${fmtDate(date)}, ${events.length} operaciones${holiday ? ', feriado' : ''}"><strong class="mono">${Number(date.slice(8))}</strong>${holiday ? '<small class="muted"> · Feriado</small>' : ''}${events
          .slice(0, 3)
          .map(
            (e) =>
              `<span class="cal-event" style="${e.amount < 0 ? 'background:var(--bg);color:var(--muted)' : ''}">${e.amount < 0 ? '↗' : '↙'} ${esc(e.label)}</span>`
          )
          .join(
            ''
          )}${events.length > 3 ? `<small class="muted">+${events.length - 3} más</small>` : ''}</button>`;
      }
    ).join('')}</div></div>`;
  }
  const proj = Finance.projection(UI.currency, UI.account, 30);
  return (
    heading(
      'Calendario financiero',
      'Anticipá cada cobro, débito y necesidad de fondos.',
      button('Movimiento previsto', 'new:planned', '', 'plus')
    ) +
    filterBar() +
    `<div class="toolbar"><div class="flex">${button('', 'calendar-prev', 'icon', 'left', 'aria-label="Período anterior"')}<h2 style="text-transform:capitalize;min-width:150px">${esc(title)}</h2>${button('', 'calendar-next', 'icon', 'chevron', 'aria-label="Período siguiente"')}${button('Hoy', 'calendar-today', 'quiet')}</div><span class="spacer"></span><div class="segmented">${[
      ['day', 'Día'],
      ['week', 'Semana'],
      ['month', 'Mes'],
      ['year', 'Año']
    ]
      .map(([v, n]) => button(n, 'calendar-view:' + v, v === UI.calendarView ? 'active' : ''))
      .join(
        ''
      )}</div></div>${body}<div class="card card-pad" style="margin-top:20px"><div class="card-head"><h2>Saldo acumulado · próximos 30 días</h2><span class="small muted">${UI.currency}</span></div>${lineChart(proj)}<p class="muted small">Las órdenes sin instrumentar se muestran como obligaciones pendientes. La proyección monetaria incluye cheques y movimientos previstos registrados.</p></div>`
  );
}
function dayContent(date) {
  const events = calendarEvents(date);
  return `<section class="card card-pad"><div class="card-head"><h2>${fmtDate(date)}</h2>${state.config.holidays.includes(date) ? '<span class="badge">Feriado parametrizado</span>' : ''}</div>${events.length ? events.map((e) => `<div class="bank-row">${icon(e.amount < 0 ? 'up' : 'down')}<div><strong class="small">${esc(e.label)}</strong><small>${esc(state.accounts.find((a) => a.id === e.accountId)?.alias || 'Obligación sin instrumentar')}</small></div><span class="spacer"></span><strong class="money small ${e.amount < 0 ? 'negative' : 'positive'}">${Money.format(e.amount, e.currency)}</strong>${['checks', 'received'].includes(e.type) ? button('Ver', 'detail:' + e.type + ':' + e.id, 'link') : ''}</div>`).join('') : empty('Día sin operaciones', 'No hay cobros, débitos ni compromisos registrados para esta fecha.')}<div class="divider"></div><h3>Saldo proyectado al cierre por cuenta</h3>${permittedAccounts()
    .filter((a) => a.currency === UI.currency && (!UI.account || a.id === UI.account))
    .map((a) => {
      const value = Finance.projection(a.currency, a.id, 1, date)[0].balance;
      return `<div class="bank-row"><span class="small">${esc(a.alias)}</span><span class="spacer"></span><strong class="small money ${value < 0 ? 'negative' : ''}">${Money.format(value, a.currency)}</strong></div>`;
    })
    .join('')}</section>`;
}
function reconciliationPage() {
  const ids = permittedAccounts()
    .filter((a) => a.currency === UI.currency && (!UI.account || a.id === UI.account))
    .map((a) => a.id);
  const matched = (key, id) => state.reconciliations.some((r) => r.active && r[key] === id);
  const tx = state.transactions.filter(
    (t) => ids.includes(t.accountId) && !t.planned && !matched('transactionId', t.id)
  );
  const statements = state.statements.filter(
    (s) => ids.includes(s.accountId) && !matched('statementId', s.id)
  );
  return (
    heading(
      'Conciliación bancaria',
      'Compare la información del banco con los movimientos registrados.',
      button('Cerrar período', 'close-period', '', 'lock') +
        button('Importar CSV', 'import-statement', '', 'up') +
        button('Registrar extracto', 'new:statement', 'primary', 'plus')
    ) +
    filterBar() +
    `<div class="alert-strip">${icon('reconcile')}<span>Las coincidencias son sugerencias. Revise cuenta, moneda, fecha, referencia e importe antes de confirmar.</span></div><div class="reconcile-grid"><section class="card card-pad"><div class="card-head"><h2>Registros del sistema</h2><span class="badge">${tx.length} pendientes</span></div>${tx.map((t) => `<div class="reconcile-row"><div>${icon(t.amount < 0 ? 'up' : 'down')}</div><div><strong class="small">${esc(t.reason)}</strong><p class="muted small">${fmtDate(t.date)} · ${esc(find('accounts', t.accountId).alias)}</p></div><span class="spacer"></span><strong class="small money">${Money.format(t.amount, t.currency)}</strong>${button('Asociar', 'match:' + t.id, 'link')}</div>`).join('') || empty('Sin pendientes', 'Todos los movimientos del sistema están conciliados.')}</section><section class="card card-pad"><div class="card-head"><h2>Información del banco</h2><span class="badge">${statements.length} pendientes</span></div>${
      statements
        .map((s) => {
          const suggestions = tx.filter(
            (t) => t.accountId === s.accountId && t.amount === s.amount && t.currency === s.currency
          );
          return `<div class="reconcile-row ${suggestions.length ? 'match' : ''}"><div><strong class="small">${esc(s.description || s.reference)}</strong><p class="muted small">${fmtDate(s.date)} · ${esc(s.reference)}</p><small class="${suggestions.length ? 'positive' : 'muted'}">${suggestions.length ? 'Coincidencia de importe disponible' : 'Sin correspondencia'}</small></div><span class="spacer"></span><strong class="small money">${Money.format(s.amount, s.currency)}</strong>${suggestions.length ? button('Revisar', 'match:' + suggestions[0].id + ':' + s.id, 'link') : button('Regularizar', 'regularize:' + s.id, 'link')}</div>`;
        })
        .join('') ||
      empty('Sin extractos pendientes', 'Registre movimientos o importe un extracto CSV.')
    }</section></div><section class="card card-pad" style="margin-top:20px"><div class="card-head"><h2>Conciliaciones confirmadas</h2><span class="small muted">${state.closedPeriods.length} períodos cerrados</span></div><div class="table-wrap"><table><thead><tr><th>Fecha</th><th>Cuenta</th><th>Referencia bancaria</th><th class="num">Importe</th><th>Estado</th><th></th></tr></thead><tbody>${state.reconciliations
      .filter((r) => ids.includes(r.accountId))
      .map((r) => {
        const t = find('transactions', r.transactionId),
          s = find('statements', r.statementId);
        return `<tr><td>${fmtDate(r.date)}</td><td>${esc(find('accounts', r.accountId).alias)}</td><td class="mono">${esc(s.reference)}</td><td class="num money">${Money.format(t.amount, t.currency)}</td><td>${r.active ? badge('reconciled') : '<span class="muted small">Revertida</span>'}</td><td>${r.active ? button('Revertir', 'reverse:' + r.id, 'link') : ''}</td></tr>`;
      })
      .join('')}</tbody></table></div></section>`
  );
}
const reportTypes = {
  inventory: 'Inventario de cheques',
  books: 'Estado de chequeras',
  issued: 'Cheques emitidos',
  received: 'Cheques recibidos',
  paid: 'Cheques cobrados',
  rejected: 'Cheques rechazados',
  void: 'Cheques anulados',
  pending: 'Cheques pendientes',
  commitments: 'Compromisos financieros',
  cashflow: 'Flujo de caja',
  reconciliation: 'Conciliación bancaria',
  beneficiary: 'Historial por beneficiario',
  users: 'Operaciones por usuario',
  audit: 'Auditoría',
  projected: 'Saldos proyectados'
};
function reportData() {
  const rows = visibleChecks();
  const cols = [
    'Cheque',
    'Serie',
    'Banco',
    'Cuenta',
    'Beneficiario',
    'Moneda',
    'Importe',
    'Estado',
    'Fecha emisión',
    'Fecha pago',
    'Referencia'
  ];
  const checkRows = (list) =>
    list.map((c) => {
      const a = find('accounts', c.accountId);
      return [
        c.number,
        c.series || '',
        find('banks', a.bankId).name,
        a.alias,
        c.drawer || state.beneficiaries.find((b) => b.id === c.beneficiaryId)?.name || '',
        c.currency,
        Money.input(c.amount, c.currency),
        statusLabels[c.status],
        c.issueDate || '',
        c.dueDate || '',
        c.reference || ''
      ];
    });
  switch (UI.report) {
    case 'books':
      return {
        cols: ['Chequera', 'Cuenta', 'Serie', 'Inicio', 'Final', 'Estado', 'Disponibles'],
        rows: state.books
          .filter(
            (b) =>
              find('accounts', b.accountId).currency === UI.currency &&
              (!UI.account || b.accountId === UI.account)
          )
          .map((b) => [
            b.code || b.id,
            find('accounts', b.accountId).alias,
            b.series,
            b.start,
            b.end,
            bookLabels[Domain.bookState(b)],
            state.checks.filter((c) => c.bookId === b.id && c.status === 'available').length
          ])
      };
    case 'received':
      return { cols, rows: checkRows(visibleChecks('received')) };
    case 'cashflow':
    case 'projected':
      return {
        cols: ['Fecha', 'Moneda', 'Ingresos previstos', 'Débitos previstos', 'Saldo proyectado'],
        rows: Finance.projection(UI.currency, UI.account, 90)
          .filter(
            (p) => (!UI.dateFrom || p.date >= UI.dateFrom) && (!UI.dateTo || p.date <= UI.dateTo)
          )
          .map((p) => [
            p.date,
            UI.currency,
            Money.input(p.credit, UI.currency),
            Money.input(p.debit, UI.currency),
            Money.input(p.balance, UI.currency)
          ])
      };
    case 'audit':
    case 'users':
      return {
        cols: ['Fecha', 'Usuario', 'Operación', 'Entidad', 'Registro', 'Motivo', 'Resultado'],
        rows: state.audit
          .filter(
            (a) =>
              (!UI.dateFrom || a.at.slice(0, 10) >= UI.dateFrom) &&
              (!UI.dateTo || a.at.slice(0, 10) <= UI.dateTo) &&
              (!UI.query || JSON.stringify(a).toLowerCase().includes(UI.query.toLowerCase()))
          )
          .map((a) => [a.at, a.user, a.operation, a.entity, a.entityId, a.reason, a.result])
      };
    case 'reconciliation':
      return {
        cols: ['Fecha', 'Cuenta', 'Referencia', 'Importe', 'Moneda', 'Estado'],
        rows: state.statements
          .filter(
            (s) =>
              s.currency === UI.currency &&
              (!UI.account || s.accountId === UI.account) &&
              (!UI.dateFrom || s.date >= UI.dateFrom) &&
              (!UI.dateTo || s.date <= UI.dateTo)
          )
          .map((s) => [
            s.date,
            find('accounts', s.accountId).alias,
            s.reference,
            Money.input(s.amount, s.currency),
            s.currency,
            state.reconciliations.some((r) => r.active && r.statementId === s.id)
              ? 'Conciliado'
              : 'Pendiente'
          ])
      };
    default: {
      const filters = {
        issued: (c) => c.amount > 0,
        paid: (c) => ['paid', 'reconciled'].includes(c.status),
        rejected: (c) => c.status === 'rejected',
        void: (c) => c.status === 'void',
        pending: isCommitted,
        commitments: isCommitted,
        beneficiary: (c) => c.amount > 0
      };
      return { cols, rows: checkRows(filters[UI.report] ? rows.filter(filters[UI.report]) : rows) };
    }
  }
}
function reportsPage() {
  const report = reportData(),
    preview = report.rows.slice(0, 50);
  const checks = visibleChecks().filter((c) => c.amount > 0);
  const byBank = state.banks.map((b) => ({
    name: b.name,
    value: Money.sum(
      checks.filter((c) => find('accounts', c.accountId).bankId === b.id).map((c) => c.amount)
    )
  }));
  const byStatus = Object.entries(statusLabels)
    .map(([st, name]) => ({
      name,
      value: visibleChecks().filter((c) => c.status === st).length,
      count: visibleChecks().filter((c) => c.status === st).length
    }))
    .filter((x) => x.value);
  const byBen = state.beneficiaries
    .map((b) => ({
      name: b.name,
      value: Money.sum(checks.filter((c) => c.beneficiaryId === b.id).map((c) => c.amount))
    }))
    .filter((x) => x.value)
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - 5 + i);
    const prefix = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
    return {
      name: d.toLocaleDateString('es-PY', { month: 'long' }),
      value: Money.sum(checks.filter((c) => c.issueDate?.startsWith(prefix)).map((c) => c.amount))
    };
  });
  return (
    heading(
      'Reportes y análisis',
      'Información verificable para decidir y compartir.',
      button('Imprimir / PDF', 'print-report', '', 'print') +
        button('Exportar CSV', 'export', 'primary', 'down')
    ) +
    `<div class="toolbar"><select id="report-type" aria-label="Tipo de reporte">${Object.entries(
      reportTypes
    )
      .map(
        ([id, name]) =>
          `<option value="${id}" ${UI.report === id ? 'selected' : ''}>${name}</option>`
      )
      .join('')}</select></div>` +
    filterBar({ status: true, dates: true }) +
    `<div class="card"><div class="card-head" style="padding:20px 20px 0"><h2>${reportTypes[UI.report]}</h2><span class="muted small">${report.rows.length} registros · ${UI.currency}</span></div><div class="table-wrap"><table><thead><tr>${report.cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${preview.map((r) => `<tr>${r.map((v) => `<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${!preview.length ? empty('Sin datos para este reporte', 'Revise los filtros o registre operaciones.') : ''}<div class="table-bottom">Vista de hasta 50 registros. La exportación contiene todos los resultados filtrados.</div></div>${
      state.config.dashboardCharts
        ? `<div class="entity-grid" style="margin-top:20px"><section class="card card-pad"><div class="card-head"><h2>Emisión por período</h2></div>${barsChart(months)}</section><section class="card card-pad"><div class="card-head"><h2>Distribución por banco</h2></div>${barsChart(byBank)}</section><section class="card card-pad"><div class="card-head"><h2>Distribución por estado</h2></div>${barsChart(byStatus)}</section><section class="card card-pad"><div class="card-head"><h2>Distribución por beneficiario</h2></div>${barsChart(byBen)}</section><section class="card card-pad"><div class="card-head"><h2>Compromisos por mes de pago</h2></div>${barsChart([...new Set(checks.filter(isCommitted).map((c) => c.dueDate.slice(0, 7)))].sort().map((month) => ({ name: month, value: Money.sum(checks.filter((c) => isCommitted(c) && c.dueDate.startsWith(month)).map((c) => c.amount)) })))}</section><section class="card card-pad"><div class="card-head"><h2>Saldo y obligaciones futuras</h2></div>${barsChart(
            [
              {
                name: 'Saldo registrado',
                value: Finance.totals(UI.currency, UI.account).registered
              },
              {
                name: 'Obligaciones futuras',
                value: Finance.totals(UI.currency, UI.account).committed
              },
              { name: 'Débitos efectivos', value: Finance.totals(UI.currency, UI.account).debited }
            ]
          )}</section></div>`
        : ''
    }`
  );
}
function auditPage() {
  if (!Auth.can('audit'))
    return (
      heading('Auditoria', 'Acceso a trazabilidad del espacio.') +
      empty(
        'Acceso restringido',
        'Su perfil no tiene permiso para consultar la bitacora. Cambie el usuario de simulacion para probar un perfil auditor.'
      )
    );
  const rows = state.audit
    .filter(
      (a) =>
        !UI.query ||
        [a.user, a.operation, a.entity, a.reason, a.entityId]
          .join(' ')
          .toLowerCase()
          .includes(UI.query.toLowerCase())
    )
    .slice()
    .reverse();
  const p = paginate(rows);
  return (
    heading(
      'Auditoría y trazabilidad',
      'Cada operación conserva su autor, motivo y valores anteriores.'
    ) +
    `<div class="toolbar"><input type="search" id="table-search" aria-label="Buscar en auditoría" placeholder="Usuario, operación o registro…" value="${esc(UI.query)}"><span class="spacer"></span>${button('Exportar bitácora', 'export', '', 'down')}</div><div class="card"><div class="table-wrap"><table><thead><tr><th>Fecha y hora</th><th>Usuario</th><th>Operación</th><th>Entidad / identificador</th><th>Motivo</th><th>Resultado</th><th></th></tr></thead><tbody>${p.rows.map((a) => `<tr><td class="small">${fmtTime(a.at)}</td><td>${esc(a.user)}<small>${esc(a.userId)}</small></td><td>${esc(a.operation)}</td><td>${esc(a.entity)}<small class="mono">${esc(a.entityId.slice(0, 18))}</small></td><td style="max-width:220px;white-space:normal">${esc(a.reason)}</td><td><span class="badge">${esc(a.result)}</span></td><td>${button('Ver valores', 'audit-detail:' + a.id, 'link')}</td></tr>`).join('')}</tbody></table></div>${!rows.length ? empty('La bitácora está vacía', 'Las próximas operaciones aparecerán aquí.') : p.footer}</div><p class="form-note" style="margin-top:16px">La interfaz no permite editar ni eliminar eventos. En esta demostración el almacenamiento pertenece al navegador; la inmutabilidad verificable debe implementarse en el backend.</p>`
  );
}
function permissionsTable() {
  return `<div class="table-wrap"><table class="permission"><thead><tr><th>Perfil</th>${['manage', 'issue', 'transition', 'approve', 'sign', 'reconcile', 'config', 'export', 'audit'].map((p) => `<th>${{ manage: 'Maestros', issue: 'Emitir', transition: 'Operar', approve: 'Aprobar', sign: 'Firmar', reconcile: 'Conciliar', config: 'Configurar', export: 'Exportar', audit: 'Auditar' }[p]}</th>`).join('')}</tr></thead><tbody>${Object.entries(
    roles
  )
    .map(
      ([name, perms]) =>
        `<tr><td>${name}</td>${['manage', 'issue', 'transition', 'approve', 'sign', 'reconcile', 'config', 'export', 'audit'].map((p) => `<td>${perms.includes(p) ? '<span class="positive">✓</span>' : '<span class="muted">—</span>'}</td>`).join('')}</tr>`
    )
    .join('')}</tbody></table></div>`;
}
function settingsPage() {
  return (
    heading('Configuración', 'Parámetros de operación, impresión, permisos y datos locales.') +
    `<div class="dashboard-grid"><section class="card card-pad wide"><div class="card-head"><h2>Operación y autorizaciones</h2></div><div style="margin-bottom:18px">${button('Reglas por tipo de cheque', 'type-rules', '', 'calendar')}</div><form data-form="configuration"><div class="form-grid"><label class="full flex"><input type="checkbox" name="requireApproval" ${state.config.requireApproval ? 'checked' : ''}>Solicitar aprobación en cada emisión</label><label class="full flex"><input type="checkbox" name="allowOverdraft" ${state.config.allowOverdraft ? 'checked' : ''}>Permitir excepción explícita de fondos con justificación</label><label class="full flex"><input type="checkbox" name="dashboardCharts" ${state.config.dashboardCharts ? 'checked' : ''}>Mostrar gráficos adicionales en reportes</label>${Object.keys(
      currencies
    )
      .map(
        (c) =>
          field(
            'Doble aprobación desde · ' + c,
            'threshold_' + c,
            'text',
            Money.input(state.config.doubleThreshold[c], c),
            'required inputmode="decimal"'
          ) +
          field(
            'Autonomía sin aprobación hasta · ' + c,
            'autonomy_' + c,
            'text',
            Money.input(state.config.autonomyLimit[c], c),
            'required inputmode="decimal"'
          )
      )
      .join(
        ''
      )}${field('Anticipación de alertas (días)', 'alertDays', 'number', state.config.alertDays, 'min="0" max="365" required')}${field('Advertir con hojas disponibles ≤', 'lowBook', 'number', state.config.lowBook, 'min="0" max="1000" required')}${field('Plazo de vencimiento parametrizado (0 = desactivado)', 'expiryDays', 'number', state.config.expiryDays, 'min="0" max="3650" required')}${select(
      'Prioridad de notificaciones',
      'notificationPriority',
      [
        { id: 'normal', name: 'Todas las prioridades' },
        { id: 'high', name: 'Solo prioridad alta' }
      ],
      state.config.notificationPriority
    )}${txt('Feriados (una fecha AAAA-MM-DD por línea)', 'holidays', state.config.holidays.join('\n'), 'class="full"')}<div class="full form-note">Estos parámetros son decisiones de la empresa. No constituyen reglas legales universales ni confirmación de acciones bancarias.</div></div><div class="form-error"></div><div class="form-actions"><button class="primary" ${Auth.can('config') ? '' : 'disabled'}>${icon('tick')}Guardar parámetros</button></div></form></section><section class="stack"><div class="card card-pad"><div class="card-head"><h2>Datos y respaldo</h2>${icon('lock')}</div><p class="muted small">${state.demo ? 'Escenario ficticio de demostración.' : 'Espacio local de trabajo.'} Los datos se guardan únicamente en este navegador y origen.</p><div class="stack" style="margin-top:18px;gap:9px">${button('Exportar respaldo JSON', 'backup', '', 'down')}${button('Importar respaldo JSON', 'restore', '', 'up')}${button('Restaurar demostración', 'reset-demo', '', 'refresh')}${button('Comenzar desde cero', 'reset-empty', 'danger', 'file')}</div><div class="divider"></div><p class="small muted">Revisión ${state.revision} · ${state.checks.length} cheques<br>Último guardado: ${fmtTime(state.updatedAt)}</p></div><div class="card card-pad"><h2>Plantillas de impresión</h2><p class="muted small" style="margin:10px 0 16px">Campos posicionados en milímetros, con vista previa marcada como simulación.</p>${state.banks.map((b) => `<div class="bank-row"><span class="small">${esc(b.name)}</span><span class="spacer"></span>${button('Diseñar', 'template:' + b.id, 'link', 'edit')}</div>`).join('')}</div><div class="card card-pad"><h2>Monedas y conversiones</h2><p class="muted small" style="margin:10px 0">Los tableros mantienen monedas separadas. Las conversiones usan una tasa registrada y muestran el redondeo.</p>${button('Conversor con tasa registrada', 'exchange', '', 'reconcile')}</div></section></div><section class="card card-pad" style="margin-top:20px"><div class="card-head"><h2>Roles y permisos simulados</h2>${button('Límites y cuentas por usuario', 'user-permissions', '', 'users')}</div>${permissionsTable()}<p class="form-note" style="margin-top:15px">Cambie el usuario en la barra superior para probar cada perfil. Los controles frontend no sustituyen autenticación, autorización ni auditoría del futuro backend.</p></section>`
  );
}
function render() {
  renderChrome();
  const pages = {
    home: homePage,
    banks: banksPage,
    accounts: accountsPage,
    books: booksPage,
    checks: () => checksPage(false),
    received: () => checksPage(true),
    beneficiaries: beneficiariesPage,
    orders: ordersPage,
    approvals: approvalsPage,
    calendar: calendarPage,
    reconciliation: reconciliationPage,
    reports: reportsPage,
    audit: auditPage,
    settings: settingsPage
  };
  $('#main').innerHTML =
    (pages[UI.page] || homePage)() +
    `<footer class="footer"><span><span class="dot"></span> Guardado local · ${state.demo ? 'Datos ficticios de demostración' : 'Sincronización bancaria no conectada'}</span><span>Folio · Comercial Franco &nbsp; / &nbsp; ${UI.currency} · Sin conversión automática de monedas</span></footer>`;
  if (UI.page === 'home')
    document
      .querySelectorAll('[data-widget]')
      .forEach((el) =>
        el.classList.toggle(
          'hidden',
          !(
            state.config.homeWidgets || ['balance', 'committed', 'projected', 'available']
          ).includes(el.dataset.widget)
        )
      );
  document.title = 'Folio — ' + (modules.find((m) => m[0] === UI.page)?.[1] || 'Tesorería');
}
function navigate(page) {
  UI.page = page;
  UI.query = '';
  UI.status = '';
  UI.pageNumber = 1;
  UI.selectedBook = '';
  $('#sidebar').classList.remove('visible');
  closeDialogs();
  render();
  window.scrollTo?.({ top: 0, behavior: 'instant' });
}
function closeDialogs() {
  document.querySelectorAll('dialog[open]').forEach((d) => d.close());
}
function modal(title, body, { wide = false, form = '', submit = 'Guardar', onSubmit = null } = {}) {
  const el = $('#modal');
  el.style.width = wide ? 'min(880px,calc(100% - 24px))' : '';
  el.innerHTML = `<div class="modal-head"><h2 id="modal-title">${title}</h2>${button('', 'close-modal', 'icon quiet', 'close', 'aria-label="Cerrar ventana"')}</div><div class="modal-body">${form ? `<form data-form="${form}">${body}<div class="form-error" role="alert"></div><div class="form-actions">${button('Cancelar', 'close-modal')}<button class="primary" type="submit">${icon('tick')}${submit}</button></div></form>` : body}</div>`;
  if (onSubmit) el.querySelector('form').onsubmit = onSubmit;
  el.showModal();
}
function showNotifications() {
  const rows = notifications().filter(
    (n) => state.config.notificationPriority !== 'high' || n.priority === 'Alta'
  );
  modal(
    'Centro de notificaciones',
    `<p class="muted small">Actualizado con las operaciones de este espacio · ${rows.length} alertas</p>${rows.map((n) => `<div class="notification"><div class="notice-icon">${icon(n.icon)}</div><div><div class="flex between"><h3>${esc(n.title)}</h3><span class="badge">${n.priority}</span></div><p>${esc(n.body)}</p>${button('Revisar →', 'alert-nav:' + n.page + ':' + (n.status || ''), 'link')}</div></div>`).join('') || empty('Sin alertas activas', 'No hay operaciones que requieran atención con las reglas actuales.')}`
  );
}
function timelineContent(entityId) {
  const records = state.history
    .filter((h) => h.checkId === entityId)
    .slice()
    .reverse();
  return `<div class="timeline">${records.map((h) => `<div class="event"><div class="flex between"><strong class="small">${h.from ? esc(statusLabels[h.from]) + ' → ' : ''}${esc(statusLabels[h.to] || h.to)}</strong><span class="muted" style="font-size:9px">${fmtTime(h.at)}</span></div><p>${esc(h.reason)}</p><small>${esc(state.users.find((u) => u.id === h.userId)?.name || h.userId)}${h.bankConfirmed ? ' · Confirmación bancaria registrada' : ''}</small>${h.observations ? `<p>${esc(h.observations)}</p>` : ''}${h.document ? `<p>Respaldo: ${esc(h.document)}</p>` : ''}</div>`).join('') || '<p class="muted small">Sin eventos registrados.</p>'}</div>`;
}
function openDetail(type, id, tab = 'detail') {
  const c = find(type, id),
    a = find('accounts', c.accountId),
    b = find('banks', type === 'received' ? c.bankId : a.bankId),
    beneficiary = state.beneficiaries.find((p) => p.id === c.beneficiaryId);
  UI.drawerId = id;
  UI.drawerType = type;
  UI.drawerTab = tab;
  const el = $('#drawer');
  const details = [
    ['Banco', b.name],
    ['Cuenta', a.alias + ' · ' + a.number],
    ['Serie', c.series || 'Tercero'],
    ['Chequera', state.books.find((b) => b.id === c.bookId)?.code || 'No aplica'],
    ['Beneficiario / librador', beneficiary?.name || c.drawer || 'Sin asignar'],
    ['Documento', beneficiary?.document || c.document || '—'],
    ['Emisión', fmtDate(c.issueDate)],
    ['Pago previsto', fmtDate(c.dueDate)],
    ['Entrega', fmtDate(c.deliveryDate)],
    ['Presentación', fmtDate(c.presentationDate)],
    ['Débito / crédito efectivo', fmtDate(c.debitDate)],
    ['Referencia', c.reference || '—'],
    ['Facturas', c.invoices || '—'],
    ['Orden de pago', state.orders.find((o) => o.id === c.orderId)?.reference || '—'],
    ['Centro de costo', c.costCenter || '—'],
    ['Categoría', c.category || '—'],
    ['Responsable', state.users.find((u) => u.id === c.issuerId)?.name || '—'],
    [
      'Firmantes',
      (c.signers || []).map((id) => state.users.find((u) => u.id === id)?.name).join(', ') || '—'
    ],
    ['Custodia', c.custody || find('books', c.bookId || state.books[0]?.id)?.location || '—'],
    ['Reemplaza a', state.checks.find((x) => x.id === c.replacesId)?.number || '—'],
    ['Reemplazado por', state.checks.find((x) => x.id === c.replacedById)?.number || '—']
  ];
  const allowed = type === 'checks' ? transitions[c.status] : receivedTransitions[c.status];
  let body = '';
  if (tab === 'history') body = timelineContent(id);
  else if (tab === 'documents') {
    const files = state.attachments.filter((a) => a.entityId === id);
    body = `<p class="muted small">PDF, PNG o JPEG · hasta 1 MB por documento. Almacenamiento local sujeto al espacio del navegador.</p><label style="margin:18px 0">Agregar documento de respaldo<input id="attachment-file" type="file" accept="application/pdf,image/png,image/jpeg" ${Auth.can('manage', a.id) ? '' : 'disabled'}></label>${files.map((f) => `<div class="bank-row">${icon('file')}<span class="small">${esc(f.name)}</span><span class="spacer"></span>${button('Descargar', 'download-attachment:' + f.id, 'link', 'down')}</div>`).join('') || empty('Sin documentos adjuntos', 'Agregue facturas, denuncias o confirmaciones bancarias.')}`;
  } else {
    body = `<div class="check-preview"><div class="flex between"><strong class="small">${esc(b.name)}</strong><span class="mono small">N.º ${esc(c.number)}</span></div><div class="recipient">${esc(beneficiary?.name || c.drawer || 'Beneficiario sin asignar')}</div><div class="value money">${Money.format(c.amount, c.currency)}</div><p>${esc(c.words || Money.words(c.amount, c.currency))}</p><p style="margin-top:13px">Pago previsto: ${fmtDate(c.dueDate)}</p></div><div class="detail-grid">${details.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</div><p class="muted small">${esc(c.concept || 'Hoja disponible para emisión.')}</p>${c.observations ? `<p class="form-note" style="margin-top:13px">${esc(c.observations)}</p>` : ''}<div class="divider"></div><h3>Operaciones permitidas</h3><div class="operation-grid">${type === 'checks' && ['available', 'reserved'].includes(c.status) ? button('Preparar emisión', 'issue-check:' + id, 'primary', 'plus') : ''}${allowed
      .filter(
        (st) =>
          st !== 'preparing' &&
          st !== 'pending' &&
          st !== 'approved' &&
          st !== 'reconciled' &&
          st !== 'replaced'
      )
      .map((st) =>
        button(
          statusLabels[st],
          'transition:' + type + ':' + id + ':' + st,
          '',
          st === 'void' ? 'close' : 'arrow',
          Auth.can(st === 'signed' ? 'sign' : type === 'checks' ? 'transition' : 'manage', a.id)
            ? ''
            : 'disabled'
        )
      )
      .join(
        ''
      )}${type === 'checks' && c.status === 'pending' ? button('Aprobar emisión', 'approve:' + id, 'primary', 'tick', Auth.can('approve', a.id) ? '' : 'disabled') : ''}${type === 'checks' && allowed.includes('replaced') ? button('Reemplazar cheque', 'replace:' + id, '', 'reconcile', Auth.can('issue', a.id) ? '' : 'disabled') : ''}${['paid', 'recovered'].includes(c.status) ? button('Conciliar', 'nav:reconciliation', '', 'reconcile') : ''}${c.amount ? button('Comprobante interno', 'receipt:' + type + ':' + id, '', 'print') : ''}${c.amount ? button('Impresión de prueba', 'print-check:' + type + ':' + id, '', 'print') : ''}</div>${!allowed.length ? '<p class="muted small">Estado final. Consulte el historial para ver su trazabilidad.</p>' : ''}<p class="form-note">Las acciones internas no envían solicitudes al banco. Extravíos, bloqueos y órdenes de no pago requieren gestión y confirmación bancaria por separado.</p>`;
  }
  el.innerHTML = `<div class="modal-head"><div><p class="eyebrow">${type === 'checks' ? 'CHEQUE PROPIO' : 'CHEQUE DE TERCERO'}</p><h2 id="drawer-title" class="mono">#${esc(c.number)}</h2></div><div class="flex">${badge(c.status)}${button('', 'close-drawer', 'icon quiet', 'close', 'aria-label="Cerrar detalle"')}</div></div><div class="modal-body"><div class="drawer-tabs">${[
    ['detail', 'Detalle'],
    ['history', 'Historial'],
    ['documents', 'Documentos']
  ]
    .map(([v, label]) => button(label, 'drawer-tab:' + v, v === tab ? 'active' : ''))
    .join('')}</div>${body}</div>`;
  if (!el.open) el.showModal();
}
function entityForm(table, id = '') {
  const data = id ? find(table, id) : {};
  if (
    table !== 'books' &&
    table !== 'statement' &&
    table !== 'movement' &&
    table !== 'planned' &&
    table !== 'received'
  )
    Auth.require('manage', table === 'accounts' && id ? id : undefined);
  const accountItems = permittedAccounts()
    .filter((a) => a.status === 'active')
    .map((a) => ({ ...a, name: a.alias + ' · ' + a.currency }));
  const bankItems = state.banks.filter((b) => b.status === 'active' || b.id === data.bankId);
  const currencyItems = Object.keys(currencies).map((id) => ({
    id,
    name: id + ' · ' + currencies[id].name
  }));
  const beneficiaryItems = state.beneficiaries;
  let fields = '',
    title = '',
    submit = 'Guardar registro';
  const edit = id ? 'Editar ' : 'Registrar ';
  switch (table) {
    case 'banks':
      title = edit + 'entidad bancaria';
      fields =
        field('Nombre del banco *', 'name', 'text', data.name, 'required maxlength="100"') +
        field('Código interno *', 'code', 'text', data.code, 'required maxlength="15"') +
        field('Contacto / correo', 'contact', 'text', data.contact) +
        field('Teléfono', 'phone', 'text', data.phone) +
        select(
          'Estado',
          'status',
          [
            { id: 'active', name: 'Activo' },
            { id: 'inactive', name: 'Inactivo' }
          ],
          data.status || 'active'
        ) +
        field('Color identificador', 'color', 'color', data.color || '#34705b') +
        `<label class="full">Logotipo local (PNG/JPEG, hasta 200 KB)<input type="file" name="logoFile" accept="image/png,image/jpeg"></label>` +
        txt('Configuraciones particulares', 'settings', data.settings, 'class="full"') +
        txt('Observaciones', 'observations', data.observations, 'class="full"');
      break;
    case 'accounts':
      title = edit + 'cuenta bancaria';
      fields =
        select('Banco *', 'bankId', bankItems, data.bankId, 'required ' + (id ? 'disabled' : '')) +
        select(
          'Moneda *',
          'currency',
          currencyItems,
          data.currency || UI.currency,
          'required ' + (id ? 'disabled' : '')
        ) +
        field('Titular *', 'holder', 'text', data.holder, 'required') +
        field('RUC / documento *', 'document', 'text', data.document, 'required') +
        field('Número de cuenta *', 'number', 'text', data.number, 'required') +
        field('Alias *', 'alias', 'text', data.alias, 'required') +
        select(
          'Tipo',
          'type',
          ['Corriente', 'Ahorro', 'Otra'].map((id) => ({ id, name: id })),
          data.type
        ) +
        field('Sucursal', 'branch', 'text', data.branch) +
        field(
          'Saldo inicial *',
          'initial',
          'text',
          id ? Money.input(data.initial, data.currency) : '0',
          'required inputmode="decimal" ' + (id ? 'disabled' : '')
        ) +
        field(
          'Línea de sobregiro',
          'overdraft',
          'text',
          id ? Money.input(data.overdraft || 0, data.currency) : '0',
          'required inputmode="decimal"'
        ) +
        select(
          'Estado',
          'status',
          [
            { id: 'active', name: 'Activa' },
            { id: 'inactive', name: 'Inactiva' }
          ],
          data.status || 'active'
        ) +
        field('Fecha de apertura', 'openedDate', 'date', data.openedDate || today()) +
        txt('Observaciones', 'observations', data.observations, 'class="full"') +
        `<p class="full form-note">Use movimientos para actualizar saldos. El saldo informado por el banco se registra en un extracto y el saldo proyectado se calcula automáticamente.</p>`;
      break;
    case 'beneficiaries':
      title = edit + 'beneficiario';
      fields =
        field('Nombre o razón social *', 'name', 'text', data.name, 'required maxlength="150"') +
        field('RUC / documento *', 'document', 'text', data.document, 'required maxlength="40"') +
        select(
          'Tipo de beneficiario',
          'type',
          [
            'Persona física',
            'Persona jurídica',
            'Proveedor',
            'Empleado',
            'Cliente',
            'Acreedor',
            'Otro'
          ].map((id) => ({ id, name: id })),
          data.type || 'Proveedor'
        ) +
        field('Teléfono', 'phone', 'text', data.phone) +
        field('Correo electrónico', 'email', 'email', data.email) +
        field('Dirección', 'address', 'text', data.address) +
        txt('Observaciones', 'observations', data.observations, 'class="full"');
      break;
    case 'books':
      Auth.require('manage');
      title = 'Registrar chequera';
      fields =
        field(
          'Identificador interno *',
          'code',
          'text',
          'CHQ-' + new Date().getFullYear() + '-' + String(state.books.length + 1).padStart(3, '0'),
          'required'
        ) +
        select('Cuenta bancaria *', 'accountId', accountItems, UI.account, 'required') +
        field(
          'Número inicial *',
          'start',
          'text',
          '000001',
          'required pattern="[0-9]{1,12}" inputmode="numeric"'
        ) +
        field(
          'Número final *',
          'end',
          'text',
          '000050',
          'required pattern="[0-9]{1,12}" inputmode="numeric"'
        ) +
        field('Serie *', 'series', 'text', 'A', 'required maxlength="20"') +
        select(
          'Tipo de cheque',
          'type',
          ['Diferido', 'A la vista', 'Otro parametrizado'].map((id) => ({ id, name: id }))
        ) +
        field('Fecha de solicitud', 'requestDate', 'date', today()) +
        field('Fecha de recepción', 'receivedDate', 'date', today()) +
        field('Fecha de habilitación', 'enabledDate', 'date', today()) +
        select(
          'Estado administrativo',
          'status',
          Object.entries(bookLabels)
            .filter(([k]) => !['partial', 'exhausted'].includes(k))
            .map(([id, name]) => ({ id, name })),
          'active'
        ) +
        field('Responsable *', 'responsible', 'text', Store.user().name, 'required') +
        field('Ubicación física *', 'location', 'text', 'Caja fuerte · Tesorería', 'required') +
        txt('Observaciones', 'observations', '', 'class="full"') +
        `<p class="full form-note">Se generará una hoja individual por número, conservando los ceros iniciales. Máximo: 1.000 cheques por rango. Los solapamientos se validan por cuenta y serie.</p>`;
      break;
    case 'movement':
    case 'planned':
      Auth.require('manage');
      title =
        table === 'planned' ? 'Registrar movimiento previsto' : 'Registrar movimiento bancario';
      fields =
        select('Cuenta *', 'accountId', accountItems, UI.account, 'required') +
        select('Tipo *', 'type', [
          { id: 'credit', name: 'Crédito' },
          { id: 'debit', name: 'Débito' },
          { id: 'deposit', name: 'Depósito' },
          { id: 'transfer', name: 'Transferencia' },
          { id: 'adjustment_credit', name: 'Ajuste positivo' },
          { id: 'adjustment_debit', name: 'Ajuste negativo' }
        ]) +
        field(
          'Importe positivo (moneda de la cuenta) *',
          'amount',
          'text',
          '',
          'required inputmode="decimal"'
        ) +
        field('Fecha *', 'date', 'date', today(), 'required') +
        select('Cuenta destino (solo transferencias)', 'toAccountId', [
          { id: '', name: 'Seleccionar cuenta destino' },
          ...accountItems
        ]) +
        `<label class="flex" style="padding-top:24px"><input type="checkbox" name="planned" ${table === 'planned' ? 'checked' : ''}>Movimiento previsto</label>` +
        txt('Justificación *', 'reason', '', 'class="full"') +
        `<p class="full form-note">Los movimientos previstos afectan la proyección. Para hacerlos efectivos use la opción «Efectivizar» de la cuenta; no registre el mismo movimiento dos veces.</p>`;
      break;
    case 'received':
      Auth.require('manage');
      title = 'Registrar cheque de tercero';
      fields =
        select('Cuenta destino *', 'accountId', accountItems, UI.account, 'required') +
        select('Banco emisor *', 'bankId', bankItems, '', 'required') +
        field('Número de cheque *', 'number', 'text', '', 'required maxlength="30"') +
        field('Cuenta de origen', 'originAccount', 'text', '') +
        field('Librador *', 'drawer', 'text', '', 'required') +
        field('Documento / RUC', 'document', 'text', '') +
        field('Cliente relacionado', 'client', 'text', '') +
        field('Importe *', 'amount', 'text', '', 'required inputmode="decimal"') +
        field('Fecha de emisión *', 'issueDate', 'date', today(), 'required') +
        field('Fecha de pago *', 'dueDate', 'date', today(), 'required') +
        field('Custodia física *', 'custody', 'text', 'Caja fuerte · Tesorería', 'required') +
        field('Facturas canceladas', 'invoices', 'text', '') +
        field('Concepto', 'concept', 'text', '') +
        txt('Observaciones', 'observations', '', 'class="full"');
      break;
    case 'orders':
    case 'invoices':
      title = 'Registrar ' + (table === 'orders' ? 'orden de pago' : 'factura');
      fields =
        field('Referencia documental *', 'reference', 'text', '', 'required') +
        select('Beneficiario *', 'beneficiaryId', beneficiaryItems, '', 'required') +
        select('Moneda', 'currency', currencyItems, UI.currency) +
        field('Importe *', 'amount', 'text', '', 'required inputmode="decimal"') +
        (table === 'orders'
          ? field('Fecha prevista *', 'dueDate', 'date', today(), 'required') +
            field('Concepto *', 'concept', 'text', '', 'required') +
            select('Factura asociada', 'invoiceId', [
              { id: '', name: 'Sin factura' },
              ...state.invoices.map((i) => ({ ...i, name: i.reference }))
            ])
          : '') +
        txt('Observaciones', 'observations', '', 'class="full"');
      break;
    case 'statement':
      Auth.require('reconcile');
      title = 'Registrar movimiento de extracto';
      fields =
        select('Cuenta bancaria *', 'accountId', accountItems, UI.account, 'required') +
        field('Referencia única del banco *', 'reference', 'text', '', 'required') +
        field('Fecha del banco *', 'date', 'date', today(), 'required') +
        select('Dirección', 'direction', [
          { id: 'debit', name: 'Débito (-)' },
          { id: 'credit', name: 'Crédito (+)' }
        ]) +
        field('Importe positivo *', 'amount', 'text', '', 'required inputmode="decimal"') +
        field(
          'Saldo informado por banco (opcional)',
          'bankBalance',
          'text',
          '',
          'inputmode="decimal"'
        ) +
        txt('Descripción', 'description', '', 'class="full"');
      break;
    default:
      throw Error('Formulario no disponible.');
  }
  modal(
    title,
    `<div class="form-grid">${fields}${id ? txt('Motivo de la modificación *', 'reason', '', 'class="full"') : ''}</div>`,
    { form: 'entity:' + table + ':' + id, submit }
  );
}
function beginWizard(bookId = '', checkId = '', orderId = '') {
  Auth.require('issue');
  const available = state.books.filter(
    (b) =>
      (['active', 'partial'].includes(Domain.bookState(b)) ||
        (checkId &&
          b.status === 'active' &&
          state.checks.some(
            (c) => c.id === checkId && c.bookId === b.id && c.status === 'reserved'
          ))) &&
      Auth.can('issue', b.accountId) &&
      find('accounts', b.accountId).status === 'active'
  );
  if (!available.length) {
    modal(
      'Sin chequeras disponibles',
      empty(
        'Primero registre una chequera activa',
        'Necesita una cuenta activa y un rango con hojas disponibles.',
        button('Ir a chequeras', 'nav:books', 'primary', 'book')
      )
    );
    return;
  }
  const order = orderId ? find('orders', orderId) : null;
  let book = bookId
    ? find('books', bookId)
    : available.find(
        (b) => find('accounts', b.accountId).currency === (order?.currency || UI.currency)
      ) || available[0];
  UI.wizard = {
    step: 1,
    data: {
      bookId: book.id,
      bankId: find('accounts', book.accountId).bankId,
      accountId: book.accountId,
      checkId,
      beneficiaryId: order?.beneficiaryId || state.beneficiaries[0]?.id || '',
      amount: order
        ? Money.input(
            order.amount -
              Money.sum(
                state.allocations
                  .filter(
                    (a) =>
                      a.orderId === order.id &&
                      !['void', 'replaced'].includes(find('checks', a.checkId).status)
                  )
                  .map((a) => a.amount)
              ),
            order.currency
          )
        : '',
      issueDate: today(),
      dueDate: order?.dueDate || today(),
      concept: order?.concept || '',
      orderId: order?.id || '',
      reference: order?.reference || '',
      invoices: order?.invoiceIds?.map((id) => find('invoices', id).reference).join(', ') || '',
      costCenter: '',
      category: '',
      observations: '',
      duplicateAcknowledged: false,
      fundsAcknowledged: false,
      duplicateReason: ''
    }
  };
  wizardForm();
}
function wizardForm() {
  const w = UI.wizard,
    d = w.data;
  const books = state.books.filter(
    (b) =>
      (['active', 'partial'].includes(Domain.bookState(b)) ||
        (d.checkId &&
          b.status === 'active' &&
          state.checks.some(
            (c) => c.id === d.checkId && c.bookId === b.id && c.status === 'reserved'
          ))) &&
      Auth.can('issue', b.accountId)
  );
  const book = state.books.find((b) => b.id === d.bookId) || books[0],
    account = find('accounts', book.accountId),
    check = d.checkId
      ? find('checks', d.checkId)
      : state.checks
          .filter((c) => c.bookId === book.id && c.status === 'available')
          .sort((a, b) => Number(a.number) - Number(b.number))[0];
  const stepper = `<div class="wizard-steps"><span class="${w.step === 1 ? 'active' : ''}">01 · Origen y beneficiario</span><span class="${w.step === 2 ? 'active' : ''}">02 · Importe y documentos</span><span class="${w.step === 3 ? 'active' : ''}">03 · Revisión y autorización</span></div>`;
  let body = '';
  if (w.step === 1)
    body = `<div class="form-grid">${select(
      'Entidad bancaria',
      'bankId',
      state.banks.filter(
        (b) =>
          b.status === 'active' &&
          books.some((book) => find('accounts', book.accountId).bankId === b.id)
      ),
      d.bankId,
      'id="wizard-bank"'
    )}${select(
      'Cuenta bancaria',
      'accountId',
      permittedAccounts()
        .filter(
          (a) =>
            a.bankId === d.bankId &&
            a.status === 'active' &&
            books.some((book) => book.accountId === a.id)
        )
        .map((a) => ({ ...a, name: a.alias + ' · ' + a.currency })),
      d.accountId,
      'id="wizard-account"'
    )}${select(
      'Chequera',
      'bookId',
      books
        .filter((b) => b.accountId === d.accountId)
        .map((b) => ({ ...b, name: (b.code || b.id) + ' · Serie ' + b.series })),
      d.bookId,
      'id="wizard-book"'
    )}<div class="form-note" style="align-self:end"><span class="muted small">${d.checkId ? 'Cheque seleccionado' : 'Siguiente cheque disponible'}</span><br><strong class="mono">#${esc(check?.number || 'Sin disponibles')}</strong></div>${select('Beneficiario *', 'beneficiaryId', [{ id: '', name: 'Seleccionar beneficiario' }, ...state.beneficiaries], d.beneficiaryId, 'required')}<div style="align-self:end">${button('Registrar beneficiario', 'wizard-beneficiary', 'link', 'plus')}</div></div>`;
  if (w.step === 2)
    body = `<div class="form-grid">${field('Importe · ' + account.currency + ' *', 'amount', 'text', d.amount, 'required inputmode="decimal" id="wizard-amount"')}<div class="form-note" style="align-self:end">Disponible estimado<br><strong>${Money.format(Finance.account(account.id).available, account.currency)}</strong></div><div class="full form-note" id="amount-words">${d.amount ? esc(Money.words(Money.parse(d.amount, account.currency), account.currency)) : 'El importe en letras se completa automáticamente.'}</div>${field('Fecha de emisión *', 'issueDate', 'date', d.issueDate, 'required')}${field('Fecha de pago prevista *', 'dueDate', 'date', d.dueDate, 'required')}${field('Concepto *', 'concept', 'text', d.concept, 'required')}${field('Referencia documental', 'reference', 'text', d.reference)}${select('Orden de pago asociada', 'orderId', [{ id: '', name: 'Sin orden asociada' }, ...state.orders.filter((o) => o.beneficiaryId === d.beneficiaryId && o.currency === account.currency).map((o) => ({ ...o, name: o.reference }))], d.orderId)}${field('Facturas / documentos', 'invoices', 'text', d.invoices)}${select('Centro de costo', 'costCenter', [{ id: '', name: 'Sin asignar' }, ...state.costCenters.map((c) => ({ id: c.name, name: c.name }))], d.costCenter)}${field('Categoría', 'category', 'text', d.category)}${txt('Observaciones', 'observations', d.observations, 'class="full"')}</div>`;
  if (w.step === 3) {
    const amount = Money.parse(d.amount, account.currency),
      ben = find('beneficiaries', d.beneficiaryId);
    body = `<div class="check-preview"><div class="flex between"><strong>${esc(find('banks', account.bankId).name)}</strong><span class="mono">#${esc(check.number)}</span></div><div class="recipient">${esc(ben.name)}</div><div class="value">${Money.format(amount, account.currency)}</div><p>${esc(Money.words(amount, account.currency))}</p><p style="margin-top:14px">${esc(d.concept)} · Pago ${fmtDate(d.dueDate)}</p></div><div class="detail-grid"><div><dt>Cuenta</dt><dd>${esc(account.alias)}</dd></div><div><dt>Saldo disponible tras compromiso</dt><dd class="money ${Finance.account(account.id).available < amount ? 'negative' : ''}">${Money.format(Finance.account(account.id).available - amount, account.currency)}</dd></div><div><dt>Ruta de autorización</dt><dd>${state.config.requireApproval || amount > state.config.autonomyLimit[account.currency] ? 'Solicitud de aprobación' : 'Emisión dentro de autonomía'}</dd></div><div><dt>Aprobadores requeridos</dt><dd>${amount >= state.config.doubleThreshold[account.currency] ? 2 : 1} · distintos al emisor</dd></div></div><label class="flex"><input type="checkbox" name="duplicateAcknowledged" ${d.duplicateAcknowledged ? 'checked' : ''}>Reconozco una posible coincidencia de pago (si la hubiera)</label><label class="flex" style="margin:13px 0"><input type="checkbox" name="fundsAcknowledged" ${d.fundsAcknowledged ? 'checked' : ''}>Solicito excepción de fondos (si está habilitada)</label>${txt('Justificación de excepción / duplicidad', 'duplicateReason', d.duplicateReason)}<div class="form-note" style="margin-top:15px">La confirmación registra el compromiso y su historial. No se envía ninguna orden al banco.</div>`;
  }
  modal(
    'Emitir un cheque',
    stepper +
      `<form data-form="wizard"><div>${body}</div><div class="form-error" role="alert"></div><div class="form-actions">${w.step > 1 ? button('Atrás', 'wizard-back', '', 'left') : button('Cancelar', 'close-modal')}<span class="spacer"></span><button type="submit" class="primary">${w.step === 3 ? 'Confirmar operación' : 'Continuar'}${icon(w.step === 3 ? 'tick' : 'arrow')}</button></div></form>`
  );
}
function batchForm() {
  Auth.require('issue');
  modal(
    'Emisión por lotes',
    `<p class="form-note">Cada fila usa la misma cuenta, chequera y moneda. El lote se valida y guarda completo; si una fila falla, no se emite ningún cheque.</p><div class="form-grid" style="margin:18px 0">${select(
      'Chequera',
      'bookId',
      state.books
        .filter((b) => ['active', 'partial'].includes(Domain.bookState(b)))
        .map((b) => ({
          ...b,
          name: (b.code || b.id) + ' · ' + find('accounts', b.accountId).currency
        }))
    )}${field('Fecha de emisión', 'issueDate', 'date', today(), 'required')}</div><label>Filas CSV: documento;importe;fecha_pago;concepto<textarea name="batch" rows="8" required placeholder="80010001-1;1500000;${addDays(today(), 3)};Compra de insumos\n80010002-2;2500000;${addDays(today(), 5)};Servicio de distribución"></textarea></label><p class="muted small" style="margin-top:8px">Importes sin separador de miles; punto decimal para monedas con centavos. Hasta 100 filas. Beneficiarios previamente registrados.</p>`,
    { form: 'batch', submit: 'Validar y emitir lote', wide: true }
  );
}
function operationForm(type, id, to) {
  const c = find(type, id);
  modal(
    statusLabels[to] + ' · #' + esc(c.number),
    `<div class="form-note">Estado actual: ${statusLabels[c.status]} → ${statusLabels[to]}. ${['lost', 'blocked', 'stolen', 'stop_requested'].includes(to) ? 'Esta operación interna no notifica al banco.' : ''}</div><div class="form-grid" style="margin-top:18px">${txt('Motivo obligatorio *', 'reason', '', 'class="full"')}${txt('Observaciones', 'observations', '', 'class="full"')}${field('Referencia del documento de respaldo', 'document', 'text', '', 'class="full"')}${to === 'endorsed' ? field('Tercero receptor del endoso *', 'recipient', 'text', '', 'required') : ''}${['void', 'replaced'].includes(to) ? '<label class="full flex"><input type="checkbox" name="bankConfirmed">Tengo confirmación efectiva del banco de que no se pagará</label>' : ''}</div>`,
    {
      form: 'operation:' + type + ':' + id + ':' + to,
      submit: 'Confirmar ' + statusLabels[to].toLowerCase()
    }
  );
}
function approvalForm(id) {
  const c = find('checks', id);
  Auth.require('approve', c.accountId);
  modal(
    'Aprobar emisión #' + esc(c.number),
    `<div class="form-note"><strong>${esc(find('beneficiaries', c.beneficiaryId).name)}</strong><br>${Money.format(c.amount, c.currency)} · Pago ${fmtDate(c.dueDate)}<br>Emisor: ${esc(state.users.find((u) => u.id === c.issuerId)?.name)}</div><div style="margin-top:18px">${txt('Fundamento de la aprobación *', 'reason')}</div>`,
    { form: 'approve:' + id, submit: 'Registrar aprobación' }
  );
}
function matchForm(transactionId, statementId = '') {
  const t = find('transactions', transactionId);
  Auth.require('reconcile', t.accountId);
  const candidates = state.statements.filter(
    (s) =>
      s.accountId === t.accountId &&
      !state.reconciliations.some((r) => r.active && r.statementId === s.id)
  );
  modal(
    'Verificar conciliación',
    `<div class="form-note"><strong>Movimiento del sistema</strong><br>${esc(t.reason)}<br>${fmtDate(t.date)} · ${Money.format(t.amount, t.currency)}<br>${esc(find('accounts', t.accountId).alias)} · ${t.currency}</div><div style="margin-top:18px">${select('Movimiento del banco *', 'statementId', [{ id: '', name: 'Seleccionar movimiento bancario' }, ...candidates.map((s) => ({ id: s.id, name: `${s.reference} · ${fmtDate(s.date)} · ${Money.format(s.amount, s.currency)} · ${s.description || ''}` }))], statementId, 'required')}${txt('Evidencia / fundamento de la coincidencia *', 'reason')}</div><label class="flex" style="margin-top:15px"><input type="checkbox" name="verified" required>Verifiqué fecha, cuenta, moneda, importe, referencia y documento</label>`,
    { form: 'match:' + transactionId, submit: 'Confirmar conciliación' }
  );
}
function ledger(accountId) {
  const a = find('accounts', accountId),
    f = Finance.account(a.id);
  modal(
    'Movimientos · ' + esc(a.alias),
    `<div class="metric-grid"><div class="metric"><small>Registrado</small><strong style="font-size:18px">${Money.format(f.registered, a.currency)}</strong></div><div class="metric"><small>Conciliado</small><strong style="font-size:18px">${Money.format(f.reconciled, a.currency)}</strong></div><div class="metric"><small>Disponible con sobregiro</small><strong style="font-size:18px">${Money.format(f.available, a.currency)}</strong></div></div><p class="muted small" style="margin:15px 0">Titular: ${esc(a.holder)} · RUC ${esc(a.document || '—')} · Inicial: ${Money.format(a.initial, a.currency)} · Sobregiro: ${Money.format(a.overdraft || 0, a.currency)}</p><div class="table-wrap"><table><thead><tr><th>Fecha</th><th>Concepto</th><th class="num">Importe</th><th>Tipo</th></tr></thead><tbody>${state.transactions
      .filter((t) => t.accountId === accountId)
      .sort((a, b) => b.date.localeCompare(a.date))
      .map(
        (t) =>
          `<tr><td>${fmtDate(t.date)}</td><td>${esc(t.reason)}</td><td class="num money">${Money.format(t.amount, t.currency)}</td><td>${t.planned ? button('Efectivizar', 'realize:' + t.id, 'link') : 'Efectivo'}</td></tr>`
      )
      .join(
        ''
      )}</tbody></table></div><div class="divider"></div><h3>Historial de la cuenta</h3><div class="timeline" style="margin-top:20px">${
      state.audit
        .filter((l) => l.entity === 'accounts' && l.entityId === a.id)
        .slice()
        .reverse()
        .map(
          (l) =>
            `<div class="event"><strong class="small">${esc(l.operation)}</strong><p>${esc(l.reason)}</p><small>${fmtTime(l.at)} · ${esc(l.user)}</small></div>`
        )
        .join('') || '<p class="muted small">Sin cambios administrativos adicionales.</p>'
    }</div>`,
    { wide: true }
  );
}
function metrics() {
  const checks = visibleChecks(),
    t = Finance.totals(UI.currency, UI.account);
  const count = (st) =>
    checks.filter((c) => (Array.isArray(st) ? st.includes(c.status) : c.status === st)).length;
  const metrics = [
    ['Chequeras registradas', state.books.length],
    [
      'Chequeras activas',
      state.books.filter((b) => ['active', 'partial'].includes(Domain.bookState(b))).length
    ],
    ['Chequeras agotadas', state.books.filter((b) => Domain.bookState(b) === 'exhausted').length],
    ['Disponibles', count('available')],
    ['Emitidos', count(['issued', 'signed', 'delivered', 'presented', 'paid', 'reconciled'])],
    ['Pendientes de entrega', count(['issued', 'signed'])],
    ['Entregados', count('delivered')],
    ['Pendientes de cobro', checks.filter(isCommitted).length],
    ['Cobrados', count(['paid', 'reconciled'])],
    ['Rechazados', count('rejected')],
    ['Anulados', count('void')],
    ['Extraviados', count('lost')],
    [
      'Próximos a pago',
      checks.filter(
        (c) =>
          isCommitted(c) &&
          c.dueDate >= today() &&
          c.dueDate <= addDays(today(), state.config.alertDays)
      ).length
    ],
    ['Importe comprometido', Money.format(t.committed, UI.currency)],
    ['Débitos efectivos', Money.format(t.debited, UI.currency)],
    ['Saldo registrado', Money.format(t.registered, UI.currency)],
    ['Saldo proyectado', Money.format(t.projected, UI.currency)],
    ['Disponible estimado', Money.format(t.available, UI.currency)],
    ['Recibidos por acreditar', Money.format(t.received, UI.currency)],
    ['Ingresos previstos', Money.format(t.income, UI.currency)],
    ['Egresos previstos', Money.format(t.outgoing, UI.currency)]
  ];
  modal(
    'Indicadores de tesorería',
    `<p class="muted small" style="margin-bottom:18px">Importes filtrados en ${UI.currency}; sin sumar monedas distintas. Inventario de chequeras a nivel del espacio.</p><div class="metric-grid">${metrics.map(([name, value]) => `<div class="metric"><small>${name}</small><strong style="${typeof value === 'string' ? 'font-size:17px' : ''}">${value}</strong></div>`).join('')}</div>`,
    { wide: true }
  );
}
function download(name, body, type = 'text/plain') {
  const blob = body instanceof Blob ? body : new Blob([body], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
const csvEscape = (v) => {
  const s = String(v ?? '');
  return '"' + (/^[=+\-@\t\r]/.test(s) ? "'" : '') + s.replace(/"/g, '""') + '"';
};
function exportCSV() {
  Auth.require('export');
  let report;
  if (UI.page === 'audit') {
    const previous = UI.report;
    UI.report = 'audit';
    report = reportData();
    UI.report = previous;
  } else if (UI.page === 'beneficiaries')
    report = {
      cols: ['Nombre', 'Documento', 'Tipo', 'Correo', 'Teléfono'],
      rows: state.beneficiaries
        .filter(
          (b) => !UI.query || JSON.stringify(b).toLowerCase().includes(UI.query.toLowerCase())
        )
        .map((b) => [b.name, b.document, b.type, b.email, b.phone])
    };
  else if (UI.page === 'home') {
    const t = Finance.totals(UI.currency, UI.account);
    report = {
      cols: ['Indicador', 'Moneda', 'Importe'],
      rows: Object.entries(t).map(([k, v]) => [k, UI.currency, Money.input(v, UI.currency)])
    };
  } else if (UI.page === 'reports') report = reportData();
  else {
    const previous = UI.report;
    UI.report = UI.page === 'received' ? 'received' : 'inventory';
    report = reportData();
    UI.report = previous;
  }
  download(
    'folio-' + UI.page + '-' + today() + '.csv',
    '\uFEFF' + [report.cols, ...report.rows].map((r) => r.map(csvEscape).join(';')).join('\r\n'),
    'text/csv;charset=utf-8'
  );
  toast('CSV exportado: ' + report.rows.length + ' registros.');
}
function importStatementForm() {
  Auth.require('reconcile');
  modal(
    'Importar extracto CSV',
    `<div class="form-note">Encabezados: <span class="mono">date;amount;reference;description;bankBalance</span><br>Fecha AAAA-MM-DD; importe con signo (- débito, + crédito), sin miles, decimal con punto. bankBalance es opcional. Todas las filas pertenecen a la cuenta seleccionada.</div><div class="form-grid" style="margin-top:18px">${select(
      'Cuenta destino',
      'accountId',
      permittedAccounts().map((a) => ({ ...a, name: a.alias + ' · ' + a.currency })),
      UI.account,
      'required'
    )}<label>Archivo CSV *<input type="file" name="csv" accept=".csv,text/csv" required></label><div class="full">${button('Descargar ejemplo', 'sample-csv', 'link', 'down')}</div></div>`,
    { form: 'import-statement', submit: 'Validar e importar' }
  );
}
function signedParse(value, currency) {
  const s = String(value).trim();
  return (s.startsWith('-') ? -1 : 1) * Money.parse(s.replace(/^[+-]/, ''), currency);
}
function showReceipt(type, id, kind = 'Comprobante interno') {
  const c = find(type, id),
    a = find('accounts', c.accountId),
    b = find('banks', type === 'received' ? c.bankId : a.bankId),
    p = state.beneficiaries.find((p) => p.id === c.beneficiaryId);
  const content = `<div style="border-bottom:2px solid #176b55;padding-bottom:18px;margin-bottom:22px"><strong style="font-size:25px">folio</strong><span style="float:right;font-size:11px">COMERCIAL FRANCO · DEMOSTRACIÓN</span></div><h2>${esc(kind)}</h2><p class="muted small" style="margin:10px 0 20px">Documento interno · Simulación · Sin validez bancaria</p><div class="detail-grid">${[
    ['Cheque', c.number],
    ['Banco', b.name],
    ['Cuenta', a.alias + ' · ' + a.number],
    ['Beneficiario / librador', p?.name || c.drawer],
    ['Documento', p?.document || c.document || '—'],
    ['Importe', Money.format(c.amount, c.currency)],
    ['En letras', c.words || Money.words(c.amount, c.currency)],
    ['Fecha de emisión', fmtDate(c.issueDate)],
    ['Fecha de pago', fmtDate(c.dueDate)],
    ['Estado', statusLabels[c.status]],
    ['Concepto', c.concept || '—'],
    ['Referencia', c.reference || '—'],
    ['Emitido por', Store.user().name],
    ['Generado', new Date().toLocaleString('es-PY')]
  ]
    .map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`)
    .join(
      ''
    )}</div><p style="margin-top:40px;border-top:1px solid #ccc;padding-top:13px;font-size:11px">Recibí conforme: ____________________ &nbsp; Documento: ____________________</p>`;
  modal(
    esc(kind),
    content +
      `<div class="form-actions">${button('Imprimir / guardar PDF', 'print-receipt:' + type + ':' + id, 'primary', 'print')}</div>`,
    { wide: true }
  );
  $('#print-root').innerHTML = content;
}
function printDocument() {
  document.body.classList.add('print-document');
  window.print();
  setTimeout(() => document.body.classList.remove('print-document'), 300);
}
function templateForm(bankId, check = null) {
  const bank = find('banks', bankId);
  let t = clone(
    state.templates.find((t) => t.bankId === bankId) || {
      bankId,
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
    }
  );
  const sample = check || {
    number: '000000',
    amount: 1250000,
    currency: 'PYG',
    beneficiaryId: state.beneficiaries[0]?.id,
    dueDate: today()
  };
  const labels = {
    date: 'Fecha',
    beneficiary: 'Beneficiario',
    amount: 'Importe',
    words: 'Importe en letras'
  };
  modal(
    'Diseño de impresión · ' + esc(bank.name),
    `<p class="form-note">Solo impresión de datos sobre formularios físicos autorizados. No se reproducen logotipos de seguridad, firmas, bandas ni elementos bancarios.</p><form data-form="template:${bankId}"><div class="form-grid" style="margin-top:18px">${field('Ancho (mm)', 'width', 'number', t.width, 'min="100" max="300" required')}${field('Alto (mm)', 'height', 'number', t.height, 'min="50" max="180" required')}${select(
      'Tipografía',
      'font',
      ['Arial', 'Georgia', 'Courier New'].map((id) => ({ id, name: id })),
      t.font
    )}${select(
      'Formato de fecha',
      'dateFormat',
      [
        { id: 'dd/mm/yyyy', name: 'DD/MM/AAAA' },
        { id: 'yyyy-mm-dd', name: 'AAAA-MM-DD' }
      ],
      t.dateFormat
    )}${field('Margen horizontal (mm)', 'marginX', 'number', t.marginX || 0, 'min="0" max="30" step="0.1"')}${field('Margen vertical (mm)', 'marginY', 'number', t.marginY || 0, 'min="0" max="30" step="0.1"')}</div><div class="table-wrap" style="margin-top:18px"><table><thead><tr><th>Campo</th><th>X mm</th><th>Y mm</th><th>Tamaño pt</th><th>Alineación</th></tr></thead><tbody>${t.fields.map((f) => `<tr><td>${labels[f.key]}</td><td><input type="number" name="${f.key}_x" value="${f.x}" min="0" max="299" step="0.1" required aria-label="${labels[f.key]} posición horizontal"></td><td><input type="number" name="${f.key}_y" value="${f.y}" min="0" max="179" step="0.1" required aria-label="${labels[f.key]} posición vertical"></td><td><input type="number" name="${f.key}_size" value="${f.size}" min="6" max="24" required aria-label="${labels[f.key]} tamaño"></td><td><select name="${f.key}_align" aria-label="${labels[f.key]} alineación">${['left', 'center', 'right'].map((v) => `<option value="${v}" ${f.align === v ? 'selected' : ''}>${{ left: 'Izquierda', center: 'Centro', right: 'Derecha' }[v]}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table></div><div class="form-error" role="alert"></div><div class="form-actions">${button('Actualizar vista previa', 'template-preview', '', 'eye')}<button class="primary" ${Auth.can('config') ? '' : 'disabled'}>${icon('tick')}Guardar plantilla</button></div></form><div style="margin-top:20px;overflow:auto" id="template-preview">${printSheet(t, sample, true)}</div><div class="form-actions">${button('Imprimir simulación', 'template-print', '', 'print')}</div>`,
    { wide: true }
  );
  UI.printSample = sample;
  UI.printTemplate = t;
}
function readTemplate(form) {
  const fd = new FormData(form);
  const t = {
    bankId: form.dataset.form.split(':')[1],
    width: Number(fd.get('width')),
    height: Number(fd.get('height')),
    font: fd.get('font'),
    dateFormat: fd.get('dateFormat'),
    marginX: Number(fd.get('marginX')),
    marginY: Number(fd.get('marginY')),
    fields: ['date', 'beneficiary', 'amount', 'words'].map((key) => ({
      key,
      x: Number(fd.get(key + '_x')),
      y: Number(fd.get(key + '_y')),
      size: Number(fd.get(key + '_size')),
      align: fd.get(key + '_align')
    }))
  };
  ensure(
    t.fields.every((f) => f.x + t.marginX < t.width && f.y + t.marginY < t.height),
    'Los campos con márgenes exceden el papel.'
  );
  return t;
}
function printSheet(t, c, preview = false) {
  const data = {
    date: t.dateFormat === 'yyyy-mm-dd' ? c.dueDate : fmtDate(c.dueDate),
    beneficiary:
      state.beneficiaries.find((p) => p.id === c.beneficiaryId)?.name ||
      c.drawer ||
      'Beneficiario de demostración',
    amount: Money.format(c.amount, c.currency),
    words: Money.words(c.amount, c.currency)
  };
  return `<div class="print-sheet" style="width:${Number(t.width)}mm;height:${Number(t.height)}mm;font-family:${['Arial', 'Georgia', 'Courier New'].includes(t.font) ? t.font : 'Arial'}"><div class="print-watermark">SIMULACIÓN · SIN VALIDEZ</div>${t.fields.map((f) => `<span class="print-field" style="left:${Number(f.x) + (Number(t.marginX) || 0)}mm;top:${Number(f.y) + (Number(t.marginY) || 0)}mm;font-size:${Number(f.size)}pt;transform:translateX(${f.align === 'right' ? '-100' : f.align === 'center' ? '-50' : '0'}%)">${esc(data[f.key] || '')}</span>`).join('')}<span style="position:absolute;bottom:3mm;left:5mm;font:8pt Arial">PRUEBA · Folio · Cheque ${esc(c.number)} · No es un instrumento bancario</span></div>`;
}
function commandPalette(query = '') {
  const el = $('#command');
  el.innerHTML = `<input class="command-search" id="command-query" aria-label="Buscar módulos, cheques y beneficiarios" placeholder="¿A dónde querés ir?" value="${esc(query)}" autocomplete="off"><div class="command-results" id="command-results"></div><div class="table-bottom"><span>↑ ↓ navegar · Enter abrir</span><span>Esc cerrar</span></div>`;
  updateCommands(query);
  el.showModal();
  $('#command-query').focus();
}
function updateCommands(q) {
  const term = q.toLowerCase();
  const entries = [
    ...modules.map(([id, name, ic]) => ({ name, action: 'nav:' + id, icon: ic, meta: 'Módulo' })),
    { name: 'Emitir un cheque', action: 'issue', icon: 'plus', meta: 'Acción' },
    ...state.checks
      .filter(
        (c) =>
          q &&
          [c.number, c.reference, state.beneficiaries.find((b) => b.id === c.beneficiaryId)?.name]
            .join(' ')
            .toLowerCase()
            .includes(term)
      )
      .slice(0, 15)
      .map((c) => ({
        name:
          '#' +
          c.number +
          ' · ' +
          (state.beneficiaries.find((p) => p.id === c.beneficiaryId)?.name || 'Disponible'),
        action: 'detail:checks:' + c.id,
        icon: 'check',
        meta: statusLabels[c.status]
      })),
    ...state.beneficiaries
      .filter((b) => q && b.name.toLowerCase().includes(term))
      .map((b) => ({
        name: b.name,
        action: 'beneficiary:' + b.id,
        icon: 'users',
        meta: 'Beneficiario'
      }))
  ]
    .filter((x) => !q || x.name.toLowerCase().includes(term))
    .slice(0, 25);
  $('#command-results').innerHTML =
    entries
      .map((x) =>
        button(
          `${icon(x.icon)}${esc(x.name)}<small>${esc(x.meta)}</small>`,
          x.action,
          'command-item'
        )
      )
      .join('') || empty('Sin resultados', 'Pruebe con un número de cheque, nombre o módulo.');
}
function userPermissionsForm(id = state.users[0]?.id) {
  Auth.require('config');
  const u = find('users', id);
  modal(
    'Límites y cuentas por usuario',
    `${select('Usuario de simulación', 'userId', state.users, u.id, 'id="permissions-user"')}<div class="divider"></div><form data-form="user-permissions:${u.id}"><h3>Cuentas habilitadas para operar</h3><label class="flex" style="margin:15px 0"><input type="checkbox" name="allAccounts" ${u.accounts.includes('*') ? 'checked' : ''}>Todas las cuentas</label>${state.accounts.map((a) => `<label class="flex" style="margin:9px 0"><input type="checkbox" name="account" value="${a.id}" ${u.accounts.includes(a.id) ? 'checked' : ''}>${esc(a.alias)} · ${a.currency}</label>`).join('')}<div class="divider"></div><div class="form-grid">${Object.keys(
      currencies
    )
      .map((c) =>
        field(
          'Límite por operación · ' + c,
          'limit_' + c,
          'text',
          Money.input(u.limit[c], c),
          'required inputmode="decimal"'
        )
      )
      .join(
        ''
      )}</div><div class="form-error"></div><div class="form-actions"><button class="primary">Guardar permisos</button></div></form><p class="form-note">La matriz determina las operaciones de cada perfil. El alcance de cuentas restringe la operación y las vistas financieras. Esto es una simulación local.</p>`
  );
}
function exchangeForm() {
  const items = Object.keys(currencies).map((id) => ({ id, name: id }));
  modal(
    'Conversión explícita de moneda',
    `<form data-form="exchange"><div class="form-grid">${select('Tasa registrada', 'rateId', [{ id: '', name: 'Seleccione una tasa' }, ...state.exchangeRates.map((r) => ({ id: r.id, name: `${r.from} → ${r.to} · ${r.numerator}/${r.denominator} · ${r.date}` }))], '', 'required')}${field('Importe en moneda origen', 'amount', 'text', '', 'required inputmode="decimal"')}</div><div class="form-error"></div><div id="conversion-result" class="form-note" style="margin-top:16px">El cálculo no altera saldos ni convierte los tableros.</div><div class="form-actions"><button class="primary">Calcular conversión</button></div></form>${Auth.can('config') ? `<div class="divider"></div><h3>Registrar tasa (moneda destino por unidad de origen)</h3><form data-form="exchange-rate"><div class="form-grid" style="margin-top:16px">${select('Desde', 'from', items, 'USD')}${select('Hacia', 'to', items, 'PYG')}${field('Numerador entero', 'numerator', 'number', '7500', 'min="1" required')}${field('Denominador entero', 'denominator', 'number', '1', 'min="1" required')}${field('Fecha de referencia', 'date', 'date', today(), 'required')}</div><div class="form-error"></div><div class="form-actions"><button>Registrar tasa</button></div></form>` : ''}`
  );
}
function confirmReset(demo) {
  Auth.require('config');
  modal(
    demo ? 'Restaurar escenario de demostración' : 'Comenzar desde cero',
    `<p class="form-note">Se reemplazarán los registros operativos del espacio local. La bitácora existente se conserva. Exporte primero un respaldo si necesita recuperar los datos.</p><div style="margin-top:18px">${field('Escriba CONFIRMAR para continuar', 'confirmation', 'text', '', 'required pattern="CONFIRMAR" autocomplete="off"')}</div>`,
    {
      form: 'reset:' + String(demo),
      submit: demo ? 'Restaurar demostración' : 'Vaciar registros operativos'
    }
  );
}
function backupForm() {
  Auth.require('config');
  modal(
    'Importar respaldo JSON',
    `<p class="form-note">Se verificará versión, numeraciones, referencias, estados e importes antes de reemplazar los datos. La bitácora actual se conserva y se registra la importación.</p><label style="margin-top:18px">Archivo de respaldo *<input type="file" name="backup" accept=".json,application/json" required></label>${field('Escriba IMPORTAR para confirmar', 'confirmation', 'text', '', 'required pattern="IMPORTAR"')}`,
    { form: 'restore', submit: 'Validar y restaurar' }
  );
}
function bookStatusForm(id) {
  const b = find('books', id);
  Auth.require('manage', b.accountId);
  modal(
    'Administrar chequera',
    `${select(
      'Nuevo estado administrativo',
      'status',
      Object.entries(bookLabels)
        .filter(([k]) => !['partial', 'exhausted'].includes(k))
        .map(([id, name]) => ({ id, name })),
      b.status
    )}<div style="margin-top:16px">${txt('Motivo obligatorio *', 'reason')}</div><div class="form-note" style="margin-top:16px">Activa, parcialmente utilizada y agotada se derivan automáticamente del inventario habilitado. Extravío afecta a todas las hojas no finalizadas y conserva sus obligaciones.</div>`,
    { form: 'book-status:' + id, submit: 'Registrar estado' }
  );
}
function replaceForm(id) {
  const c = find('checks', id);
  Auth.require('issue', c.accountId);
  modal(
    'Reemplazar cheque #' + esc(c.number),
    `<p class="form-note">El original permanecerá en el historial y se enlazará al nuevo cheque. La obligación se trasladará una sola vez, conservando beneficiario, importe y moneda.</p><div class="form-grid" style="margin-top:18px">${select(
      'Chequera de reemplazo',
      'bookId',
      state.books
        .filter(
          (b) =>
            ['active', 'partial'].includes(Domain.bookState(b)) &&
            find('accounts', b.accountId).currency === c.currency
        )
        .map((b) => ({ ...b, name: b.code || b.id }))
    )}${field('Fecha de pago', 'dueDate', 'date', c.dueDate < today() ? today() : c.dueDate, 'required')}${txt('Motivo *', 'reason', '', 'class="full"')}<label class="full flex"><input type="checkbox" name="bankConfirmed">Tengo confirmación efectiva del banco de no pago del original</label></div>`,
    { form: 'replace:' + id, submit: 'Registrar reemplazo' }
  );
}
async function handleAction(action) {
  const [name, a, b, c] = action.split(':');
  if ($('#command').open && name !== 'command') $('#command').close();
  switch (name) {
    case 'nav':
      navigate(a);
      break;
    case 'mobile-menu':
      $('#sidebar').classList.toggle('visible');
      break;
    case 'collapse':
      document.body.classList.toggle('compact');
      break;
    case 'theme':
      document.body.classList.toggle('dark');
      localStorage.setItem(
        'folio.theme',
        document.body.classList.contains('dark') ? 'dark' : 'light'
      );
      renderChrome();
      break;
    case 'command':
      commandPalette();
      break;
    case 'notifications':
      showNotifications();
      break;
    case 'alert-nav':
      navigate(a);
      UI.status = b || '';
      render();
      break;
    case 'new':
      entityForm(a);
      break;
    case 'edit':
      entityForm(a, b);
      break;
    case 'book':
      UI.selectedBook = a;
      UI.status = '';
      UI.view = 'grid';
      render();
      break;
    case 'back-books':
      UI.selectedBook = '';
      UI.status = '';
      render();
      break;
    case 'book-status':
      bookStatusForm(a);
      break;
    case 'detail':
      openDetail(a, b);
      break;
    case 'close-modal':
      $('#modal').close();
      break;
    case 'close-drawer':
      $('#drawer').close();
      break;
    case 'drawer-tab':
      openDetail(UI.drawerType, UI.drawerId, a);
      break;
    case 'issue':
      beginWizard(a);
      break;
    case 'issue-check': {
      const check = find('checks', a);
      $('#drawer').close();
      beginWizard(check.bookId, check.id);
      break;
    }
    case 'issue-order':
      beginWizard('', '', a);
      break;
    case 'batch':
      batchForm();
      break;
    case 'wizard-back':
      UI.wizard.step--;
      wizardForm();
      break;
    case 'wizard-beneficiary':
      UI.wizard.pendingBeneficiary = true;
      entityForm('beneficiaries');
      break;
    case 'approve':
      approvalForm(a);
      break;
    case 'transition':
      operationForm(a, b, c);
      break;
    case 'replace':
      replaceForm(a);
      break;
    case 'view':
      UI.view = a;
      UI.pageNumber = 1;
      render();
      break;
    case 'range':
      UI.chartRange = Number(a);
      render();
      break;
    case 'clear-filters':
      Object.assign(UI, {
        account: '',
        status: '',
        query: '',
        dateFrom: '',
        dateTo: '',
        pageNumber: 1
      });
      render();
      break;
    case 'columns':
      modal(
        'Columnas de la tabla',
        `<form data-form="columns"><label class="flex"><input type="checkbox" name="reference" ${UI.columns.reference ? 'checked' : ''}>Referencia documental</label><label class="flex" style="margin-top:14px"><input type="checkbox" name="concept" ${UI.columns.concept ? 'checked' : ''}>Concepto debajo del beneficiario</label><div class="form-actions"><button class="primary">Aplicar columnas</button></div></form>`
      );
      break;
    case 'previous':
      UI.pageNumber = Math.max(1, UI.pageNumber - 1);
      render();
      break;
    case 'next':
      UI.pageNumber++;
      render();
      break;
    case 'export':
      exportCSV();
      break;
    case 'metrics':
      metrics();
      break;
    case 'customize-dashboard':
      modal(
        'Personalizar dashboard',
        `<div class="stack">${[
          ['balance', 'Saldo registrado'],
          ['committed', 'Compromisos'],
          ['projected', 'Saldo proyectado'],
          ['available', 'Hojas disponibles']
        ]
          .map(
            ([id, name]) =>
              `<label class="flex"><input type="checkbox" name="widget" value="${id}" ${(state.config.homeWidgets || ['balance', 'committed', 'projected', 'available']).includes(id) ? 'checked' : ''}>${name}</label>`
          )
          .join('')}</div>`,
        { form: 'dashboard', submit: 'Guardar dashboard' }
      );
      break;
    case 'type-rules':
      typeRulesForm();
      break;
    case 'book-history':
      bookHistory(a);
      break;
    case 'permissions':
      modal('Matriz de permisos', permissionsTable(), { wide: true });
      break;
    case 'user-permissions':
      userPermissionsForm();
      break;
    case 'ledger':
      ledger(a);
      break;
    case 'realize':
      modal('Efectivizar movimiento', txt('Justificación *', 'reason'), {
        form: 'realize:' + a,
        submit: 'Registrar movimiento efectivo'
      });
      break;
    case 'beneficiary': {
      const p = find('beneficiaries', a);
      modal(
        esc(p.name),
        `<p class="muted small">${esc(p.document)} · ${esc(p.type)} · ${esc(p.email || p.phone || 'Sin contacto')}</p><div style="margin-top:20px">${checkTable(state.checks.filter((c) => c.beneficiaryId === a))}</div>`,
        { wide: true }
      );
      break;
    }
    case 'calendar-view':
      UI.calendarView = a;
      render();
      break;
    case 'calendar-today':
      UI.calendarDate = today();
      render();
      break;
    case 'calendar-month':
      UI.calendarDate = a + '-01';
      UI.calendarView = 'month';
      render();
      break;
    case 'calendar-prev':
    case 'calendar-next': {
      const direction = name === 'calendar-prev' ? -1 : 1;
      const date = new Date(UI.calendarDate + 'T12:00:00');
      if (['day', 'week'].includes(UI.calendarView))
        UI.calendarDate = addDays(UI.calendarDate, direction * (UI.calendarView === 'day' ? 1 : 7));
      else {
        date.setDate(1);
        if (UI.calendarView === 'year') date.setFullYear(date.getFullYear() + direction);
        else date.setMonth(date.getMonth() + direction);
        UI.calendarDate =
          date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-01';
      }
      render();
      break;
    }
    case 'day':
      modal('Detalle del día', dayContent(a), { wide: true });
      break;
    case 'match':
      matchForm(a, b);
      break;
    case 'reverse':
      Auth.require('reconcile', find('reconciliations', a).accountId);
      modal(
        'Revertir conciliación',
        `<p class="form-note">La reversión vuelve los movimientos a pendientes, conserva el débito/crédito y registra el motivo en auditoría. No se permite en períodos cerrados.</p><div style="margin-top:16px">${txt('Motivo obligatorio *', 'reason')}</div>`,
        { form: 'reverse:' + a, submit: 'Confirmar reversión' }
      );
      break;
    case 'regularize': {
      const s = find('statements', a);
      Auth.require('manage', s.accountId);
      modal(
        'Registrar diferencia del banco',
        `<div class="form-note">${esc(s.description || s.reference)} · ${Money.format(s.amount, s.currency)} · ${fmtDate(s.date)}<br>Se registrará un movimiento efectivo y quedará disponible para conciliación.</div><div style="margin-top:16px">${txt('Justificación *', 'reason')}</div>`,
        { form: 'regularize:' + a, submit: 'Registrar ajuste' }
      );
      break;
    }
    case 'import-statement':
      importStatementForm();
      break;
    case 'sample-csv':
      download(
        'extracto-ejemplo.csv',
        'date;amount;reference;description;bankBalance\r\n' +
          today() +
          ';-150000;REF-001;Comisión de ejemplo;\r\n',
        'text/csv'
      );
      break;
    case 'close-period':
      Auth.require('reconcile');
      modal(
        'Cerrar período conciliado',
        `<div class="form-grid">${select(
          'Cuenta',
          'accountId',
          permittedAccounts().map((a) => ({ ...a, name: a.alias + ' · ' + a.currency })),
          UI.account
        )}${field('Período', 'month', 'month', today().slice(0, 7), 'required')}${txt('Fundamento de cierre *', 'reason', '', 'class="full"')}</div><p class="form-note" style="margin-top:18px">Se requiere conciliar todos los movimientos del período. El cierre impide operaciones retroactivas y reversiones sobre dicho período.</p>`,
        { form: 'close-period', submit: 'Cerrar período' }
      );
      break;
    case 'audit-detail': {
      const log = find('audit', a);
      modal(
        'Detalle de auditoría',
        `<p class="muted small">${esc(log.operation)} · ${fmtTime(log.at)} · ${esc(log.user)}</p><div class="divider"></div><h3>Valores anteriores</h3><pre style="white-space:pre-wrap;overflow-wrap:anywhere;font-size:11px;margin:14px 0">${esc(JSON.stringify(log.before, null, 2))}</pre><h3>Valores nuevos</h3><pre style="white-space:pre-wrap;overflow-wrap:anywhere;font-size:11px;margin:14px 0">${esc(JSON.stringify(log.after, null, 2))}</pre><p class="form-note">${esc(log.reason)}</p>`,
        { wide: true }
      );
      break;
    }
    case 'backup':
      Auth.require('export');
      download(
        'folio-respaldo-' + today() + '.json',
        JSON.stringify(state, null, 2),
        'application/json'
      );
      toast('Respaldo JSON exportado.');
      break;
    case 'restore':
      backupForm();
      break;
    case 'reset-demo':
      confirmReset(true);
      break;
    case 'reset-empty':
      confirmReset(false);
      break;
    case 'exchange':
      exchangeForm();
      break;
    case 'receipt':
      showReceipt(a, b);
      break;
    case 'print-receipt':
      showReceipt(a, b);
      printDocument();
      break;
    case 'print-check': {
      const check = find(a, b);
      const bankId = a === 'received' ? check.bankId : find('accounts', check.accountId).bankId;
      templateForm(bankId, check);
      break;
    }
    case 'template':
      templateForm(a);
      break;
    case 'template-preview': {
      const t = readTemplate($('#modal form'));
      UI.printTemplate = t;
      $('#template-preview').innerHTML = printSheet(t, UI.printSample, true);
      break;
    }
    case 'template-print': {
      const t = readTemplate($('#modal form'));
      $('#print-root').innerHTML = printSheet(t, UI.printSample);
      printDocument();
      break;
    }
    case 'download-attachment': {
      const file = find('attachments', a);
      const bytes = Uint8Array.from(atob(file.data.split(',')[1]), (ch) => ch.charCodeAt(0));
      download(file.name, new Blob([bytes], { type: file.data.slice(5, file.data.indexOf(';')) }));
      break;
    }
    case 'print-report': {
      Auth.require('export');
      const r = reportData();
      $('#print-root').innerHTML =
        `<h2>Folio · ${reportTypes[UI.report]}</h2><p style="margin:12px 0">${today()} · ${UI.currency} · Demostración / registro local</p><table><thead><tr>${r.cols.map((x) => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${r.rows.map((row) => `<tr>${row.map((x) => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
      printDocument();
      break;
    }
    default:
      throw Error('Acción no reconocida: ' + name);
  }
}
const formData = (form) => Object.fromEntries(new FormData(form).entries());
async function submitForm(form) {
  const [kind, a, b, c] = form.dataset.form.split(':'),
    d = formData(form);
  switch (kind) {
    case 'entity': {
      let result;
      const existing = b ? clone(find(a, b)) : {};
      let input = { ...existing, ...d };
      if (a === 'accounts') {
        input.currency = existing.currency || d.currency;
        input.bankId = existing.bankId || d.bankId;
        input.initial = b ? existing.initial : Money.parse(d.initial, input.currency);
        input.overdraft = Money.parse(d.overdraft || '0', input.currency);
      }
      if (['orders', 'invoices'].includes(a)) {
        input.amount = Money.parse(d.amount, d.currency);
        if (a === 'orders') input.invoiceIds = d.invoiceId ? [d.invoiceId] : [];
      }
      if (a === 'banks') {
        const file = form.elements.logoFile.files[0];
        if (file) {
          ensure(
            file.size <= 200000 && ['image/png', 'image/jpeg'].includes(file.type),
            'Use PNG o JPEG de hasta 200 KB.'
          );
          input.logo = await readDataURL(file);
        }
        delete input.logoFile;
      }
      if (b) ensure(d.reason?.trim(), 'El motivo de modificación es obligatorio.');
      if (a === 'books') result = Services.createBook(input);
      else if (['movement', 'planned'].includes(a)) {
        const acc = find('accounts', d.accountId);
        input.amount = Money.parse(d.amount, acc.currency);
        input.planned = form.elements.planned.checked;
        result = Services.movement(input);
      } else if (a === 'received') {
        input.amount = Money.parse(d.amount, find('accounts', d.accountId).currency);
        result = Services.receive(input);
      } else if (a === 'statement') {
        const currency = find('accounts', d.accountId).currency;
        input.amount = Money.parse(d.amount, currency) * (d.direction === 'debit' ? -1 : 1);
        input.bankBalance = d.bankBalance ? signedParse(d.bankBalance, currency) : null;
        result = Services.statement(input);
      } else result = Services.save(a, input);
      if (a === 'beneficiaries' && UI.wizard?.pendingBeneficiary) {
        UI.wizard.pendingBeneficiary = false;
        UI.wizard.data.beneficiaryId = result.id;
        wizardForm();
        toast('Beneficiario registrado.');
        return;
      }
      $('#modal').close();
      render();
      toast(a === 'books' ? 'Chequera creada y numeración generada.' : 'Registro guardado.');
      break;
    }
    case 'wizard': {
      const w = UI.wizard;
      Object.assign(w.data, d);
      if (w.step < 3) {
        if (w.step === 1) {
          ensure(w.data.beneficiaryId, 'Seleccione un beneficiario.');
          ensure(
            state.books.some((b) => b.id === w.data.bookId),
            'Seleccione una chequera disponible.'
          );
        }
        if (w.step === 2) {
          const acc = find('accounts', find('books', w.data.bookId).accountId);
          ensure(Money.parse(w.data.amount, acc.currency) > 0, 'Ingrese un importe mayor a cero.');
          ensure(
            w.data.dueDate >= w.data.issueDate,
            'La fecha de pago no puede preceder a la emisión.'
          );
        }
        w.step++;
        wizardForm();
      } else {
        const input = {
          ...w.data,
          duplicateAcknowledged: form.elements.duplicateAcknowledged.checked,
          fundsAcknowledged: form.elements.fundsAcknowledged.checked
        };
        input.amount = Money.parse(
          input.amount,
          find('accounts', find('books', input.bookId).accountId).currency
        );
        const checks = Services.issue(input);
        $('#modal').close();
        UI.wizard = null;
        render();
        toast(checks[0].status === 'pending' ? 'Emisión enviada a aprobación.' : 'Cheque emitido.');
        showReceipt('checks', checks[0].id, 'Comprobante de solicitud de emisión');
      }
      break;
    }
    case 'batch': {
      const book = find('books', d.bookId),
        acc = find('accounts', book.accountId);
      const lines = parseCSV('document;amount;dueDate;concept\n' + d.batch, [
        'document',
        'amount',
        'dueDate',
        'concept'
      ]);
      const inputs = lines.map((row, i) => {
        const p = state.beneficiaries.find((p) => p.document === row.document);
        ensure(p, 'Beneficiario desconocido en fila ' + (i + 1));
        return {
          bookId: book.id,
          beneficiaryId: p.id,
          amount: Money.parse(row.amount, acc.currency),
          issueDate: d.issueDate,
          dueDate: row.dueDate,
          concept: row.concept
        };
      });
      const result = Services.issueBatch(inputs);
      $('#modal').close();
      render();
      toast(result.length + ' cheques registrados atómicamente.');
      break;
    }
    case 'operation': {
      const opts = { ...d, bankConfirmed: !!form.elements.bankConfirmed?.checked };
      if (a === 'checks') Services.transition(b, c, d.reason, opts);
      else Services.receivedTransition(b, c, d.reason, opts);
      $('#modal').close();
      render();
      openDetail(a, b);
      toast('Estado actualizado y auditado.');
      break;
    }
    case 'approve':
      Services.approve(a, d.reason);
      $('#modal').close();
      render();
      if ($('#drawer').open) openDetail('checks', a);
      toast('Aprobación registrada.');
      break;
    case 'replace': {
      const result = Services.replace(
        a,
        { bookId: d.bookId, dueDate: d.dueDate },
        d.reason,
        form.elements.bankConfirmed.checked
      );
      $('#modal').close();
      render();
      openDetail('checks', result.id);
      toast('Reemplazo registrado y enlazado al original.');
      break;
    }
    case 'book-status':
      Services.bookStatus(a, d.status, d.reason);
      $('#modal').close();
      render();
      toast('Estado administrativo actualizado.');
      break;
    case 'type-rules': {
      const checkRules = ['Diferido', 'A la vista', 'Otro parametrizado'].map((type, i) => ({
        type,
        minDays: Number(d['min_' + i]),
        maxDays: Number(d['max_' + i]),
        expiryDays: Number(d['expiry_' + i])
      }));
      Services.configure({ checkRules });
      $('#modal').close();
      render();
      toast('Reglas por tipo guardadas.');
      break;
    }
    case 'configuration': {
      const config = {
        requireApproval: form.elements.requireApproval.checked,
        allowOverdraft: form.elements.allowOverdraft.checked,
        dashboardCharts: form.elements.dashboardCharts.checked,
        alertDays: Number(d.alertDays),
        lowBook: Number(d.lowBook),
        expiryDays: Number(d.expiryDays),
        notificationPriority: d.notificationPriority,
        holidays: d.holidays.split(/\s+/).filter(Boolean),
        doubleThreshold: {},
        autonomyLimit: {}
      };
      for (const currency of Object.keys(currencies)) {
        config.doubleThreshold[currency] = Money.parse(d['threshold_' + currency], currency);
        config.autonomyLimit[currency] = Money.parse(d['autonomy_' + currency], currency);
      }
      Services.configure(config);
      render();
      toast('Parámetros guardados.');
      break;
    }
    case 'match':
      ensure(form.elements.verified.checked, 'Verifique los datos antes de confirmar.');
      Services.reconcile(a, d.statementId, d.reason);
      $('#modal').close();
      render();
      toast('Conciliación confirmada sin duplicar el movimiento.');
      break;
    case 'reverse':
      Services.reverseReconciliation(a, d.reason);
      $('#modal').close();
      render();
      toast('Conciliación revertida; saldo efectivo conservado.');
      break;
    case 'close-period':
      Services.closePeriod(d.accountId, d.month, d.reason);
      $('#modal').close();
      render();
      toast('Período cerrado.');
      break;
    case 'regularize': {
      const s = find('statements', a);
      Services.regularizeStatement(s.id, d.reason);
      $('#modal').close();
      render();
      toast('Diferencia registrada. Revise y concilie el movimiento.');
      break;
    }
    case 'import-statement': {
      const file = form.elements.csv.files[0];
      ensure(file && file.size < 2000000, 'Seleccione un archivo CSV de hasta 2 MB.');
      const currency = find('accounts', d.accountId).currency;
      const rows = parseCSV(await file.text()).map((r) => ({
        ...r,
        amount: signedParse(r.amount, currency),
        bankBalance: r.bankBalance ? signedParse(r.bankBalance, currency) : null
      }));
      Services.importStatement(d.accountId, rows);
      $('#modal').close();
      render();
      toast(rows.length + ' movimientos importados.');
      break;
    }
    case 'restore': {
      ensure(d.confirmation === 'IMPORTAR', 'Escriba IMPORTAR.');
      const file = form.elements.backup.files[0];
      ensure(file && file.size <= 10000000, 'Use un respaldo JSON de hasta 10 MB.');
      const parsed = JSON.parse(await file.text());
      Services.importBackup(parsed);
      closeDialogs();
      render();
      toast('Respaldo validado e importado.');
      break;
    }
    case 'reset':
      ensure(d.confirmation === 'CONFIRMAR', 'Escriba CONFIRMAR.');
      Services.reset(a === 'true');
      Object.assign(UI, { account: '', status: '', query: '', currency: 'PYG', selectedBook: '' });
      closeDialogs();
      render();
      toast(a === 'true' ? 'Demostración restaurada.' : 'Espacio listo para comenzar.');
      break;
    case 'dashboard': {
      const homeWidgets = new FormData(form).getAll('widget');
      ensure(homeWidgets.length > 0, 'Seleccione al menos un indicador.');
      Services.configure({ homeWidgets });
      $('#modal').close();
      render();
      toast('Dashboard personalizado.');
      break;
    }
    case 'columns':
      UI.columns = {
        reference: form.elements.reference.checked,
        concept: form.elements.concept.checked
      };
      $('#modal').close();
      render();
      break;
    case 'realize':
      Services.realize(a, d.reason);
      $('#modal').close();
      render();
      toast('Movimiento efectivizado una sola vez.');
      break;
    case 'template': {
      const template = readTemplate(form);
      Services.template(template);
      UI.printTemplate = template;
      $('#template-preview').innerHTML = printSheet(template, UI.printSample, true);
      toast('Plantilla guardada.');
      break;
    }
    case 'user-permissions': {
      const limits = {};
      for (const curr of Object.keys(currencies))
        limits[curr] = Money.parse(d['limit_' + curr], curr);
      const ids = form.elements.allAccounts.checked ? ['*'] : new FormData(form).getAll('account');
      Services.updateUser(a, ids, limits);
      render();
      toast('Permisos actualizados.');
      break;
    }
    case 'exchange-rate':
      Services.addRate({
        ...d,
        numerator: Number(d.numerator),
        denominator: Number(d.denominator)
      });
      exchangeForm();
      toast('Tasa registrada.');
      break;
    case 'exchange': {
      const rate = find('exchangeRates', d.rateId),
        result = Services.convert(Money.parse(d.amount, rate.from), rate.id);
      $('#conversion-result').textContent =
        Money.format(result.amount, result.currency) +
        ' · Tasa ' +
        rate.numerator +
        '/' +
        rate.denominator +
        ' · Fecha ' +
        rate.date +
        ' · Redondeo a la unidad menor, mitad hacia arriba.';
      break;
    }
    default:
      throw Error('Formulario desconocido.');
  }
}
function typeRulesForm() {
  Auth.require('config');
  const types = ['Diferido', 'A la vista', 'Otro parametrizado'];
  modal(
    'Reglas parametrizadas por tipo',
    `<p class="form-note">Valores de demostración, sin presunción legal. Cero en máximo o vencimiento desactiva ese control. Configure los plazos según el instrumento, la cuenta y las reglas aplicables a su operación.</p><div class="table-wrap" style="margin-top:18px"><table><thead><tr><th>Tipo</th><th>Días mínimos entre emisión y pago</th><th>Máximo (0 = desactivado)</th><th>Vencimiento desde pago (0 = desactivado)</th></tr></thead><tbody>${types
      .map((type, i) => {
        const r = state.config.checkRules?.find((r) => r.type === type) || {
          minDays: 0,
          maxDays: 0,
          expiryDays: 0
        };
        return `<tr><td>${type}</td><td><input type="number" name="min_${i}" value="${r.minDays}" min="0" max="3650" required aria-label="${type} días mínimos"></td><td><input type="number" name="max_${i}" value="${r.maxDays}" min="0" max="3650" required aria-label="${type} días máximos"></td><td><input type="number" name="expiry_${i}" value="${r.expiryDays}" min="0" max="3650" required aria-label="${type} vencimiento"></td></tr>`;
      })
      .join('')}</tbody></table></div>`,
    { form: 'type-rules', submit: 'Guardar reglas', wide: true }
  );
}
function bookHistory(id) {
  const b = find('books', id),
    checks = state.checks.filter((c) => c.bookId === id),
    ids = new Set(checks.map((c) => c.id));
  const logs = [
    ...state.history
      .filter((h) => ids.has(h.checkId))
      .map((h) => ({
        at: h.at,
        title: '#' + find('checks', h.checkId).number + ' · ' + statusLabels[h.to],
        reason: h.reason,
        userId: h.userId
      })),
    ...state.audit
      .filter((l) => l.entity === 'books' && l.entityId === id)
      .map((l) => ({ at: l.at, title: l.operation, reason: l.reason, userId: l.userId }))
  ].sort((a, b) => b.at.localeCompare(a.at));
  modal(
    'Historial de chequera · ' + esc(b.code || b.id),
    `<p class="muted small" style="margin-bottom:20px">${logs.length} eventos · Se muestran los 100 más recientes.</p><div class="timeline">${logs
      .slice(0, 100)
      .map(
        (l) =>
          `<div class="event"><strong class="small">${esc(l.title)}</strong><p>${esc(l.reason)}</p><small>${fmtTime(l.at)} · ${esc(state.users.find((u) => u.id === l.userId)?.name || l.userId)}</small></div>`
      )
      .join('')}</div>`,
    { wide: true }
  );
}
function readDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(Error('No se pudo leer el archivo.'));
    reader.readAsDataURL(file);
  });
}
function reportError(error, form = null) {
  const message = error?.message || 'No se pudo completar la operación.';
  if (form?.isConnected) {
    let box = form.querySelector('.form-error');
    if (!box) {
      box = document.createElement('div');
      form.append(box);
    }
    box.className = 'form-error error';
    box.textContent = message;
    box.setAttribute('role', 'alert');
    box.scrollIntoView?.({ block: 'nearest' });
  } else toast(message, true);
}
function init() {
  let storageError = null;
  try {
    const saved = Repository.load();
    state = saved || seedState();
    Domain.validate(state);
    if (!saved) Repository.save(state);
  } catch (error) {
    storageError = error;
    storageRecovery = true;
    state = emptyState();
  }
  try {
    if (localStorage.getItem('folio.theme') === 'dark') document.body.classList.add('dark');
  } catch {}
  render();
  if (storageError)
    modal(
      'No se pudo cargar el almacenamiento local',
      `<div class="error">${esc(storageError.message)}</div><p class="muted small">No se ha sobrescrito el contenido existente. Puede descargar los datos originales para recuperarlos o iniciar una nueva demostración desde Configuración.</p><div class="form-actions">${button('Descargar datos originales', 'recover-storage', '', 'down')}${button('Ir a configuración', 'nav:settings', 'primary')}</div>`
    );
  document.addEventListener('click', async (e) => {
    const nav = e.target.closest('[data-nav]');
    if (nav) {
      navigate(nav.dataset.nav);
      return;
    }
    const action = e.target.closest('[data-action]');
    if (action && !action.disabled) {
      e.preventDefault();
      try {
        if (action.dataset.action === 'recover-storage') {
          download(
            'folio-recuperacion.json',
            localStorage.getItem(StorageKey) || '{}',
            'application/json'
          );
          return;
        }
        await handleAction(action.dataset.action);
      } catch (error) {
        reportError(error);
      }
      return;
    }
    const row = e.target.closest('[data-open]');
    if (row) {
      const [type, id] = row.dataset.open.split(':');
      try {
        openDetail(type, id);
      } catch (error) {
        reportError(error);
      }
    }
  });
  document.addEventListener('submit', async (e) => {
    const form = e.target.closest('form[data-form]');
    if (!form) return;
    e.preventDefault();
    const submitter = e.submitter;
    if (submitter?.disabled) return;
    if (submitter) submitter.disabled = true;
    try {
      await submitForm(form);
    } catch (error) {
      reportError(error, form);
    } finally {
      if (submitter?.isConnected) submitter.disabled = false;
    }
  });
  document.addEventListener('input', (e) => {
    if (e.target.id === 'command-query') updateCommands(e.target.value);
    if (e.target.id === 'table-search') {
      UI.query = e.target.value;
      UI.pageNumber = 1;
      const cursor = e.target.selectionStart;
      render();
      const target = $('#table-search');
      target.focus();
      target.setSelectionRange(cursor, cursor);
    }
    if (e.target.id === 'wizard-amount') {
      try {
        const curr = find('accounts', find('books', UI.wizard.data.bookId).accountId).currency;
        $('#amount-words').textContent = Money.words(Money.parse(e.target.value, curr), curr);
      } catch {
        $('#amount-words').textContent = 'Use un importe válido, sin separador de miles.';
      }
    }
  });
  document.addEventListener('change', async (e) => {
    try {
      const id = e.target.id,
        v = e.target.value;
      if (id === 'user-select') {
        Store.setUser(v);
        UI.account = '';
        closeDialogs();
        render();
        toast('Perfil simulado: ' + Store.user().role);
      }
      if (
        [
          'currency-filter',
          'account-filter',
          'status-filter',
          'date-from',
          'date-to',
          'report-type',
          'sort-filter'
        ].includes(id)
      ) {
        const mapping = {
          'currency-filter': 'currency',
          'account-filter': 'account',
          'status-filter': 'status',
          'date-from': 'dateFrom',
          'date-to': 'dateTo',
          'report-type': 'report',
          'sort-filter': 'sort'
        };
        UI[mapping[id]] = v;
        UI.pageNumber = 1;
        if (id === 'currency-filter') UI.account = '';
        render();
      }
      if (id === 'permissions-user') userPermissionsForm(v);
      if (['wizard-bank', 'wizard-account', 'wizard-book'].includes(id)) {
        Object.assign(UI.wizard.data, formData(e.target.closest('form')));
        const w = UI.wizard.data;
        w.checkId = '';
        if (id === 'wizard-bank') {
          w.bankId = v;
          const first = permittedAccounts().find(
            (a) =>
              a.bankId === v &&
              a.status === 'active' &&
              state.books.some(
                (b) => b.accountId === a.id && ['active', 'partial'].includes(Domain.bookState(b))
              )
          );
          w.accountId = first?.id || '';
          w.bookId =
            state.books.find(
              (b) =>
                b.accountId === w.accountId && ['active', 'partial'].includes(Domain.bookState(b))
            )?.id || '';
        }
        if (id === 'wizard-account') {
          w.accountId = v;
          w.bookId =
            state.books.find(
              (b) => b.accountId === v && ['active', 'partial'].includes(Domain.bookState(b))
            )?.id || '';
        }
        if (id === 'wizard-book') w.bookId = v;
        ensure(w.bookId, 'No hay chequeras disponibles en esa cuenta.');
        wizardForm();
      }
      if (id === 'attachment-file') {
        const file = e.target.files[0];
        if (!file) return;
        ensure(
          file.size <= 1000000 &&
            ['application/pdf', 'image/png', 'image/jpeg'].includes(file.type),
          'Adjunte PDF, PNG o JPEG de hasta 1 MB.'
        );
        Services.attachment(UI.drawerId, {
          name: file.name,
          type: file.type,
          data: await readDataURL(file),
          size: file.size
        });
        openDetail(UI.drawerType, UI.drawerId, 'documents');
        toast('Documento adjuntado y auditado.');
      }
    } catch (error) {
      reportError(error);
    }
  });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      commandPalette();
    }
    if (e.key === 'Enter' && e.target.matches('[data-open]')) {
      const [type, id] = e.target.dataset.open.split(':');
      openDetail(type, id);
    }
    if ($('#command').open && ['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key)) {
      const buttons = [...$('#command-results').querySelectorAll('button')];
      if (e.key === 'Enter' && e.target.id === 'command-query') {
        buttons[0]?.click();
        e.preventDefault();
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const index = buttons.indexOf(document.activeElement);
        buttons[
          (index + (e.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length
        ]?.focus();
      }
    }
  });
  document.querySelectorAll('dialog').forEach((d) =>
    d.addEventListener('click', (e) => {
      if (e.target === d) {
        const r = d.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
          d.close();
      }
    })
  );
  window.addEventListener('storage', (e) => {
    if (e.key === StorageKey) {
      try {
        const saved = Repository.load();
        Domain.validate(saved);
        state = saved;
        closeDialogs();
        render();
        toast('Datos actualizados desde otra pestaña.');
      } catch (error) {
        reportError(error);
      }
    }
  });
  window.addEventListener('afterprint', () => document.body.classList.remove('print-document'));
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
  UI,
  seedState,
  parseCSV,
  App: { render, navigate, init, handleAction, submitForm }
};
document.addEventListener('DOMContentLoaded', init);
