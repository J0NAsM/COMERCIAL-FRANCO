(async () => {
  const { App, Store, Services: S, Domain: D, UI } = Treasury;
  const results = [];
  const assert = (ok, label) => {
    if (!ok) throw Error(label);
    results.push(label);
  };
  const close = () => document.querySelectorAll('dialog[open]').forEach((x) => x.close());
  const submit = async (values = {}) => {
    const f = document.querySelector('#modal form');
    for (const [key, value] of Object.entries(values)) {
      if (f.elements[key].type === 'checkbox') f.elements[key].checked = value;
      else f.elements[key].value = value;
    }
    if (!f.checkValidity()) throw Error('Invalid form ' + f.dataset.form);
    await App.submitForm(f);
  };
  const upload = (input, file) => {
    const dt = new DataTransfer();
    dt.items.add(file);
    input.files = dt.files;
  };
  assert(
    Store.get().checks.some((c) => c.id === localStorage.getItem('folio.test.proof')),
    'persistence survives full page reload'
  );
  Store.setUser('admin');
  S.reset(true);
  close();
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
    assert(
      document.documentElement.scrollWidth <= innerWidth,
      'responsive module ' + page + ' at ' + innerWidth + 'px'
    );
  }
  App.navigate('settings');
  await App.handleAction('new:accounts');
  await submit({
    bankId: 'b1',
    currency: 'USD',
    holder: 'Empresa QA',
    document: '80099009-1',
    number: 'EXTRA-USD',
    alias: 'Conciliación QA',
    initial: '1000.00',
    overdraft: '0',
    status: 'active'
  });
  const account = Store.get().accounts.find((a) => a.number === 'EXTRA-USD');
  await App.handleAction('import-statement');
  upload(
    document.querySelector('input[name=csv]'),
    new File(
      [
        'date;amount;reference;description;bankBalance\n' +
          D.today() +
          ';-2.50;EXTRA-CSV;Comisión QA;997.50'
      ],
      'extracto.csv',
      { type: 'text/csv' }
    )
  );
  await submit({ accountId: account.id });
  const statement = Store.get().statements.find((s) => s.reference === 'EXTRA-CSV');
  assert(statement.amount === -250, 'CSV file import respects minor units');
  await App.handleAction('regularize:' + statement.id);
  await submit({ reason: 'Comisión de prueba documentada' });
  const tx = Store.get().transactions.find((t) => t.statementOriginId === statement.id);
  assert(tx.amount === -250, 'regularization form records bank difference');
  let duplicateDenied = false;
  try {
    S.regularizeStatement(statement.id, 'Repetición');
  } catch {
    duplicateDenied = true;
  }
  assert(duplicateDenied, 'repeated regularization cannot double debit');
  await App.handleAction('match:' + tx.id + ':' + statement.id);
  await submit({
    statementId: statement.id,
    reason: 'Importe y documento verificados',
    verified: true
  });
  const rec = Store.get().reconciliations.find((r) => r.transactionId === tx.id);
  assert(rec.active, 'match form confirms reconciliation');
  await App.handleAction('reverse:' + rec.id);
  await submit({ reason: 'Prueba de reversión contable' });
  assert(
    !Store.get().reconciliations.find((r) => r.id === rec.id).active,
    'reversal form preserves audit'
  );
  await App.handleAction('match:' + tx.id + ':' + statement.id);
  await submit({ statementId: statement.id, reason: 'Confirmación definitiva', verified: true });
  await App.handleAction('close-period');
  await submit({ accountId: account.id, month: D.today().slice(0, 7), reason: 'Cierre QA' });
  assert(
    Store.get().closedPeriods.some((p) => p.accountId === account.id),
    'close-period form locks reconciled month'
  );
  await App.handleAction('exchange');
  const rate = Store.get().exchangeRates[0];
  await submit({ rateId: rate.id, amount: '10.25' });
  assert(
    document.querySelector('#conversion-result').textContent.includes('76.875'),
    'explicit conversion uses registered rational rate'
  );
  close();
  const original = structuredClone(Store.get());
  await App.handleAction('restore');
  upload(
    document.querySelector('input[name=backup]'),
    new File([JSON.stringify(original)], 'backup.json', { type: 'application/json' })
  );
  await submit({ confirmation: 'IMPORTAR' });
  assert(
    Store.get().checks.length === original.checks.length,
    'JSON restore form validates complete backup'
  );
  App.navigate('reports');
  UI.report = 'projected';
  App.render();
  const captured = [];
  const create = URL.createObjectURL.bind(URL);
  URL.createObjectURL = (blob) => {
    captured.push(blob);
    return create(blob);
  };
  await App.handleAction('export');
  URL.createObjectURL = create;
  const csv = await captured[0].text();
  assert(
    csv.includes('Saldo proyectado') && csv.split('\r\n').length === 91,
    'CSV export contains all 90 projected days'
  );
  App.navigate('home');
  await App.handleAction('customize-dashboard');
  const form = document.querySelector('#modal form');
  form.querySelector('input[value=available]').checked = false;
  await App.submitForm(form);
  assert(
    document.querySelector('[data-widget=available]').classList.contains('hidden'),
    'dashboard customization persists widget selection'
  );
  await App.handleAction('reset-empty');
  await submit({ confirmation: 'CONFIRMAR' });
  assert(
    Store.get().checks.length === 0 && Store.get().banks.length === 0,
    'start-from-zero form clears operational data'
  );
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
    assert(!!document.querySelector('h1'), 'empty-state render ' + page);
  }
  assert(Store.get().audit.length > 0, 'data reset preserves audit history');
  await App.handleAction('reset-demo');
  await submit({ confirmation: 'CONFIRMAR' });
  assert(
    Store.get().checks.length === 155 && D.validate(Store.get()),
    'restore-demo form recreates valid 155-check scenario'
  );
  localStorage.removeItem('folio.test.proof');
  App.navigate('home');
  return { passed: results.length, failed: 0, results };
})();
