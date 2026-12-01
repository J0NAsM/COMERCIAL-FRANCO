# Informe de verificación

Ensayos del 30/11 al 01/12/2026 sobre la rama `profesionalizacion/entrega-a-b`, basada en `origin/main` d1a075d. Ninguna suite utilizó un servidor productivo. Las bases HTTP fueron temporales y los datos financieros de pruebas son sintéticos. La investigación SQL se hace sobre nuevas copias privadas del RAR, nunca sobre los originales.

## Resultados ejecutados

| Comando / ensayo | Resultado |
|---|---|
| `node tests/domain.cjs` | 14 tests passed, 0 failed; mismas aserciones del aporte original |
| `node tests/review.cjs` | 22 independent tests passed, 0 failed; mismas aserciones financieras |
| `npm run test:server` | API A/B, perfil por cuenta, límites, idempotencia, concurrencia, outbox, proveedor/cheque/caja, recuperación y revisión independiente; salida final registrada al cierre |
| `node --test tests/migration.cjs` | 2 passed, 0 failed; relaciones, controles, repetición y atomicidad |
| `node --test tests/reviewer.cjs` | 6 passed, 0 failed; regresiones independientes, incluyendo documentos de cuentas ocultas |
| `tests/browser.ps1 … -Suite baseline` | 86 passed, 0 failed, escritorio |
| Recarga y `tests/browser.ps1 … -Suite extra` | 42 passed, 0 failed, viewport390×844 |
| `tests/web-operational.js`, instancia temporalB | 45 passed, 0 failed; login, caja, terceros, compra, venta, stock, navegación y logout |
| `node tests/android-policy.cjs` | 24 passed, 0 failed |
| `node tests/android-artifact.cjs` | 17 passed, 0 failed; manifest, red y firma empaquetados |
| `node tests/android-device.cjs emulator-5556` | 5 passed, 0 failed; instalación, lanzamiento y actividad visible |
| `node tests/android-webview.cjs emulator-5556` | 41 passed, 0 failed; autenticación,10 módulos, reportes, permisos, caja y cierre independiente |
| `node tools/verify-container.cjs` | 5 passed, 0 failed; salud, autenticación, estado central, aislamiento privado y usuario sin privilegios |
| `npm run format:check` | Archivos verificados con Prettier fijado en lockfile |
| `npm audit --omit=dev` | found 0 vulnerabilities |

La revisión independiente reprodujo y verificó correcciones de visibilidad por rol, alcance de cuentas, límites, identificadores importados, kardex inicial, fecha Asunción en servidor UTC, respuesta de operación confirmada seguida de fallo de refresco, deshabilitación con caja abierta y reserva/liquidación de compras instrumentadas. La revisión no acredita ausencia universal de defectos ni sustituye aceptación del cliente.

## Reproducir

`npm ci --ignore-scripts`, `npm test` y `npm run format:check`. Para instalación opcional, `docker build -f tools/install/Dockerfile -t comercial-franco:validation .` seguido por `node tools/verify-container.cjs`; el script crea y retira su propio contenedor sin volúmenes o datos del cliente. La plantilla systemd no se instaló en el host del cliente.

Navegador: iniciar `node tools/test-server.cjs 3080 B`. Crear una pestaña Orca contra `http://127.0.0.1:3080/demo/` y conservar su PageID. Ejecutar desde PowerShell:

```powershell
./tests/browser.ps1 -Page PAGE_ID -ExpectedOrigin http://127.0.0.1:3080 -Suite baseline
# Recargar la misma página para comprobar persistencia, cambiar viewport a390×844.
./tests/browser.ps1 -Page PAGE_ID -ExpectedOrigin http://127.0.0.1:3080 -Suite extra
```

Operación web: iniciar otro puerto/base temporal, por ejemplo `node tools/test-server.cjs 3083 B`; crear pestaña en `/` y ejecutar el mismo runner con `-Suite operational -ExpectedOrigin http://127.0.0.1:3083`. Cada ejecución de esa suite requiere base vacía y origen sin datos demo. El runner rechaza orígenes fuera del rango de pruebas y rutas incorrectas. No usar un puerto que atienda usuarios reales.

Android: consultar [mobile/README.md](../mobile/README.md). Los scripts requieren identificador de emulador; no se ejecutan automáticamente sobre teléfonos. La suite WebView usa credenciales sintéticas en `FRANCO_TEST_USERNAME` y `FRANCO_TEST_PASSWORD` y conexión debug al servidor aislado. Firma y hash de la APK comprobados: `52eba897a25e3614005f47b155c3e80f1d8c369b76583dbbce9b7d47490bca91`. Resultado detallado: [webview-validation.json](../artifacts/android/webview-validation.json).

## Incidencias de los ensayos

Durante extracción, las pruebas detectaron métodos y validaciones financieros que estaban mezclados con UI: se trasladaron al dominio sin quitar aserciones. Se detectó mezcla de fechas UTC/local en pruebas y servidor; ahora el servidor usa America/Asuncion y se verifica el límite de mes. La primera prueba web compartió origen con la demo y detectó localStorage previo: se cambió a una instancia/origen independiente, sin relajar la comprobación.

En Android, ActivityManager agotó su espera aun cuando la actividad quedaba visible. El smoke verifica aceptación del intent y actividad realmente reanudada, con plazo acotado. La suite espera carga completa de la interfaz antes de enviar formularios y navega explícitamente al resumen al entrar. Todas las aserciones financieras y de permisos permanecen. Los primeros fallos y sus correcciones no se contabilizan como aprobaciones.

El detector visual de Impeccable se ejecutó en modo degradado por ausencia de parsers opcionales y devolvió[]; ese resultado no acredita contraste ni accesibilidad completa. Navegadores y WebView verificaron ausencia de desbordamiento en los módulos probados; falta evaluación con tecnología asistiva y equipos reales del cliente.

## Límites de la evidencia

La propuesta, sus precios y condiciones no se alteraron. Los PDF vigentes e históricos conservan hashes documentados en comercial.md. La investigación de la copia SQL puede acreditar integridad/esquema, pero la semántica y saldos requieren conciliación y aprobación del cliente. Ningún ensayo acredita emisión fiscal, integración en vivo con PuntoV, firma Android de distribución, respaldo externo del cliente o funcionamiento de su infraestructura. Ver matriz por flujo y dependencias en [alcance.md](alcance.md).
