# Comercial Franco

Base de gestión configurable para las dos alternativas de la [propuesta vigente](commercial/current/Propuesta_comercial_13000_con_APK.pdf). **A** amplía PuntoV mediante contratos de integración; **B** incorpora ventas, compras, inventario y cartera propios. Comparten caja, tesorería, usuarios y servicios centrales. La [versión anterior](commercial/archive/Propuesta_comercial_15340_con_APK.pdf) es antecedente y también contiene ambas alternativas; no equivale a una opción comercial distinta.

Incluye API transaccional SQLite, autenticación real, roles, reintentos idempotentes, web responsive, migración de staging y APK Android de validación. **No está habilitado para producción**: faltan integración real PuntoV, emisión fiscal homologada, conciliación de datos reales y aceptación en infraestructura del cliente. La [matriz de alcance](docs/alcance.md) distingue cada flujo; el [informe de pruebas](docs/pruebas.md) detalla evidencia y límites.

## Ejecutar

Node 24 LTS, verificado con 24.19.0. Sin dependencias npm de ejecución.

```powershell
Copy-Item .env.example .env
# Completar administrador/contraseña >=14 caracteres, ruta BD y alternativa A o B.
npm ci
npm start
```

Abrir http://127.0.0.1:3000. El primer arranque exige credenciales, no hay contraseña operativa predeterminada. Usar una base independiente por alternativa; cambiar el modo de una base existente se rechaza. `/demo/` conserva datos ficticios/localStorage y perfiles simulados; sus operaciones no modifican la base central.

```powershell
npm test
node --test tests/reviewer.cjs
node tests/android-policy.cjs
powershell -NoProfile -ExecutionPolicy Bypass -File tools/android/build.ps1
node tests/android-artifact.cjs
```

Android requiere JDK21/SDK35; la [guía Android](mobile/README.md) explica compilación, instalación, red y firma. [APK debug instalable](artifacts/android/comercial-franco-debug.apk), destinada a ensayos. Para navegador usar `node tools/test-server.cjs 3080 B` (base temporal); nunca ejecutar suites que modifican datos sobre una instancia real. [Instrucciones reproducibles](docs/pruebas.md).

## Organización

| Ruta | Responsabilidad |
|---|---|
| app/web | Interfaz operativa compartida PC/Android |
| app/demo | Demostración conservada, dominio/UI/CSS separados |
| server | HTTP, identidad, persistencia, negocio y puente financiero |
| tests | Dominio, API, navegador, migración, recuperación, revisión y Android |
| mobile | Cliente Android nativo y documentación |
| tools | Migración, backup, instalación, investigación legado y build |
| docs | Alcance, arquitectura, contratos, manuales y evidencia |
| commercial/current, archive, source | Propuesta vigente, antecedente y generador revisado |
| legacy/original | Inventario y originales locales privados excluidos de distribución |
| artifacts/android | APK de validación y hash |

Los PDF y fuente sin seguimiento se conservaron intactos en sus ubicaciones locales y se copiaron a la estructura comercial. Se inventarió el material antiguo. Configuración, base y ejecutable del cliente quedan fuera del árbol distribuible; no se sirven por HTTP. El historial Git anterior contiene material sensible ya versionado: esta reorganización no lo purga ni lo vuelve seguro para compartir como fuente de datos.

Leer [arquitectura/datos](docs/arquitectura.md), [instalación y recuperación](docs/instalacion.md), [integraciones](docs/integraciones.md), [migración](docs/migracion.md), [manual y capacitación](docs/usuario.md) y [vigencia comercial](docs/comercial.md). No modificar precios ni condiciones desde el código operativo.
