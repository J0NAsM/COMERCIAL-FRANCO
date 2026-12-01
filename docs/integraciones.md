# Integraciones, responsabilidades y bloqueos

## Evidencia del sistema anterior

Los originales están en `legacy/original/` y son material sensible. El inventario fue de lectura: `tar -tf legacy/original/BaseDeDatos.rar` lista `PUNTOV_Data.MDF` y `PUNTOV_Log.LDF`. El INI contiene claves de servidor/catálogo/usuario/contraseña y una referencia a SQLServer; ningún valor se publica aquí. Esto indica fuertemente SQL Server. La versión del motor, compatibilidad, autenticación y esquema no se verificaron. No se ejecutó `PuntoV.exe`, no se adjuntaron las bases y no se cambiaron los originales.

El repositorio no demuestra una API de PuntoV. No existe autorización inferida para escribir tablas desconocidas, conectar al servidor real o reutilizar sus credenciales. Los archivos parciales de descarga se conservan por trazabilidad y no se usan como configuración.

## Ruta A: conservar PuntoV

Antes del primer intercambio, el responsable de PuntoV y el administrador del cliente deben aportar una copia consistente o backup soportado, versión SQL Server, diccionario de campos/relaciones, métodos autorizados de exportación y reglas de actualización. Un DBA debe restaurar la copia en instancia aislada compatible; MDF/LDF sueltos no aseguran consistencia. Usar login de solo lectura sobre esa copia. Inventariar con catálogos SQL Server (`sys.tables`, `sys.columns`, claves/índices) y aprobar mapeo antes de exportar. Estas son capacidades del motor, no una API supuesta del ejecutable.

Primera opción: exportación controlada SQL/CSV/JSON desde una copia o snapshot acordado. Si el proveedor ofrece un mecanismo oficial, sustituir el transporte respetando el mismo contrato. No usar scraping de pantallas ni triggers/escrituras directas sin contrato. Las exportaciones deben identificar fecha de corte, zona horaria, moneda/unidad monetaria, origen, versión y checksum; no contener contraseñas. Una carga incompleta queda rechazada o en revisión, sin alterar saldos parciales.

| Dato | Dueño en A | Dueño en B | Regla |
|---|---|---|---|
| Venta/compra/producto/stock anterior | PuntoV | Módulos propios, tras migración | A no registra nuevamente una venta o un ajuste de stock |
| Caja y sus ingresos/egresos | Según caja/origen aprobado | Servicio central | Importar el efecto una vez; no cargar el mismo evento como manual e importado |
| Cheque y estados/custodia | Nuevo módulo | Servicio central | Correlacionar documento anterior cuando exista; débito se reconoce una vez |
| Cliente/proveedor | Maestro PuntoV con mapeo | Maestro migrado/propio | ID origen estable; documento normalizado no sustituye ID |
| Crédito/cuota/cobranza | Definir con responsable PuntoV antes de operar | Servicio central | Un único saldo y recibo dueño; prohibido abrir carteras paralelas sin conciliación |
| Documento fiscal | Proveedor fiscal/SIFEN | Proveedor fiscal/SIFEN | Estado aprobado solo desde evidencia auténtica |
| Usuario/permiso de nuevos módulos | Servicio central | Servicio central | No confiar en rol enviado por navegador/APK |

La definición pendiente del dueño de cartera/caja en A es un bloqueo real, porque determina qué lado escribe y cuál recibe el efecto. Hasta aprobarlo, el contrato interno puede probarse con datos sintéticos pero no se habilita sincronización contra cliente.

### Contrato interno implementado

`POST /api/login` recibe `{username,password}`. Las rutas protegidas aceptan `Authorization: Bearer <token>` o la cookie HttpOnly de sesión; web y Android usan la cookie del mismo origen. `GET /api/state` devuelve datos según rol; `GET /api/reports` requiere administración/supervisión/auditoría. `POST /api/commands` recibe `{type,payload}` con `Idempotency-Key` y `If-Match` (revisión numérica del estado). No enviar contraseñas en parámetros de URL. `POST /api/logout` revoca la sesión. Estos son endpoints del servicio nuevo, no de PuntoV.

Solo administración configura el alcance individual mediante `user.configureTreasury`: `{userId,accounts,limit,reason}`. `accounts` es `['*']` o una lista de IDs existentes, incluida la lista vacía para denegar acceso bancario; no admite mezclar comodín y selección. `limit` contiene enteros no negativos para PYG/USD/EUR/BRL en sus unidades mínimas. Los límites de emisión/aprobación y las cuentas se verifican en el servicio para cada actor, sin confiar en el rol o límite enviado por el navegador. El cambio conserva antes/después/motivo en auditoría. Las lecturas restringidas excluyen instrumentos y documentos de cuentas ajenas; órdenes/facturas aún sin asociación visible tampoco se exponen. Catálogo, caja y cartera tienen además las reglas de rol y responsabilidad descritas en la matriz.

