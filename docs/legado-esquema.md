# Esquema comprobado del sistema anterior

Investigación ejecutada el 2026-12-01 exclusivamente sobre copias de `legacy/original/BaseDeDatos.rar`. No se inició `PuntoV.exe`, no se leyó la configuración privada de conexión ni se consultó un servidor del cliente. No se seleccionaron filas de negocio ni contraseñas.

El archivo contiene `PUNTOV_Data.MDF` y `PUNTOV_Log.LDF`. La copia se adjuntó en una instancia descartable de SQL Server 2022 Developer, versión `16.0.4325.4`. Quedó `ONLINE`, con compatibilidad `100`, intercalación `Modern_Spanish_CI_AS`, sin cifrado de base y en modo `READ_ONLY` antes del relevamiento. `DBCC CHECKDB WITH NO_INFOMSGS, ALL_ERRORMSGS` finalizó con código 0 y sin mensajes de error.

Se comprobaron 60 tablas y 15 relaciones declaradas. Estos son conteos de objetos del esquema; los conteos de registros se conservaron únicamente en el informe privado. El hash SHA-256 del RAR antes y después fue `3aaeea0fb5c957c1b7a2e23e3918fd41ef6f02f7ca3b46cc75d16026170abdfb`. El contenedor de ensayo fue eliminado al terminar; no se modificaron contenedores anteriores.

## Mapeo de campos y responsabilidades

Las tablas y columnas siguientes fueron verificadas mediante catálogos de SQL Server. Las equivalencias funcionales indicadas como candidatas requieren comprobar la semántica del sistema anterior y conciliar los datos: un nombre de columna no demuestra cómo calcula sus saldos PuntoV.

