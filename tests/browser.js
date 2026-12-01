/* Browser integration suite. Evaluated by Orca in the local demo page. */
(async () => {
  const { App, Store, Services: S, Domain: D, UI } = Treasury;
  const results = [];
  const assert = (condition, label) => {
    if (!condition) throw Error(label);
    results.push(label);
  };
  const close = () => document.querySelectorAll('dialog[open]').forEach((x) => x.close());
  const submit = async (values) => {
    const form = document.querySelector('#modal form');
    for (const [name, value] of Object.entries(values)) {
      if (!form.elements[name]) throw Error('Missing field ' + name);
      if (form.elements[name].type === 'checkbox') form.elements[name].checked = value;
      else form.elements[name].value = value;
    }
    if (!form.checkValidity())
      throw Error(
        'Native validation failed: ' +
          [...form.elements]
            .filter((e) => e.validity && !e.validity.valid)
            .map((e) => e.name)
            .join(',')
      );
    await App.submitForm(form);
  };
  Store.setUser('admin');
  S.reset(true);
  close();
  App.navigate('home');
  for (const page of [
    'home',
    'banks',
    'accounts',
    'books',
    'checks',
    'received',
    'beneficiaries',
    'orders',
    'approvals',
    'calendar',
    'reconciliation',
    'reports',
    'audit',
    'settings'
  ]) {
    App.navigate(page);
    assert(!!document.querySelector('main h1'), 'render module ' + page);
    assert(document.documentElement.scrollWidth <= innerWidth, 'no page overflow ' + page);
  }
  for (const view of ['table', 'grid', 'cards', 'timeline']) {
    App.navigate('checks');
    await App.handleAction('view:' + view);
    assert(
      document.querySelector('main').textContent.includes('Cheques emitidos'),
      'check view ' + view
    );
  }
  for (const view of ['day', 'week', 'month', 'year']) {
    App.navigate('calendar');
    await App.handleAction('calendar-view:' + view);
    assert(
      !!document.querySelector('.calendar-grid,.calendar-year,.metric-grid,.bank-row,.empty'),
      'calendar view ' + view
    );
  }
  for (const entity of Store.get()
    .checks.filter((c) => c.amount > 0)
    .slice(0, 16)) {
    await App.handleAction('detail:checks:' + entity.id);
    assert(document.querySelector('#drawer').open, 'detail ' + entity.status);
    await App.handleAction('drawer-tab:history');
    assert(!!document.querySelector('#drawer .timeline'), 'timeline ' + entity.status);
    close();
  }
  for (const entity of Store.get().received) {
    await App.handleAction('detail:received:' + entity.id);
    assert(
      document
        .querySelector('#drawer')
        .textContent.includes(Store.get().banks.find((b) => b.id === entity.bankId).name),
      'third-party issuing bank ' + entity.number
    );
    await App.handleAction('drawer-tab:documents');
    close();
  }
  App.navigate('banks');
  await App.handleAction('new:banks');
  await submit({
    name: 'Banco Navegador Demo',
    code: 'E2E',
    contact: 'contacto@prueba.example',
    status: 'active'
  });
  const bank = Store.get().banks.find((b) => b.code === 'E2E');
  assert(!!bank, 'bank form persists');
  await App.handleAction('new:accounts');
  await submit({
    bankId: bank.id,
    currency: 'PYG',
    holder: 'Empresa Demo E2E',
    document: '80099000-1',
    number: 'E2E-001',
    alias: 'Prueba navegador',
    initial: '100000000',
    overdraft: '0',
    status: 'active'
  });
  const account = Store.get().accounts.find((a) => a.number === 'E2E-001');
  assert(!!account, 'account form persists');
  await App.handleAction('new:books');
  await submit({
    code: 'BOOK-E2E',
    accountId: account.id,
    start: '000001',
    end: '000010',
    series: 'T',
    status: 'active',
    responsible: 'QA',
    location: 'Caja demo'
  });
  const book = Store.get().books.find((b) => b.code === 'BOOK-E2E');
  assert(
    Store.get().checks.filter((c) => c.bookId === book.id).length === 10,
    'book form generates exact range'
  );
  await App.handleAction('issue:' + book.id);
  await submit({ beneficiaryId: 'p1' });
  await submit({
    amount: '1500000',
    issueDate: D.today(),
    dueDate: D.addDays(D.today(), 5),
    concept: 'Prueba navegador individual'
  });
  await submit({ duplicateAcknowledged: false, fundsAcknowledged: false });
  const issued = Store.get().checks.find((c) => c.bookId === book.id && c.amount === 1500000);
  assert(issued.status === 'pending', 'three-step wizard creates approval request');
  assert(
    document.querySelector('#modal').textContent.includes('Comprobante'),
    'wizard opens internal voucher'
  );
  close();
  Store.setUser('approver');
  await App.handleAction('approve:' + issued.id);
  await submit({ reason: 'Verificación QA' });
  assert(
    Store.get().checks.find((c) => c.id === issued.id).status === 'approved',
    'approval form transitions state'
  );
  close();
  Store.setUser('admin');
  await App.handleAction('batch');
  await submit({
    bookId: book.id,
    issueDate: D.today(),
    batch:
      '80010002-2;2000000;' +
      D.addDays(D.today(), 6) +
      ';Lote uno\n80010003-3;3000000;' +
      D.addDays(D.today(), 7) +
      ';Lote dos'
  });
  assert(
    Store.get().checks.filter((c) => c.bookId === book.id && c.amount > 0).length === 3,
    'batch form creates both checks atomically'
  );
  await App.handleAction('new:received');
  await submit({
    accountId: account.id,
    bankId: 'b2',
    number: 'E2E-009',
    drawer: 'Cliente navegador',
    amount: '4000000',
    issueDate: D.today(),
    dueDate: D.addDays(D.today(), 2),
    custody: 'Caja de prueba'
  });
  assert(
    Store.get().received.some((r) => r.number === 'E2E-009'),
    'received form persists third-party check'
  );
  await App.handleAction('new:movement');
  await submit({
    accountId: account.id,
    type: 'deposit',
    amount: '500000',
    date: D.today(),
    reason: 'Prueba depósito navegador'
  });
  assert(
    Treasury.Finance.account(account.id).registered === 100500000,
    'movement form updates actual balance'
  );
  App.navigate('checks');
  UI.view = 'table';
  UI.account = account.id;
  UI.query = '000002';
  UI.status = 'pending';
  App.render();
  assert(
    document.querySelectorAll('tbody tr').length === 1,
    'combined number account status filters'
  );
  await App.handleAction('clear-filters');
  await App.handleAction('template:' + bank.id);
  await App.handleAction('template-preview');
  assert(!!document.querySelector('.print-watermark'), 'print preview marks simulation');
  close();
  await App.handleAction('command');
  assert(document.querySelector('#command').open, 'command palette opens');
  close();
  await App.handleAction('notifications');
  assert(document.querySelector('#modal').open, 'notification center opens');
  close();
  await App.handleAction('theme');
  assert(document.body.classList.contains('dark'), 'dark mode toggles');
  await App.handleAction('theme');
  window.folioPersistenceProof = issued.id;
  localStorage.setItem('folio.test.proof', issued.id);
  assert(D.validate(Store.get()), 'all browser operations preserve domain integrity');
  App.navigate('home');
  return {
    passed: results.length,
    failed: 0,
    checks: Store.get().checks.length,
    persistenceProof: issued.id,
    results
  };
})();
