'use strict';
const { check, money, sum, text, date } = require('./validation.cjs');
// One supplier balance, with issued instruments reserved until their final disposition.
function synchronize(business, treasury) {
  for (const purchase of business.purchases) {
    purchase.cashPaid ??= purchase.paid;
    const checks = treasury.checks.filter((c) => c.orderId && c.orderId === purchase.orderId);
    const settled = sum(
      checks.filter((c) => ['paid', 'reconciled'].includes(c.status)).map((c) => c.amount)
    );
    const reserved = sum(
      checks
        .filter(
          (c) =>
            c.amount > 0 &&
            !['available', 'void', 'replaced', 'paid', 'reconciled'].includes(c.status)
        )
        .map((c) => c.amount)
    );
    purchase.paid = sum([purchase.cashPaid, settled]);
    purchase.reserved = reserved;
    check(
      sum([purchase.paid, reserved]) <= purchase.total,
      'La instrumentación supera el saldo de la compra.'
    );
  }
}
function issue(business, treasury, p, run) {
  synchronize(business, treasury);
  const purchase = business.purchases.find((x) => x.id === p.purchaseId);
  check(purchase, 'Compra inexistente.');
  money(p.amount);
  check(
    p.amount <= purchase.total - purchase.paid - purchase.reserved,
    'El cheque supera el saldo disponible del proveedor.'
  );
  const supplier = business.parties.find((x) => x.id === purchase.supplierId),
    beneficiary = treasury.beneficiaries.find((x) => x.id === p.beneficiaryId);
  const normalize = (s) => String(s).replace(/\W/g, '').toLowerCase();
  check(
    beneficiary && normalize(beneficiary.document) === normalize(supplier.document),
    'El beneficiario debe corresponder al documento del proveedor.'
  );
  const book = treasury.books.find((x) => x.id === p.bookId),
    account = treasury.accounts.find((x) => x.id === book?.accountId);
  check(account?.currency === 'PYG', 'Compras operativas requieren cuenta PYG.');
  date(p.issueDate);
  date(p.dueDate);
  text(p.concept, 'Concepto');
  if (!purchase.orderId) {
    const order = run('save', [
      'orders',
      {
        reference: 'COMPRA-' + purchase.id,
        beneficiaryId: beneficiary.id,
        amount: purchase.total,
        currency: 'PYG',
        dueDate: p.dueDate,
        concept: 'Pago compra ' + purchase.reference,
        status: 'pending',
        invoiceIds: []
      }
    ]);
    purchase.orderId = order.id;
  } else
    check(
      treasury.orders.find((o) => o.id === purchase.orderId)?.beneficiaryId === beneficiary.id,
      'La compra tiene otro beneficiario instrumentado.'
    );
  return run('issue', [
    {
      bookId: p.bookId,
      beneficiaryId: p.beneficiaryId,
      amount: p.amount,
      issueDate: p.issueDate,
      dueDate: p.dueDate,
      concept: p.concept,
      orderId: purchase.orderId,
      reference: purchase.reference
    }
  ])[0];
}
module.exports = { synchronize, issue };
