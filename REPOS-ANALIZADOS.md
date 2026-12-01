# Dependencias y reutilización

2026-11-30: se conserva el stack JavaScript del compañero y se reutiliza su dominio financiero. Node24 aporta SQLite, scrypt, HTTP y validadores de plataforma; no se agregaron paquetes de ejecución ni frameworks por preferencia estética. Android utiliza herramientas y WebView de plataforma, sin bibliotecas de terceros.

Prettier 3.10.1 (MIT, registro npm consultado) es herramienta exclusiva de desarrollo: formatea los archivos extraídos y nuevos para resolver el problema concreto de líneas monolíticas ilegibles. La versión y su integridad quedan fijadas en package-lock.json. No se envía al servidor ni a la APK; `npm ci --omit=dev` mantiene ejecución sin paquetes externos. `npm audit` registra evaluación de dependencias, sin sustituir revisión del código de negocio. Fuente: https://github.com/prettier/prettier/blob/main/LICENSE.

SIFEN: no se incorporó una biblioteca XML/firma/proveedor sin decidir modalidad, certificado y contrato. No existe una integración operativa por instalar un paquete. Ver docs/integraciones.md para documentación oficial y criterios de aceptación.