| Flujo | Origen comprobado | Destino / contrato | Validación necesaria |
|---|---|---|---|
| Clientes | `M_Cliente`: PK `IdCliente`; `Descripcion`, `RUC`, `CodigoInterno` | Exportación canónica `parties`: `kind=customer`, `externalId`, `name`, `document` | Conservar ID original con namespace de origen; revisar documentos vacíos o repetidos y relaciones de facturas. No migrar codeudores, referencias o contactos sin un propósito aprobado. |
| Proveedores | `M_Proveedor`: PK `IdProveedor`; `Descripcion`, `RUC`, `CodigoInterno` | `parties`: `kind=supplier` | Diferenciar proveedores de compras de `M_ProveedorEgreso`; no fusionar documentos automáticamente. |
| Catálogo y existencia inicial | `M_Producto`: PK `IdProducto`; `CodigoBarra`, `Descripcion`, `CantidadActual`, `PrecioVenta`, `PrecioCompra`, `IdUnidadMedida`, `CantidadPorCaja`, `TipoEstado` | `products`: `externalId`, `sku`, `name`, `price`, `stock` y movimiento de apertura | Revisar códigos ausentes/repetidos; cantidad por caja y unidad; estados; moneda; cantidades fraccionarias. Preservar el código original en el mapeo, incluso si se necesita un SKU técnico único. |
| Venta documentada | `T_FacturaCliente`: PK `IdFacturaCliente`; `NroFacturaCliente`, `TipoFactura`, `Fecha`, `IdCliente`, `IdCondicionVenta`, `TipoEstado`, `FechaCanc`, `FechaVenc`, `CantidadCuota`, `IdArqueo`, `IdTimbrado` | Referencia estable de documento para migración B o evento integrado A | Confirmar estados de anulación/cancelación, contado/crédito y numeración con timbrado. El número visible no sustituye la PK. La importación canónica actual transporta maestros y cartera inicial, no todo este historial. |
| Detalle de venta | `T_FacturaClienteDetalle`: PK `IdFacturaClienteDetalle`; `IdFacturaCliente`, `IdProducto`, `Cantidad`, `PrecioUnitario`, `PrecioVenta`, `PrecioCompra`, `IdImpuesto` | Historial o cálculo de control del documento | Relación con cabecera debe validarse explícitamente; no se encontró una FK declarada para `IdFacturaCliente` en esta tabla. No confundir precios de referencia con precio efectivamente facturado. |
| Crédito y cuotas | `T_FacturaClienteCuota`: PK `IdFacturaClienteCuota`; `IdFacturaCliente`, `NroCuota`, `Fecha`, `MontoCuota`, `SaldoCuota`, `PagoParcial`, `TipoEstado` | `credits`: `externalId` de factura y `installments` con identificación original conservada en el mapeo | `Fecha` como vencimiento es una equivalencia candidata. Conciliar saldo almacenado con pagos, notas de crédito, anulaciones e intereses; no deducir que `PagoParcial` o `MontoCuota-SaldoCuota` sea por sí solo la cobranza histórica válida. |
| Cobranza y aplicación a cuota | `T_PagoCliente`: PK `IdPagoCliente`; `NroRecibo`, `IdCliente`, `Fecha`, `MontoEfectivo`, `MontoCredito`, `MontoAcreditar`, `MontoAdebitar`, `TipoEstado`; `T_PagoClienteFactura`: PK `IdPagoClienteFactura`, `IdPagoCliente`, `IdFacturaCliente`, `IdFacturaClienteCuota`, `Importe`, `InteresMoratorio`, `InteresPunitorio` | Para A, correspondencia entre recibo central y recibo original mediante outbox y confirmación externa | La API central usa cuota neutral y número de cuota; el adaptador debe mapearlos a `IdFacturaClienteCuota`. Confirmar qué parte del recibo afecta caja, capital e intereses. No escribir estas tablas directamente sin contrato del proveedor. |
| Cheques recibidos | `T_PagoClienteCheque`: PK `IdPagoClienteCheque`; `IdPagoCliente`, `IdBanco`, `NroCuenta`, `NroCheque`, `FechaVenc`, `Librador`, `MontoCheque`, `TipoEstado`; `M_Banco` | Custodia e instrumento enlazado con cobro original | Mapear estados y evitar contar simultáneamente el cheque y el efectivo del recibo como ingreso realizado. No publicar números de cuenta o nombres de libradores. |
| Compras y deuda de proveedor | `T_FacturaProveedor`: PK `IdFacturaProveedor`; `IdProveedor`, `NroFacturaProveedor`, `TipoFactura`, `Fecha`, `TipoEstado`, `FechaCanc`; `T_FacturaProveedorDetalle`: `IdFacturaProveedor`, `Cantidad`, `IdProducto`, `PrecioUnitario`, `IdImpuesto` | Historial y saldos de apertura del módulo B | La exportación canónica actual no importa historial completo de compras ni deuda de proveedores. Para ampliarla se deben conciliar cabeceras, detalle, pagos, cheques y notas de crédito. |
| Pago a proveedor | `T_PagoProveedor`, `T_PagoProveedorFactura`, `T_PagoProveedorCheque`, `T_PagoProveedorNotaCredito` | Contrato de pago A / antecedentes de deuda B | Usar `IdPagoProveedor`, `IdFacturaProveedor` y relaciones de instrumento; nunca generar un pago de caja y otro pago bancario para la misma aplicación. |
| Caja y arqueo | `T_Arqueo`: PK `IdArqueo`; `NroArqueo`, `FechaHoraApertura`, `FechaHoraCierre`, `IdUsuarioArqueo`, `MontoApertura`, `TipoEstado` | Correspondencia de sesión de caja A; saldos de apertura verificados B | Confirmar estados de apertura/cierre. Facturas, otros egresos y pagos a proveedor tienen `IdArqueo`; `T_PagoCliente` y `T_EgresoIngreso` no lo tienen. No asociarlos a una caja únicamente por usuario o coincidencia de fecha sin una regla validada. |
| Ingresos y egresos | `T_EgresoIngreso`: PK `IdEgresoIngreso`; `NroComprobante`, `Fecha`, `IdTipoEgresoIngreso`, `Monto`, `TipoEstado`; `T_OtroEgreso`: PK `IdOtroEgreso`, `IdArqueo`, `TotalE`, `Total5`, `Total10`, `TipoEstado` | Eventos `legacy.ingest` con origen/PK/tipo; conciliación de caja | Confirmar signo y clasificación. No sumar otra vez impuestos a un total que ya los incluye. |
| Seguridad anterior | `S_Usuario`: PK `IdUsuario`; `S_Permiso`, `S_Formulario` | Referencia de auditoría histórica; usuarios nuevos con autenticación central | No extraer ni importar `ClaveSeguridad`. No trasladar permisos por nombres similares; crear cuentas y asignaciones verificadas. |

## Relaciones y precisión que condicionan la migración

