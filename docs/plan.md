# Plan de ejecución y criterios de entrega

Base: `origin/main` d1a075d, verificada con fetch el 30/11/2026. Rama `profesionalizacion/entrega-a-b`. Los dos PDF y `propuesta/` locales estaban sin seguimiento: conservar sus originales. No hay instrucciones/contexto locales previos. Protocolo leído: `C:/Users/jemc2/.claude/CLAUDE.md`.

Arquitectura elegida: conservar JavaScript y reglas financieras existentes, extraer dominio y presentación de la demo; añadir servicio Node 24 con SQLite transaccional, usuarios reales y versión global. Interfaz web responsive y APK comparten API. A recibe eventos del legado; B posee ventas/compras/stock. No reemplazar PuntoV en A. SQLite debe estar en disco local del servidor, nunca en una carpeta de red. PostgreSQL sería una evolución si la carga medida lo exige; mantener solo HTML/localStorage no resuelve concurrencia ni permisos.

- [x] Preservar estado, verificar remoto y revisar aporte del compañero. Línea base: dominio 14/14, revisión 22/22.
- [x] Separar demo, aplicación, propuestas, legado y herramientas; repetir pruebas existentes y suites navegador aisladas.
- [x] Servicio central con autenticación, permisos, transacciones, revisión e idempotencia; probar reinicio, acceso prohibido y escrituras concurrentes.
- [x] Flujos comunes caja/arqueo/cierre, cheques y cobranza; B ventas/compras/stock; A contrato de eventos y salida/acuse. Verificados efectos y rechazos; integración externa bloqueada.
- [x] Migración de staging: relaciones, totales, diferencias, rechazo atómico y ensayo reproducible. Originales inmutables. Mapping SQL real bloqueado.
- [x] APK configurable compilada, firmada, instalada y conectada al servicio en emulador aislado.
- [x] Matriz, manuales, instalación, respaldos/recuperación y capacitación. Fuentes comerciales conservadas sin alterar precios/condiciones.
- [x] Revisión independiente de seguridad, datos y finanzas; hallazgos corregidos y verificación final en docs/pruebas.md.

Dependencias externas: esquema/acceso autorizado a copia SQL Server del legado, responsable de cada dato y aprobación del mapeo; proveedor fiscal o alta SIFEN, certificado, timbrado/CSC y pruebas oficiales; infraestructura servidor, DNS/TLS/VPN; clave de firma Android de distribución. Avanzar en herramientas, contratos y pruebas controladas sin presentar simulaciones como integraciones reales.

Cada etapa conserva ejecución local; ver `docs/pruebas.md` para evidencia final y `docs/alcance.md` para aceptación por flujo. El usuario autorizó explícitamente subir/descargar por Git en un mensaje posterior. No hay autorización de despliegue productivo ni merge en main.