En modo A, `legacy.ingest` admite `sourceId`, `externalId`, `kind` y `data`. `kind` es `cash` o `credit`; otros hechos no están implementados. Para `cash`, `data` incluye `cashId`, `direction` (`in`/`out`), `amount` entero PYG, `reason` y `date` ISO; la caja debe pertenecer al actor autenticado y estar abierta. Para `credit`, incluye `customerId`, `amount`, `dueDates` (fechas crecientes ISO) y `reference`. Los terceros deben existir previamente. La correlación `sourceId + externalId` conserva el resultado interno y rechaza contenido cambiado incluso si se usa otra clave HTTP.

Ejemplo ficticio del cuerpo, sin datos del cliente:

```json
{
  "type": "legacy.ingest",
  "payload": {
    "sourceId": "punto-v-ensayo",
    "externalId": "credito-42",
    "kind": "credit",
    "data": {
      "customerId": "ID_INTERNO_PREVIAMENTE_CREADO",
      "amount": 100000,
      "dueDates": ["2027-01-15", "2027-02-15"],
      "reference": "ENSAYO-42"
    }
  }
}
```

La cobranza de un crédito importado en A crea, en la misma transacción de cuota/caja/recibo, un evento en `integrationOutbox`. `GET /api/integration/outbox` permite a administración/supervisión/auditoría leerlos; caja no puede leer esta salida. El evento contiene `id`, `sourceId`, `externalCreditId`, `installmentNumber`, `dueDate`, `collectionId`, `movementId`, `cashId`, importe PYG, fecha y estado `pending`. La identidad de salida está ligada al recibo; un reintento del cobro no genera otro evento.

Después de aplicar el efecto en PuntoV mediante el transporte autorizado, administración envía `legacy.acknowledge` con `{eventId,externalReceiptId}`. El acuse conserva el comprobante externo y actor/fecha, no agrega otro ingreso de caja. Repetir el mismo acuse devuelve su resultado; otro comprobante para el evento, o reutilizar el mismo comprobante externo para otro evento del mismo origen, genera conflicto. `node --test tests/server-integration.cjs` valida este contrato interno con datos sintéticos, incluida persistencia, permisos y reintento.

El mecanismo no escribe automáticamente en PuntoV ni importa ventas/stock del legado para reportes. El exportador/consumidor específico requiere el esquema real y debe evitar reimportar como nuevos movimientos los cobros originados aquí (correlacionar `collectionId`/evento y comprobante externo). Un HTTP 200 o un acuse manual del contrato no acredita por sí solo la escritura externa. En A los comandos de venta, producto y compra propios están prohibidos para conservar la responsabilidad del anterior. No habilitar doble cartera hasta ensayar ida, aplicación externa, acuse y conciliación contra una copia autorizada.

## Ruta B: deuda de proveedor y cheque con saldo único

El comando administrativo `purchase.issueCheck` recibe `purchaseId`, `bookId`, `beneficiaryId`, `amount` entero PYG, `issueDate`, `dueDate` y `concept`. Verifica que el documento del beneficiario corresponda al proveedor y que la cuenta sea PYG. Genera o reutiliza una orden de pago vinculada a la compra y emite mediante el mismo servicio de cheques. Crear orden, cheque, reserva y auditoría forma una sola transacción del servidor.

`server/payables.cjs` concilia después de cada comando: `paid = cashPaid + cheques pagados/conciliados`; `reserved` corresponde a instrumentos vigentes aún no cobrados. El saldo disponible para caja u otro cheque es `total - paid - reserved`. Un cheque rechazado o con no pago solicitado conserva la reserva hasta su disposición final. La anulación libera reserva; un reemplazo excluye el original y conserva una sola obligación en el nuevo cheque. La confirmación bancaria exigida para un instrumento circulado debe corresponder a evidencia real; ingresar un booleano no contacta al banco.

Ejemplo validado: compra de 1.000, cheque de 600 pendiente y pago de caja de 400. Otro pago de 500 se rechaza; al cobrarse el cheque, la deuda queda en cero y no admite otro pago. El ensayo independiente también anula un pendiente, verifica reserva cero, emite otro, solicita no pago y reemplaza con confirmación antes de completar el débito. Comandos: `node --test tests/payables.cjs tests/reviewer.cjs`. Estos casos prueban coherencia interna con datos sintéticos; no acreditan integración bancaria.

## Contrato de intercambio y recuperación

Para cada lote conservar origen, identificador de lote, fecha corte, versión de mapeo y checksum. Para cada hecho conservar entidad/ID de origen, tipo de operación y documento relacionado. El identificador externo es inmutable. La misma identidad con los mismos datos retorna su resultado anterior; con contenido diferente debe producir conflicto y revisión. Una reversión es un hecho nuevo que referencia el original, con motivo y autorización; no borrar la evidencia anterior.

El consumidor valida relaciones, fechas, moneda y precisión antes de abrir la transacción de negocio. Inserta correlación, efecto y auditoría en la misma transacción. Los importes son enteros en unidad mínima; PYG no admite fracciones y las otras monedas respetan su precisión. No convertir por tasa implícita ni mezclar saldos por moneda.

