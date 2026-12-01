'use strict';
const { check, text, money, sum, multiply, date, today, id, digest } = require('./validation.cjs');
const permissions = {
  admin: [
    'user.create',
    'user.disable',
    'password.change',
    'party.create',
    'product.create',
    'stock.adjust',
    'cash.open',
    'cash.move',
    'cash.count',
    'cash.close',
    'purchase.receive',
    'purchase.pay',
    'sale.create',
    'credit.create',
    'credit.collect',
    'legacy.ingest',
    'fiscal.queue',
    'treasury'
  ],
  manager: [
    'password.change',
    'party.create',
    'product.create',
    'stock.adjust',
    'cash.open',
    'cash.move',
    'cash.count',
    'cash.close',
    'purchase.receive',
    'purchase.pay',
    'sale.create',
    'credit.create',
    'credit.collect',
    'fiscal.queue',
    'treasury'
  ],
  cashier: [
    'password.change',
    'cash.open',
    'cash.move',
    'cash.count',
    'sale.create',
    'credit.collect',
    'treasury'
  ],
  auditor: ['password.change']
};
permissions.admin.push('purchase.issueCheck', 'user.configureTreasury');
permissions.admin.push('legacy.acknowledge');
const ownCommands = [
  'product.create',
  'stock.adjust',
  'purchase.receive',
  'purchase.pay',
  'purchase.issueCheck',
  'sale.create'
];
function empty() {
  return Object.fromEntries(
    [
      'parties',
      'products',
      'stockMovements',
      'cashes',
      'cashMovements',
      'purchases',
      'sales',
      'credits',
      'collections',
      'fiscalDocuments',
      'legacyEvents',
      'integrationOutbox',
      'audit'
    ].map((k) => [k, []])
  );
}
function find(state, table, key) {
  const row = state[table].find((r) => r.id === key);
  check(row, 'Registro no encontrado: ' + table);
  return row;
}
function cashForPosting(state, key, user) {
  const cash = find(state, 'cashes', key);
  check(cash.status === 'open', 'Caja cerrada.');
  check(cash.ownerId === user.id, 'Solo el responsable puede registrar en su caja.', 403);
  return cash;
}
function posting(state, cash, user, direction, amount, reason, at = today(), origin = null) {
  money(amount);
  text(reason, 'Motivo');
  date(at);
  check(at >= cash.openedDate && at <= today(), 'Fecha de movimiento fuera de la sesión abierta.');
  check(['in', 'out'].includes(direction), 'Dirección inválida.');
  const balance = sum([cash.balance, direction === 'in' ? amount : -amount]);
  check(balance >= 0, 'Fondos insuficientes.');
  const movement = {
    id: id('movement'),
    cashId: cash.id,
    userId: user.id,
    direction,
    amount,
    reason,
    date: at,
    origin
  };
  state.cashMovements.push(movement);
  cash.balance = balance;
  cash.lastCount = null;
  return movement;
}
function credit(state, p, user, saleId = null) {
  const customer = find(state, 'parties', p.customerId);
  check(customer.kind === 'customer', 'El crédito requiere cliente.');
  money(p.amount);
  check(
    Array.isArray(p.dueDates) && p.dueDates.length > 0 && p.dueDates.length <= 120,
    'Se requieren de 1 a 120 vencimientos.'
  );
  check(p.amount >= p.dueDates.length, 'Cuotas de al menos un guaraní.');
  p.dueDates.forEach((d, i) => {
    date(d);
    if (i) check(d > p.dueDates[i - 1], 'Vencimientos deben ser crecientes.');
  });
  const base = Math.floor(p.amount / p.dueDates.length),
    remainder = p.amount % p.dueDates.length;
  const record = {
    id: id('credit'),
    customerId: customer.id,
    amount: p.amount,
    reference: text(p.reference, 'Referencia'),
    saleId,
    createdBy: user.id,
    installments: p.dueDates.map((dueDate, i) => ({
      id: id('installment'),
      number: i + 1,
      dueDate,
      amount: base + (i < remainder ? 1 : 0),
      paid: 0
    }))
  };
  state.credits.push(record);
  return record;
}
function execute(state, user, alternative, type, p, helpers) {
  check(permissions[user.role]?.includes(type), 'Operación no autorizada.', 403);
  check(
    alternative === 'B' || !ownCommands.includes(type),
    'La alternativa A conserva esta responsabilidad en el sistema anterior.',
    403
  );
  check(p && typeof p === 'object' && !Array.isArray(p), 'Datos inválidos.');
  switch (type) {
    case 'user.create':
      return helpers.createUser(p);
    case 'user.disable':
      return helpers.disableUser(p);
    case 'user.configureTreasury':
      return helpers.configureTreasury(p);
    case 'password.change':
      return helpers.changePassword(p);
    case 'party.create': {
      check(['customer', 'supplier'].includes(p.kind), 'Tipo de tercero inválido.');
      const document = text(p.document, 'Documento', 80);
      check(
        !state.parties.some((x) => x.kind === p.kind && x.document === document),
        'Documento ya registrado.'
      );
      const row = { id: id('party'), kind: p.kind, name: text(p.name, 'Nombre'), document };
      state.parties.push(row);
      return row;
    }
    case 'product.create': {
      const sku = text(p.sku, 'SKU', 80);
      check(!state.products.some((x) => x.sku === sku), 'SKU ya registrado.');
      const row = {
        id: id('product'),
        sku,
        name: text(p.name, 'Nombre'),
        price: money(p.price),
        stock: 0
      };
      state.products.push(row);
      return row;
    }
    case 'stock.adjust': {
      const product = find(state, 'products', p.productId);
      check(
        Number.isSafeInteger(p.quantity) && p.quantity !== 0,
        'Ajuste de unidades entero y no cero.'
      );
      const at = date(p.date);
      check(at <= today(), 'El ajuste no puede ser futuro.');
      const balance = sum([product.stock, p.quantity]);
      check(balance >= 0, 'El ajuste deja stock negativo.');
      const row = {
        id: id('stock'),
        productId: product.id,
        quantity: p.quantity,
        balance,
        reason: text(p.reason, 'Motivo'),
        date: at,
        userId: user.id,
        origin: { kind: 'adjustment' }
      };
      product.stock = balance;
      state.stockMovements.push(row);
      return row;
    }
    case 'cash.open': {
      check(
        !state.cashes.some((c) => c.status === 'open' && c.ownerId === user.id),
        'El usuario ya tiene una caja abierta.'
      );
      const row = {
        id: id('cash'),
        name: text(p.name, 'Caja'),
        ownerId: user.id,
        status: 'open',
        opening: money(p.opening, true),
        balance: p.opening,
        openedDate: today(),
        openedAt: new Date().toISOString(),
        lastCount: null,
        counts: []
      };
      state.cashes.push(row);
      return row;
    }
    case 'cash.move': {
      const cash = cashForPosting(state, p.cashId, user);
      return posting(state, cash, user, p.direction, p.amount, p.reason, p.date);
    }
    case 'cash.count': {
      const cash = cashForPosting(state, p.cashId, user);
      money(p.counted, true);
      cash.lastCount = {
        id: id('count'),
        counted: p.counted,
        expected: cash.balance,
        difference: sum([p.counted, -cash.balance]),
        reason: text(p.reason, 'Motivo'),
        userId: user.id,
        at: new Date().toISOString()
      };
      (cash.counts ||= []).push(structuredClone(cash.lastCount));
      return cash.lastCount;
    }
    case 'cash.close': {
      const cash = find(state, 'cashes', p.cashId);
      check(cash.status === 'open', 'Caja cerrada.');
      check(cash.ownerId !== user.id, 'El cierre requiere un supervisor distinto del cajero.', 403);
      check(
        cash.lastCount && cash.lastCount.expected === cash.balance,
        'Se requiere arqueo vigente.'
      );
      check(p.counted === cash.lastCount.counted, 'El cierre debe confirmar el arqueo.');
      cash.status = 'closed';
      cash.closedBy = user.id;
      cash.closedAt = new Date().toISOString();
      cash.closeReason = text(p.reason, 'Motivo');
      return cash;
    }
    case 'purchase.receive': {
      const supplier = find(state, 'parties', p.supplierId);
      check(supplier.kind === 'supplier', 'Se requiere proveedor.');
      const reference = text(p.reference, 'Referencia');
      check(
        !state.purchases.some((x) => x.supplierId === supplier.id && x.reference === reference),
        'Compra ya recibida.'
      );
      const items = lines(state, p.items, true);
      const total = sum(items.map((x) => x.total));
      const row = {
        id: id('purchase'),
        supplierId: supplier.id,
        reference,
        items,
        total,
        paid: 0,
        date: today(),
        createdBy: user.id
      };
      for (const line of items) {
        const product = find(state, 'products', line.productId);
        product.stock = sum([product.stock, line.quantity]);
        state.stockMovements.push({
          id: id('stock'),
          productId: product.id,
          quantity: line.quantity,
          balance: product.stock,
          date: row.date,
          userId: user.id,
          reason: 'Recepción compra ' + reference,
          origin: { kind: 'purchase', id: row.id }
        });
      }
      state.purchases.push(row);
      return row;
    }
    case 'purchase.pay': {
      const purchase = find(state, 'purchases', p.purchaseId),
        cash = cashForPosting(state, p.cashId, user);
      money(p.amount);
      check(
        p.amount <= purchase.total - purchase.paid - (purchase.reserved || 0),
        'El pago excede el saldo disponible del proveedor.'
      );
      const movement = posting(
        state,
        cash,
        user,
        'out',
        p.amount,
        'Pago compra ' + purchase.reference,
        p.date,
        { kind: 'purchase', id: purchase.id }
      );
      purchase.cashPaid = sum([purchase.cashPaid ?? purchase.paid, p.amount]);
      purchase.paid = sum([purchase.paid, p.amount]);
      return movement;
    }
    case 'purchase.issueCheck':
      return helpers.issuePurchaseCheck(p);
    case 'sale.create': {
      const customer = find(state, 'parties', p.customerId);
      check(customer.kind === 'customer', 'Se requiere cliente.');
      check(['cash', 'credit'].includes(p.payment), 'Medio de pago inválido.');
      const items = lines(state, p.items, false);
      const total = sum(items.map((x) => x.total));
      const row = {
        id: id('sale'),
        customerId: customer.id,
        items,
        total,
        payment: p.payment,
        date: today(),
        createdBy: user.id
      };
      for (const line of items) {
        const product = find(state, 'products', line.productId);
        check(product.stock >= line.quantity, 'Stock insuficiente.');
        product.stock -= line.quantity;
        state.stockMovements.push({
          id: id('stock'),
          productId: product.id,
          quantity: -line.quantity,
          balance: product.stock,
          date: row.date,
          userId: user.id,
          reason: 'Venta ' + row.id,
          origin: { kind: 'sale', id: row.id }
        });
      }
      if (p.payment === 'cash')
        posting(
          state,
          cashForPosting(state, p.cashId, user),
          user,
          'in',
          total,
          'Venta ' + row.id,
          today(),
          { kind: 'sale', id: row.id }
        );
      else
        credit(
          state,
          { customerId: customer.id, amount: total, dueDates: p.dueDates, reference: row.id },
          user,
          row.id
        );
      state.sales.push(row);
      return row;
    }
    case 'credit.create':
      check(alternative === 'A', 'En B los créditos nacen de una venta.', 403);
      return credit(state, p, user);
    case 'credit.collect': {
      const c = find(state, 'credits', p.creditId),
        installment = c.installments.find((x) => x.id === p.installmentId);
      check(installment, 'Cuota inexistente.');
      money(p.amount);
      check(
        p.amount <= installment.amount - installment.paid,
        'El cobro supera el saldo de la cuota.'
      );
      const cash = cashForPosting(state, p.cashId, user);
      const movement = posting(
        state,
        cash,
        user,
        'in',
        p.amount,
        'Cobranza ' + c.reference,
        p.date,
        { kind: 'credit', id: c.id, installmentId: installment.id }
      );
      installment.paid = sum([installment.paid, p.amount]);
      const receipt = {
        id: id('collection'),
        creditId: c.id,
        installmentId: installment.id,
        movementId: movement.id,
        amount: p.amount,
        date: p.date,
        userId: user.id
      };
      state.collections.push(receipt);
      const imported =
        alternative === 'A' &&
        state.legacyEvents.find((e) => e.kind === 'credit' && e.resultId === c.id);
      if (imported)
        (state.integrationOutbox ||= []).push({
          id: 'outbox_' + receipt.id,
          sourceId: imported.sourceId,
          externalCreditId: imported.externalId,
          creditId: c.id,
          installmentId: installment.id,
          installmentNumber: installment.number,
          dueDate: installment.dueDate,
          currency: 'PYG',
          amount: p.amount,
          date: p.date,
          collectionId: receipt.id,
          movementId: movement.id,
          cashId: cash.id,
          status: 'pending',
          createdAt: new Date().toISOString()
        });
      return receipt;
    }
    case 'legacy.ingest': {
      check(alternative === 'A', 'La integración del sistema anterior se usa en A.', 403);
      const sourceId = text(p.sourceId, 'Origen', 100),
        externalId = text(p.externalId, 'Identificador externo', 150),
        hash = digest(p);
      const old = state.legacyEvents.find(
        (x) => x.sourceId === sourceId && x.externalId === externalId
      );
      if (old) {
        check(old.hash === hash, 'Identificador externo reutilizado con datos diferentes.', 409);
        return old;
      }
      check(['cash', 'credit'].includes(p.kind), 'Tipo de evento no admitido.');
      const result =
        p.kind === 'credit'
          ? credit(state, p.data, user)
          : posting(
              state,
              cashForPosting(state, p.data.cashId, user),
              user,
              p.data.direction,
              p.data.amount,
              p.data.reason,
              p.data.date,
              { kind: 'legacy', sourceId, externalId }
            );
      const row = {
        id: id('legacy'),
        sourceId,
        externalId,
        kind: p.kind,
        hash,
        resultId: result.id,
        at: new Date().toISOString()
      };
      state.legacyEvents.push(row);
      return row;
    }
    case 'legacy.acknowledge': {
      check(alternative === 'A', 'Las confirmaciones del sistema anterior se usan en A.', 403);
      const event = (state.integrationOutbox || []).find((e) => e.id === p.eventId);
      check(event, 'Evento de salida inexistente.');
      const externalReceiptId = text(p.externalReceiptId, 'Comprobante externo', 150);
      if (event.status === 'acknowledged') {
        check(
          event.externalReceiptId === externalReceiptId,
          'El evento ya tiene otro comprobante externo.',
          409
        );
        return event;
      }
      check(
        !(state.integrationOutbox || []).some(
          (e) =>
            e.id !== event.id &&
            e.sourceId === event.sourceId &&
            e.externalReceiptId === externalReceiptId
        ),
        'El comprobante externo ya confirma otro evento.',
        409
      );
      event.status = 'acknowledged';
      event.externalReceiptId = externalReceiptId;
      event.acknowledgedAt = new Date().toISOString();
      event.acknowledgedBy = user.id;
      return event;
    }
    case 'fiscal.queue': {
      const sale = find(state, 'sales', p.saleId);
      check(!state.fiscalDocuments.some((x) => x.saleId === sale.id), 'Documento ya en cola.');
      const row = {
        id: id('fiscal'),
        saleId: sale.id,
        status: 'blocked_configuration',
        reason:
          'Requiere RUC, timbrado, certificado, CSC y proveedor/ambiente homologado. No se envió a SIFEN.',
        at: new Date().toISOString()
      };
      state.fiscalDocuments.push(row);
      return row;
    }
    case 'treasury':
      return helpers.treasury(p);
    default:
      check(false, 'Comando desconocido.');
  }
}
function lines(state, items, purchase) {
  check(
    Array.isArray(items) && items.length > 0 && items.length <= 200,
    'Se requieren de 1 a 200 renglones.'
  );
  const ids = new Set();
  return items.map((line) => {
    const product = find(state, 'products', line.productId);
    check(!ids.has(product.id), 'Producto repetido en documento.');
    ids.add(product.id);
    money(line.quantity);
    const unitPrice = purchase ? money(line.unitCost) : product.price;
    return {
      productId: product.id,
      quantity: line.quantity,
      unitPrice,
      total: multiply(line.quantity, unitPrice)
    };
  });
}
function reports(state) {
  const overdue = state.credits.flatMap((c) =>
    c.installments
      .filter((i) => i.dueDate < today() && i.paid < i.amount)
      .map((i) => ({
        ...i,
        creditId: c.id,
        customerId: c.customerId,
        outstanding: i.amount - i.paid
      }))
  );
  return {
    currency: 'PYG',
    asOf: today(),
    salesTotal: sum(state.sales.map((s) => s.total)),
    purchasesTotal: sum(state.purchases.map((s) => s.total)),
    supplierOutstanding: sum(state.purchases.map((s) => s.total - s.paid)),
    cashBalance: sum(state.cashes.filter((c) => c.status === 'open').map((c) => c.balance)),
    creditOutstanding: sum(
      state.credits.flatMap((c) => c.installments.map((i) => i.amount - i.paid))
    ),
    overdue,
    overdueTotal: sum(overdue.map((i) => i.outstanding)),
    stock: state.products.map((p) => ({ id: p.id, sku: p.sku, name: p.name, stock: p.stock })),
    cashes: state.cashes
  };
}
module.exports = { empty, execute, reports, permissions, ownCommands };
