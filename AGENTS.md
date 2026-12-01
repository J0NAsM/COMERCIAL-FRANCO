# Desarrollo de Comercial Franco

- Leer README.md, .context/contexto.md y docs/alcance.md antes de cambiar responsabilidades comerciales. Las dos alternativas no son las dos versiones del PDF.
- Mantener reglas financieras en servidor; la demo app/demo no acredita identidad ni persistencia operativa. No agregar lógica de autorización exclusiva de UI/Android.
- Ejecutar npm test y npm run format:check. Para Android y navegador, seguir docs/pruebas.md y utilizar solo instancias temporales. No apuntar suites de mutación a producción.
- Migraciones y ensayos SQL usan copias nuevas bajo legacy/private, nunca los originales. No incluir datos del cliente, INI, credenciales, certificados o keystores en Git.
- Para operaciones con efectos preservar transacción, revisión, identificador de reintento y conciliación. No redondear datos monetarios o cantidades del legado sin acuerdo y reporte de diferencias.
- Una solicitud fiscal bloqueada no es una factura emitida. No inventar respuestas o accesos externos.
- Antes de cerrar, registrar estado, archivos/líneas, comandos/resultados, cobertura y bloqueos. Ver protocolo compartido del usuario.