El transporte interno del servidor se documenta en su API y pruebas; no equivale a un endpoint de PuntoV. Las escrituras web/Android deben usar clave de idempotencia y revisión del estado. Ante desconexión después de enviar, consultar primero el resultado persistido y reutilizar la identidad del pedido; nunca crear una identidad nueva para repetir un cobro. Un conflicto de revisión requiere refrescar y revisar, no reenviar ciegamente. Errores de referencia/mapeo quedan sin efecto y con informe; los de conectividad se reintentan con la misma identidad.

La conciliación compara conteos de documentos, ingresos/egresos, saldo inicial/final de caja, stock por producto/depósito y cartera por crédito/cuota, separada por moneda. Debe mostrar faltantes, sobrantes y diferencias de importe; el responsable del cliente firma cada diferencia aceptada. Congelar una ventana de corte para la puesta en marcha. Recuperación: detener importador, preservar lote/logs, restaurar destino de ensayo, corregir mapeo, repetir con los mismos IDs y volver a conciliar. Nunca restaurar o modificar los originales del cliente como parte de un ensayo.

## Facturación electrónica Paraguay

Consultado el 30/11/2026: el [portal técnico DNIT](https://www.dnit.gov.py/web/e-kuatia/documentacion-tecnica) publica Manual Técnico 150, XML/XSD, guía de pruebas y notas técnicas hasta NT027. Hay que revisar las notas aplicables junto al manual y volver a verificar su vigencia antes de implementar u homologar. No se configura un endpoint de emisión inventado.

El [Manual Técnico 150](https://www.dnit.gov.py/documents/20123/420592/Manual%2BT%C3%A9cnico%2BVersi%C3%B3n%2B150.pdf/e706f7c7-6d93-21d4-b45b-5d22d07b2d22?t=1687362295907) describe XML, firma, servicios síncronos/asíncronos, recepción/consulta de lotes y documentos, CDC, numeración, eventos y KuDE. Su portada es de 2019: esa fecha no reemplaza las actualizaciones publicadas. La [NT027](https://www.dnit.gov.py/documents/20123/420595/NT_E_KUATIA_027_MT_V150.pdf/e5376c97-64cf-3fe0-e962-b6f22c8c207a?t=1773076266295) es una de esas actualizaciones, no una nueva versión comercial de la propuesta.

La [guía oficial de pruebas](https://ekuatia.set.gov.py/documents/20123/424160/Guia%2Bde%2BPruebas%2Bpara%2Be-kuatia.pdf/715a15bf-d866-afe3-49e2-c10e05242c95?t=1770659877488.pdf) distingue test/producción y exige ensayos de autenticación mutua, documentos válidos/erróneos, eventos, consultas y KuDE. El certificado debe identificar al contribuyente y permitir autenticación de cliente. Un documento de pruebas carece de valor fiscal. Conservar evidencia de todos los resultados, sin presentar respuestas simuladas como aprobación.

Bloqueos concretos: confirmar si se integrará un proveedor autorizado o directamente SIFEN; alta y datos tributarios del contribuyente, certificado cualificado, timbrado/establecimiento/punto de expedición, CSC cuando aplique, contrato técnico y accesos de test. Validar XML/XSD y firma; registrar petición, identidad documental, protocolo y resultado real. Ante tiempo de espera después del envío, consultar por identidad/CDC antes de retransmitir. No marcar emitido/aprobado por obtener HTTP 200 ni por generar un PDF interno. Rechazo fiscal debe quedar separado de venta/cobro y tratarse con el procedimiento tributario aprobado.

La implementación fiscal y su cargo mensual son conceptos comerciales distintos. El importe/modalidad mensual no está definido; tampoco se incluyen aquí certificados o terceros. Ver [Comercial](comercial.md).

## Responsables y resolución de bloqueos

| Bloqueo | Impacto | Lo resuelve | Evidencia exigida |
|---|---|---|---|
| Versión/esquema/acceso a copia SQL Server | A no puede integrar realmente; B no puede migrar datos reales | Cliente + responsable PuntoV/DBA | Copia autorizada, inventario y export aprobado |
| Dueño de caja/cartera y reglas negocio | Riesgo de doble saldo/recibo en A | Responsable operativo y técnico cliente | Contrato de dueños/IDs y conciliación firmada |
| Proveedor fiscal/alta/certificados | Ambas no pueden emitir DTE | Cliente + asesor tributario/proveedor | Acceso test, certificado y homologación real |
| Red/servidor/DNS/TLS/VPN | No acreditada operación entre cajas o Android reales | Administrador cliente | Instalación, prueba de conectividad y backup/restore |
| Firma Android de distribución | APK de ensayo no acredita distribución definitiva | Responsable de entrega/cliente | Clave protegida, firma y política de actualización |
| Políticas de crédito/impuestos/mora/stock | No asumir cargos o fiscalidad por defecto | Responsable negocio/contabilidad | Parámetros aprobados y casos de aceptación |

No almacenar certificados, claves, tokens, exportaciones o copias de cliente en Git. Los ejemplos deben usar datos ficticios. La elección comercial pendiente no bloquea los módulos compartidos ni sus pruebas, pero estas dependencias impiden declarar habilitada una entrega productiva.
