(async () => {
  let passed = 0;
  const assert = (v, m) => {
    if (!v) throw Error(m);
    passed++;
  };
  const settle = async () => {
    for (let i = 0; i < 100; i++) {
      if (!document.querySelector('button:disabled')) return;
      await new Promise((r) => setTimeout(r, 30));
    }
    throw Error('Operation timeout');
  };
  const navigate = async (id) => {
    document.querySelector(`[data-page="${id}"]`).click();
    await new Promise((r) => setTimeout(r, 30));
  };
  const submit = async (title, values) => {
    const detail = [...document.querySelectorAll('details')].find(
      (d) => d.querySelector('summary').textContent === title
    );
    assert(detail, 'Form ' + title);
    detail.open = true;
    const form = detail.querySelector('form');
    for (const [key, value] of Object.entries(values)) form.elements[key].value = value;
    assert(form.checkValidity(), 'Valid ' + title);
    form.requestSubmit();
    await settle();
    assert(
      !document.querySelector('#message.error'),
      'Command ' + title + ': ' + document.querySelector('#message').textContent
    );
  };
  const login = document.querySelector('#login-form');
  login.elements.username.value = 'test-admin';
  login.elements.password.value = 'synthetic-test-password-only';
  login.requestSubmit();
  await settle();
  assert(!document.querySelector('#workspace').hidden, 'Real login');
  assert(!localStorage.length, 'No operational localStorage');
  await navigate('cash');
  await submit('Abrir caja', { name: 'Caja E2E', opening: 10000 });
  let s = await (await fetch('/api/state')).json();
  const cash = s.business.cashes[0];
  await submit('Registrar ingreso o egreso', {
    cashId: cash.id,
    direction: 'in',
    amount: 500,
    date: new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Asuncion',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date()),
    reason: 'Ingreso sintético'
  });
  s = await (await fetch('/api/state')).json();
  assert(s.business.cashes[0].balance === 10500, 'Central cash updated');
  await navigate('parties');
  await submit('Registrar cliente o proveedor', {
    kind: 'customer',
    name: 'Cliente E2E',
    document: 'TEST-C'
  });
  await submit('Registrar cliente o proveedor', {
    kind: 'supplier',
    name: 'Proveedor E2E',
    document: 'TEST-P'
  });
  await navigate('inventory');
  await submit('Registrar producto', { sku: 'TEST-SKU', name: 'Producto E2E', price: 150 });
  s = await (await fetch('/api/state')).json();
  const product = s.business.products[0],
    customer = s.business.parties.find((p) => p.kind === 'customer'),
    supplier = s.business.parties.find((p) => p.kind === 'supplier');
  await navigate('purchases');
  let detail = document.querySelector('details');
  detail.open = true;
  let form = detail.querySelector('form');
  form.elements.supplierId.value = supplier.id;
  form.elements.reference.value = 'E2E-BUY';
  form.querySelector('[data-add-line]').click();
  form.elements.productId.value = product.id;
  form.elements.quantity.value = 4;
  form.elements.unitCost.value = 80;
  form.requestSubmit();
  await settle();
  assert(!document.querySelector('#message.error'), 'Purchase accepted');
  await navigate('sales');
  detail = document.querySelector('details');
  detail.open = true;
  form = detail.querySelector('form');
  form.elements.customerId.value = customer.id;
  form.elements.cashId.value = cash.id;
  form.elements.payment.value = 'cash';
  form.querySelector('[data-add-line]').click();
  form.elements.productId.value = product.id;
  form.elements.quantity.value = 2;
  form.requestSubmit();
  await settle();
  assert(!document.querySelector('#message.error'), 'Sale accepted');
  s = await (await fetch('/api/state')).json();
  assert(s.business.products[0].stock === 2, 'Sale decrements real stock');
  assert(s.business.cashes[0].balance === 10800, 'Sale increments same cash');
  for (const id of [
    'dashboard',
    'cash',
    'parties',
    'sales',
    'purchases',
    'inventory',
    'credits',
    'treasury',
    'fiscal',
    'reports',
    'users'
  ]) {
    await navigate(id);
    assert(!!document.querySelector('main h1'), 'Render ' + id);
    assert(document.documentElement.scrollWidth <= innerWidth, 'No overflow ' + id);
  }
  document.querySelector('#logout').click();
  await new Promise((r) => setTimeout(r, 150));
  assert((await fetch('/api/state')).status === 401, 'Logout revokes session');
  return { passed, failed: 0 };
})();