Existen FK declaradas que SQL Server marca como **no confiables** (`is_not_trusted=1`): factura de cliente a cliente/condición de venta, detalle de factura de cliente a impuesto/producto, detalle de factura de proveedor a producto y nota de crédito de cliente a cliente. Por tanto, ni la existencia de una FK ni el resultado de `CHECKDB` acreditan ausencia de registros huérfanos en los datos. La migración debe ejecutar controles propios de relaciones sobre la copia.

Los campos `PrecioVenta`, `PrecioCompra`, `CantidadActual`, `Cantidad` de varios detalles, `MontoCuota`, `SaldoCuota`, `PagoParcial`, importes de pagos e intereses usan `float`. El sistema central actual exige importes PYG enteros seguros y stock en unidades enteras. No se ha comprobado que los registros existentes cumplan esas restricciones. Se requiere un perfil privado de valores finitos, escala real, moneda, fracciones y diferencias de conversión; las discrepancias deben rechazarse o resolverse con una regla comercial autorizada, nunca mediante redondeo silencioso.

`M_Producto.IdImpuesto` también está almacenado como `float`, mientras otros vínculos de impuesto usan `int`. Debe comprobarse que sus valores representan identificadores enteros existentes. La base utiliza comparación de texto sin distinción de mayúsculas (`CI`); los identificadores y documentos no deben deduplicarse en otro motor con reglas diferentes sin un informe de colisiones.

Las fechas son `datetime`/`smalldatetime` sin zona horaria. Su interpretación histórica debe confirmarse; no convertirlas a UTC y recortar el día de forma automática. Los significados de `TipoEstado`, `TipoFactura`, `TipoCaja`, intereses y notas de crédito permanecen pendientes de validación con el sistema/proveedor. No se ejecutaron procedimientos del archivo ni código SQL definido por él.

## Reproducción y evidencia privada

Requisitos: Docker Linux operativo con recursos para SQL Server; Python 3.13; `tar` con soporte RAR; imagen oficial `mcr.microsoft.com/mssql/server:2022-latest` disponible. La edición Developer se usa exclusivamente para ensayo fuera de producción.

```powershell
docker pull mcr.microsoft.com/mssql/server:2022-latest
python -X utf8 tools/legacy/discover-archive.py
```

La herramienta crea una carpeta nueva dentro de `legacy/private/`, comprueba rutas del archivo, extrae copias nuevas, inicia un contenedor de nombre aleatorio con puerto aleatorio publicado únicamente en `127.0.0.1`, adjunta copias internas, desactiva `TRUSTWORTHY`, marca la base de ensayo como solo lectura, ejecuta `CHECKDB`, consulta catálogos y elimina exclusivamente su contenedor. Genera la contraseña aleatoria en memoria y no la imprime ni la guarda en archivos. Docker conserva temporalmente las variables del contenedor mientras existe: no compartir su inspección completa.

`schema-private.json` contiene esquema y conteos de registros. `discovery-private.json` contiene hashes y estado; los archivos `attach-private.txt`/`checkdb-private.txt` contienen diagnóstico. Todos permanecen fuera de Git por `legacy/private/`. No deben adjuntarse a una propuesta ni publicarse en una incidencia sin revisión.

Resultado de la ejecución verificada: `validated_metadata`, `tables=60`, `checkdb=passed`, `originalUnchanged=true`, `containerRemoved=true`, código de salida 0. Los dos primeros intentos detectaron errores de invocación/consulta de la herramienta; se corrigieron y la consulta se prevalidó en `master` antes del ensayo definitivo.

Esta evidencia demuestra legibilidad e integridad física de la copia del archivo suministrado. No demuestra vigencia de sus datos, conformidad de saldos, semántica de estados, existencia de una API del proveedor, ni una integración o migración terminada en la infraestructura del cliente.

## Documentación oficial consultada

- [Microsoft: iniciar SQL Server en Docker](https://learn.microsoft.com/en-us/sql/linux/quickstart-install-connect-docker?view=sql-server-ver16).
- [Microsoft: variables de entorno y edición Developer para ensayo](https://learn.microsoft.com/en-us/sql/linux/configure/environment-variables?view=sql-server-ver16).
- [Microsoft: adjuntar una base, requisitos y comprobación en entorno no productivo](https://learn.microsoft.com/en-us/sql/relational-databases/databases/attach-a-database?view=sql-server-ver16).
- [Microsoft: opciones de sqlcmd](https://learn.microsoft.com/en-us/sql/tools/sqlcmd/sqlcmd-utility?view=sql-server-ver16).
