import copy
import unittest
from staging import build_staging, exact_nonnegative_integer


def fixture():
    return {"M_Cliente": [{"IdCliente": 1, "Descripcion": "Synthetic customer", "RUC": "TEST-C"}],
            "M_Proveedor": [{"IdProveedor": 1, "Descripcion": "Synthetic supplier", "RUC": "TEST-S"}],
            "M_Producto": [{"IdProducto": 7, "CodigoBarra": "SYNTH-SKU", "Descripcion": "Synthetic item",
                            "CantidadActual": "3", "PrecioVenta": "101"}],
            "T_FacturaCliente": [{"IdFacturaCliente": 9, "IdCliente": 1, "NroFacturaCliente": 400,
                                  "TipoFactura": "fixture-type", "TipoEstado": "fixture-state", "FechaCanc": None}],
            "T_FacturaClienteCuota": [{"IdFacturaClienteCuota": 10, "IdFacturaCliente": 9, "NroCuota": 1,
                "Fecha": "2026-12-01T00:00:00", "MontoCuota": "101", "SaldoCuota": "50",
                "PagoParcial": "7", "TipoEstado": "fixture-state"}]}


class StagingTests(unittest.TestCase):
    def test_exact_values_and_no_rounding(self):
        self.assertEqual(exact_nonnegative_integer("1.0100000000000000E+002", "test"), 101)
        for value in ("1.5", "100.00000000000001", "NaN", "Infinity", "-1", "9007199254740992", None, True):
            with self.assertRaises(ValueError):
                exact_nonnegative_integer(value, "test")

    def test_source_is_unchanged_and_ids_are_namespaced(self):
        raw = fixture()
        before = copy.deepcopy(raw)
        result = build_staging(raw, "synthetic-source")
        self.assertEqual(raw, before)
        self.assertEqual({p["externalId"] for p in result["candidate"]["parties"]}, {"customer:1", "supplier:1"})
        self.assertFalse(result["importable"])
        self.assertNotEqual(result["schema"], 1)

    def test_partial_payment_is_never_assumed_to_be_historical_paid(self):
        result = build_staging(fixture(), "test")
        installment = result["candidate"]["credits"][0]["installments"][0]
        self.assertEqual(installment["partialPaymentSource"], 7)
        self.assertEqual(installment["outstandingCandidate"], 50)
        self.assertNotIn("paid", installment)
        self.assertNotIn("dueDate", installment)

    def test_fractional_or_negative_inventory_is_rejected(self):
        for value in ("0.5", "-2", "3.00000000000001"):
            raw = fixture()
            raw["M_Producto"][0]["CantidadActual"] = value
            result = build_staging(raw, "test")
            self.assertEqual(result["candidate"]["products"], [])
            self.assertIn("unsupported_numeric_value_no_rounding", {d["code"] for d in result["differences"]})

    def test_duplicate_documents_and_codes_are_not_silently_merged(self):
        raw = fixture()
        raw["M_Cliente"].append({"IdCliente": 2, "Descripcion": "Other synthetic", "RUC": "test-c"})
        raw["M_Producto"].append({**raw["M_Producto"][0], "IdProducto": 8})
        result = build_staging(raw, "test")
        self.assertEqual(len(result["candidate"]["parties"]), 1)
        self.assertEqual(result["candidate"]["products"], [])
        self.assertEqual(result["candidate"]["credits"], [])

    def test_orphan_invoice_and_customer_are_rejected(self):
        for mutate in (lambda r: r["T_FacturaCliente"].clear(),
                       lambda r: r["T_FacturaCliente"][0].update(IdCliente=404)):
            raw = fixture()
            mutate(raw)
            result = build_staging(raw, "test")
            self.assertEqual(result["candidate"]["credits"], [])

    def test_duplicate_installment_dates_are_explicit_differences(self):
        raw = fixture()
        raw["T_FacturaClienteCuota"].append({**raw["T_FacturaClienteCuota"][0], "IdFacturaClienteCuota": 11, "NroCuota": 2})
        result = build_staging(raw, "test")
        self.assertIn("duplicate_due_dates_require_policy", {d["code"] for d in result["differences"]})


if __name__ == "__main__":
    unittest.main()
