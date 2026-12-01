"""Fixed read-only queries for the inspected PuntoV schema; no SQL from source rows is executed."""

NUMERIC_FIELDS = [
    ("M_Producto", "CantidadActual"), ("M_Producto", "PrecioVenta"), ("M_Producto", "PrecioCompra"),
    ("T_FacturaClienteDetalle", "Cantidad"), ("T_FacturaClienteDetalle", "PrecioUnitario"),
    ("T_FacturaProveedorDetalle", "Cantidad"), ("T_FacturaProveedorDetalle", "PrecioUnitario"),
    ("T_FacturaClienteCuota", "MontoCuota"), ("T_FacturaClienteCuota", "SaldoCuota"),
    ("T_FacturaClienteCuota", "PagoParcial"), ("T_PagoCliente", "MontoEfectivo"),
    ("T_PagoCliente", "MontoCredito"), ("T_PagoCliente", "MontoAcreditar"), ("T_PagoCliente", "MontoAdebitar"),
    ("T_PagoClienteFactura", "Importe"), ("T_PagoClienteFactura", "InteresMoratorio"),
    ("T_PagoClienteFactura", "InteresPunitorio"), ("T_EgresoIngreso", "Monto")]

numeric_query = " UNION ALL ".join(
    f"""SELECT N'{table}' AS [tableName],N'{field}' AS [columnName],COUNT_BIG(*) AS [records],
    SUM(CONVERT(bigint,CASE WHEN [{field}] IS NULL THEN 1 ELSE 0 END)) AS [nullValues],
    SUM(CONVERT(bigint,CASE WHEN [{field}]<0 THEN 1 ELSE 0 END)) AS [negativeValues],
    SUM(CONVERT(bigint,CASE WHEN [{field}]<>FLOOR([{field}]) THEN 1 ELSE 0 END)) AS [fractionalValues],
    SUM(CONVERT(bigint,CASE WHEN ABS([{field}])>9007199254740991 THEN 1 ELSE 0 END)) AS [outsideSafeInteger],
    SUM(CONVERT(bigint,CASE WHEN [{field}] IS NOT NULL AND TRY_CONVERT(decimal(38,12),[{field}]) IS NULL THEN 1 ELSE 0 END)) AS [decimalConversionFailures],
    CONVERT(varchar(100),SUM(TRY_CONVERT(decimal(38,12),[{field}]))) AS [totalDecimal]
    FROM [dbo].[{table}]""" for table, field in NUMERIC_FIELDS)

IDENTITY_FIELDS = [("M_Cliente", "IdCliente"), ("M_Cliente", "RUC"),
                   ("M_Proveedor", "IdProveedor"), ("M_Proveedor", "RUC"),
                   ("M_Producto", "IdProducto"), ("M_Producto", "CodigoBarra"),
                   ("T_FacturaCliente", "IdFacturaCliente"),
                   ("T_FacturaClienteCuota", "IdFacturaClienteCuota"),
                   ("T_PagoCliente", "IdPagoCliente"), ("T_PagoClienteFactura", "IdPagoClienteFactura")]
identity_query = " UNION ALL ".join(
    f"""SELECT N'{table}' AS [tableName],N'{field}' AS [columnName],
    (SELECT COUNT_BIG(*) FROM [dbo].[{table}] WHERE NULLIF(LTRIM(RTRIM(CONVERT(nvarchar(4000),[{field}]))),N'') IS NULL) AS [missingValues],
    (SELECT COUNT_BIG(*) FROM (SELECT [{field}] FROM [dbo].[{table}]
      WHERE [{field}] IS NOT NULL GROUP BY [{field}] HAVING COUNT_BIG(*)>1) d) AS [duplicateGroups]"""
    for table, field in IDENTITY_FIELDS)

RELATIONS = [("T_FacturaCliente", "IdCliente", "M_Cliente", "IdCliente"),
             ("T_FacturaClienteCuota", "IdFacturaCliente", "T_FacturaCliente", "IdFacturaCliente"),
             ("T_FacturaClienteDetalle", "IdFacturaCliente", "T_FacturaCliente", "IdFacturaCliente"),
             ("T_FacturaClienteDetalle", "IdProducto", "M_Producto", "IdProducto"),
             ("T_FacturaProveedor", "IdProveedor", "M_Proveedor", "IdProveedor"),
             ("T_FacturaProveedorDetalle", "IdFacturaProveedor", "T_FacturaProveedor", "IdFacturaProveedor"),
             ("T_PagoCliente", "IdCliente", "M_Cliente", "IdCliente"),
             ("T_PagoClienteFactura", "IdPagoCliente", "T_PagoCliente", "IdPagoCliente"),
             ("T_PagoClienteFactura", "IdFacturaCliente", "T_FacturaCliente", "IdFacturaCliente"),
             ("T_PagoClienteFactura", "IdFacturaClienteCuota", "T_FacturaClienteCuota", "IdFacturaClienteCuota")]
relation_query = " UNION ALL ".join(
    f"""SELECT N'{child}.{child_id}->{parent}.{parent_id}' AS [relationName],
    COUNT_BIG(*) AS [orphanReferences]
    FROM [dbo].[{child}] c LEFT JOIN [dbo].[{parent}] p ON p.[{parent_id}]=c.[{child_id}]
    WHERE c.[{child_id}] IS NOT NULL AND p.[{parent_id}] IS NULL"""
    for child, child_id, parent, parent_id in RELATIONS)

