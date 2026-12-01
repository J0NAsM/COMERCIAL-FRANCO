"""Pure transformations for REVIEW ONLY; all source rows and findings remain private.

The output intentionally is not the executable migration schema. Unverified status,
currency, due-date and balance semantics must be resolved before an import is built.
"""
from __future__ import annotations

from collections import Counter
from decimal import Decimal, InvalidOperation
import re

MAX_SAFE = 9007199254740991


def exact_nonnegative_integer(value, label, *, positive=False):
    if isinstance(value, bool) or value is None:
        raise ValueError(label + ": missing/non-numeric value")
    try:
        number = Decimal(str(value))
    except InvalidOperation as error:
        raise ValueError(label + ": invalid decimal") from error
    if not number.is_finite() or number != number.to_integral_value():
        raise ValueError(label + ": fractional or non-finite value; rounding prohibited")
    if number < (1 if positive else 0) or number > MAX_SAFE:
        raise ValueError(label + ": outside supported safe integer range")
    return int(number)


def build_staging(raw, source_id):
    differences = []
    candidate = {"parties": [], "products": [], "credits": []}

    def problem(code, table, external_id=None, field=None):
        differences.append({"code": code, "table": table, "externalId": external_id, "field": field})

    for code in ("currency_requires_confirmation", "state_codes_require_confirmation",
                 "installment_date_requires_confirmation", "balance_and_partial_payment_semantics_require_confirmation",
                 "historical_interest_and_credit_notes_require_reconciliation"):
        problem(code, "business_policy")

    party_ids = set()
    for table, kind, pk in (("M_Cliente", "customer", "IdCliente"),
                            ("M_Proveedor", "supplier", "IdProveedor")):
        records = raw.get(table, [])
        identifiers = Counter(str(r.get(pk)) for r in records)
        documents = Counter(str(r.get("RUC") or "").strip().casefold() for r in records)
        for row in records:
            external_id = str(row.get(pk))
            document = str(row.get("RUC") or "").strip()
            name = str(row.get("Descripcion") or "").strip()
            if row.get(pk) is None or identifiers[external_id] > 1:
                problem("missing_or_duplicate_primary_id", table, external_id, pk)
                continue
            if not document or documents[document.casefold()] > 1:
                problem("missing_or_duplicate_document", table, external_id, "RUC")
                continue
            if not name:
                problem("missing_name", table, external_id, "Descripcion")
                continue
            candidate["parties"].append({"externalId": kind + ":" + external_id, "kind": kind,
                                         "name": name, "document": document})
            party_ids.add((kind, external_id))

    products = raw.get("M_Producto", [])
    product_ids = Counter(str(r.get("IdProducto")) for r in products)
    codes = Counter(str(r.get("CodigoBarra") or "").strip().casefold() for r in products)
    for row in products:
        external_id = str(row.get("IdProducto"))
        code = str(row.get("CodigoBarra") or "").strip()
        if row.get("IdProducto") is None or product_ids[external_id] > 1:
            problem("missing_or_duplicate_primary_id", "M_Producto", external_id, "IdProducto")
            continue
        if not code or codes[code.casefold()] > 1:
            problem("missing_or_duplicate_barcode", "M_Producto", external_id, "CodigoBarra")
            continue
        name = str(row.get("Descripcion") or "").strip()
        if not name:
            problem("missing_name", "M_Producto", external_id, "Descripcion")
            continue
        try:
            price = exact_nonnegative_integer(row.get("PrecioVenta"), "PrecioVenta", positive=True)
            stock = exact_nonnegative_integer(row.get("CantidadActual"), "CantidadActual")
        except ValueError:
            problem("unsupported_numeric_value_no_rounding", "M_Producto", external_id)
            continue
        candidate["products"].append({"externalId": external_id, "sku": code, "name": name,
                                      "price": price, "stock": stock})

    invoices = raw.get("T_FacturaCliente", [])
    invoice_ids = Counter(str(r.get("IdFacturaCliente")) for r in invoices)
    by_invoice = {str(r.get("IdFacturaCliente")): r for r in invoices}
    quota_ids = Counter(str(r.get("IdFacturaClienteCuota")) for r in raw.get("T_FacturaClienteCuota", []))
    groups = {}
    for row in raw.get("T_FacturaClienteCuota", []):
        external_id = str(row.get("IdFacturaClienteCuota"))
        invoice_id = str(row.get("IdFacturaCliente"))
        if row.get("IdFacturaClienteCuota") is None or quota_ids[external_id] > 1:
            problem("missing_or_duplicate_primary_id", "T_FacturaClienteCuota", external_id, "IdFacturaClienteCuota")
            continue
        invoice = by_invoice.get(invoice_id)
        if not invoice or invoice_ids[invoice_id] != 1:
            problem("orphan_or_ambiguous_invoice", "T_FacturaClienteCuota", external_id, "IdFacturaCliente")
            continue
        customer_id = str(invoice.get("IdCliente"))
        if ("customer", customer_id) not in party_ids:
            problem("orphan_or_rejected_customer", "T_FacturaCliente", invoice_id, "IdCliente")
            continue
        try:
            amount = exact_nonnegative_integer(row.get("MontoCuota"), "MontoCuota", positive=True)
            outstanding = exact_nonnegative_integer(row.get("SaldoCuota"), "SaldoCuota")
            partial = exact_nonnegative_integer(row.get("PagoParcial"), "PagoParcial")
            if outstanding > amount:
                raise ValueError("Balance exceeds installment")
        except ValueError:
            problem("unsupported_installment_amount_or_balance", "T_FacturaClienteCuota", external_id)
            continue
        fecha = str(row.get("Fecha") or "")
        if not re.fullmatch(r"\d{4}-\d{2}-\d{2}(?:T.*)?", fecha):
            problem("missing_or_invalid_date", "T_FacturaClienteCuota", external_id, "Fecha")
            continue
        group = groups.setdefault(invoice_id, {"externalId": invoice_id,
            "customerExternalId": "customer:" + customer_id,
            "referenceCandidate": str(invoice.get("NroFacturaCliente") or invoice_id),
            "sourceInvoiceState": invoice.get("TipoEstado"),
            "sourceInvoiceType": invoice.get("TipoFactura"),
            "sourceCancellationDate": invoice.get("FechaCanc"), "installments": []})
        # Never present PagoParcial, or amount-balance, as verified historical paid.
        group["installments"].append({"externalId": external_id, "sourceNumber": row.get("NroCuota"),
            "sourceFecha": fecha, "dueDateCandidate": fecha[:10], "amountCandidate": amount,
            "outstandingCandidate": outstanding, "partialPaymentSource": partial,
            "sourceState": row.get("TipoEstado")})

    for group in groups.values():
        group["installments"].sort(key=lambda i: (i["dueDateCandidate"], str(i["sourceNumber"])))
        dates = [i["dueDateCandidate"] for i in group["installments"]]
        if len(dates) != len(set(dates)):
            problem("duplicate_due_dates_require_policy", "T_FacturaCliente", group["externalId"])
        candidate["credits"].append(group)

    return {"schema": "legacy-staging-review-1", "sourceId": source_id,
            "requiresApproval": True, "importable": False, "candidate": candidate,
            "differences": differences,
            "policy": "No source values were rounded; rejected rows remain in raw-private.json. "
                      "This review document is deliberately incompatible with tools/migration.cjs."}
