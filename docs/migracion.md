# Migración sobre copias

El RAR del legado contiene MDF/LDF de SQL Server. No se adjuntaron ni ejecutaron en la instancia del cliente. La versión del motor, esquema, reglas y licencias siguen pendientes. `tools/legacy/discover.sql` consulta metadatos de una **copia autorizada** restaurada en instancia aislada. Obtener un backup SQL consistente y trabajar con usuario de lectura, sin reutilizar credenciales guardadas en aBase.ini. No ejecutar scripts de actualización sobre esos originales.

Contrato neutral de staging para B: JSON schema1 con sourceId, parties, products, credits y controls. El adaptador desde tablas reales está bloqueado hasta conocer su esquema. El JSON es formato interno documentado, no una afirmación del formato de PuntoV. Ejemplo sintético mínimo:

```json
{"schema":1,"sourceId":"COPIA-ENSAYO","parties":[{"externalId":"C1","kind":"customer","name":"Cliente de prueba","document":"TEST-C1"}],"products":[{"externalId":"P1","sku":"PRUEBA","name":"Producto prueba","price":100,"stock":2}],"credits":[{"externalId":"CR1","customerExternalId":"C1","reference":"CR1","installments":[{"dueDate":"2026-12-30","amount":100,"paid":20}]}],"controls":{"parties":1,"products":1,"credits":1,"stockUnits":2,"creditOutstanding":80}}
```

Mapeo: IDs originales→externalId, tercero tipo cliente/proveedor→kind, documento→document, código→sku, precio PYG entero→price, unidades→stock, cliente del crédito→customerExternalId, calendario→installments (dueDate,amount,paid). El programa genera IDs internos deterministas y números de cuota; campos desconocidos no pueden sobrescribirlos. Los pagos históricos reducen cartera sin generar otra entrada de caja. Stock inicial genera movimiento de apertura. No importar saldos históricos como ventas o cobranzas nuevas. Cuentas/bancos/cheques/obligaciones históricas y fiscal requieren su propio mapeo aprobado; este importador no los cubre.

Los controls deben calcularse independientemente desde la copia fuente y ser firmados por su responsable, no copiar los totales de este validador como si fueran conciliación externa. Se verifican duplicados, relaciones cliente/crédito, fechas, cuotas, precisión, stock no negativo, conteos y saldo de cartera. Diferencias invalidan el lote completo. Las referencias y documentos comerciales requieren revisión funcional además de igualdad numérica.

1. Custodiar backup y hashes de originales. Levantar copia SQL aislada; inventariar tablas y campos. Registrar mapping real y responsable por dato.
2. Exportar a staging privado y calcular controls en origen. Ejecutar `node tools/migration.cjs validate export.json`; guardar el informe. Estado valid:true solo acredita este contrato, no correspondencia con tablas desconocidas.
3. Inicializar una BD B de ensayo con administrador y detener su servicio. Crear respaldo con `tools/backup.cjs`; ejecutar `node tools/migration.cjs apply export.json copia-ensayo.sqlite`. Solo admite una base comercial vacía. El lote se confirma atómicamente y el hash del origen impide reimportar con otro contenido. Repetición idéntica no duplica datos.
4. Iniciar el ensayo; comparar controles, stock/kardex, cuotas y saldos; verificar muestras y reportes contra origen. Registrar diferencias y rechazados; no corregir originales para ocultarlas.
5. Cliente valida mapping y acta de saldos. Planificar corte, congelar origen, último backup/export y repetir validación con datos finales. Si no coincide, mantener PuntoV y recuperar ensayo desde copia; no habilitar dos sistemas cobrando la misma cartera.
6. Recuperación: detener destino, conservar informe y BD fallida privada, arrancar una nueva ruta desde respaldo validado. El origen permanece inalterado. Practicar el procedimiento antes del corte real.

Para A no migrar la titularidad de ventas/stock de PuntoV: usar contrato legacy.ingest y conciliación de eventos de [integraciones.md](integraciones.md). La devolución de cobranzas al legado requiere adaptador real y un único dueño del saldo; está bloqueada por acceso/esquema. No activar operación integrada hasta probar ese circuito en copia.