PROFILE_QUERY = f"""
SET NOCOUNT ON;
SELECT JSON_QUERY(({numeric_query} FOR JSON PATH)) AS [numericChecks],
 JSON_QUERY(({identity_query} FOR JSON PATH)) AS [identityChecks],
 JSON_QUERY(({relation_query} FOR JSON PATH)) AS [relationChecks],
 JSON_QUERY((SELECT COUNT_BIG(*) AS [records],
    SUM(CONVERT(bigint,CASE WHEN SaldoCuota>MontoCuota THEN 1 ELSE 0 END)) AS [balanceExceedsAmount],
    SUM(CONVERT(bigint,CASE WHEN PagoParcial<>(MontoCuota-SaldoCuota) THEN 1 ELSE 0 END)) AS [partialDiffersFromDerivedPaid],
    (SELECT COUNT_BIG(*) FROM (SELECT IdFacturaCliente,NroCuota FROM dbo.T_FacturaClienteCuota
      GROUP BY IdFacturaCliente,NroCuota HAVING COUNT_BIG(*)>1) d) AS [duplicateInvoiceInstallmentGroups],
    (SELECT COUNT_BIG(*) FROM dbo.T_PagoClienteFactura p JOIN dbo.T_FacturaClienteCuota c
      ON c.IdFacturaClienteCuota=p.IdFacturaClienteCuota
      WHERE p.IdFacturaCliente<>c.IdFacturaCliente) AS [paymentInvoiceInstallmentMismatch]
    FROM dbo.T_FacturaClienteCuota FOR JSON PATH, WITHOUT_ARRAY_WRAPPER)) AS [installmentChecks],
 JSON_QUERY((SELECT Moneda AS [sourceCurrency],FactDecimal AS [invoiceDecimals],CantDecimal AS [quantityDecimals]
    FROM dbo.S_Parametro FOR JSON PATH)) AS [currencySettings],
 JSON_QUERY((SELECT N'T_FacturaCliente' AS [tableName],CONVERT(nvarchar(100),TipoEstado) AS [stateValue],COUNT_BIG(*) AS [records]
    FROM dbo.T_FacturaCliente GROUP BY TipoEstado
    UNION ALL SELECT N'T_FacturaClienteCuota',CONVERT(nvarchar(100),TipoEstado),COUNT_BIG(*)
    FROM dbo.T_FacturaClienteCuota GROUP BY TipoEstado
    UNION ALL SELECT N'T_PagoCliente',CONVERT(nvarchar(100),TipoEstado),COUNT_BIG(*)
    FROM dbo.T_PagoCliente GROUP BY TipoEstado FOR JSON PATH)) AS [sourceStates]
FOR JSON PATH, WITHOUT_ARRAY_WRAPPER;
"""

EXPORT_QUERY = """
SET NOCOUNT ON;
SELECT JSON_QUERY((SELECT IdCliente,Descripcion,RUC FROM dbo.M_Cliente FOR JSON PATH, INCLUDE_NULL_VALUES)) AS [M_Cliente],
 JSON_QUERY((SELECT IdProveedor,Descripcion,RUC FROM dbo.M_Proveedor FOR JSON PATH, INCLUDE_NULL_VALUES)) AS [M_Proveedor],
 JSON_QUERY((SELECT IdProducto,CodigoBarra,Descripcion,
    CONVERT(varchar(99),CantidadActual,3) AS CantidadActual,
    CONVERT(varchar(99),PrecioVenta,3) AS PrecioVenta,
    IdUnidadMedida,CantidadPorCaja,TipoEstado FROM dbo.M_Producto
    FOR JSON PATH, INCLUDE_NULL_VALUES)) AS [M_Producto],
 JSON_QUERY((SELECT IdFacturaCliente,IdCliente,NroFacturaCliente,TipoFactura,TipoEstado,
    CONVERT(varchar(33),Fecha,126) AS Fecha,CONVERT(varchar(33),FechaCanc,126) AS FechaCanc,
    CONVERT(varchar(33),FechaVenc,126) AS FechaVenc,CantidadCuota,IdArqueo
    FROM dbo.T_FacturaCliente FOR JSON PATH, INCLUDE_NULL_VALUES)) AS [T_FacturaCliente],
 JSON_QUERY((SELECT IdFacturaClienteCuota,IdFacturaCliente,NroCuota,CONVERT(varchar(33),Fecha,126) AS Fecha,
    CONVERT(varchar(99),MontoCuota,3) AS MontoCuota,CONVERT(varchar(99),SaldoCuota,3) AS SaldoCuota,
    CONVERT(varchar(99),PagoParcial,3) AS PagoParcial,TipoEstado
    FROM dbo.T_FacturaClienteCuota FOR JSON PATH, INCLUDE_NULL_VALUES)) AS [T_FacturaClienteCuota],
 JSON_QUERY((SELECT IdPagoClienteFactura,IdPagoCliente,IdFacturaCliente,IdFacturaClienteCuota,
    CONVERT(varchar(99),Importe,3) AS Importe,
    CONVERT(varchar(99),InteresMoratorio,3) AS InteresMoratorio,
    CONVERT(varchar(99),InteresPunitorio,3) AS InteresPunitorio
    FROM dbo.T_PagoClienteFactura FOR JSON PATH, INCLUDE_NULL_VALUES)) AS [T_PagoClienteFactura],
 JSON_QUERY((SELECT IdPagoCliente,IdCliente,NroRecibo,TipoEstado,CONVERT(varchar(33),Fecha,126) AS Fecha
    FROM dbo.T_PagoCliente FOR JSON PATH, INCLUDE_NULL_VALUES)) AS [T_PagoCliente]
FOR JSON PATH, WITHOUT_ARRAY_WRAPPER;
"""
