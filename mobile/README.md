# Administración Android

Cliente nativo Android de la interfaz operativa web. El dashboard, ventas, ingresos/egresos, cajas, cierres, inventario, créditos, cuotas, cobranzas, morosidad y reportes son los mismos módulos del servidor: los permisos y transacciones se verifican allí. No hay base de negocio ni motor financiero duplicado en el dispositivo. La APK pertenece al alcance comercial de **B**; no agrega una condición comercial a A.

## Artefacto y requisitos

- APK de validación instalable: [`../artifacts/android/comercial-franco-debug.apk`](../artifacts/android/comercial-franco-debug.apk).
- Android 8.0/API 26 o posterior; compilada con plataforma 35, objetivo API 35 y herramientas SDK 35.0.0.
- Red hacia el origen HTTPS del servidor, certificado válido y sesión de usuario. Para acceso remoto, publicar mediante HTTPS o usar VPN del cliente. No exponer SQLite ni el puerto interno de la API directamente a Internet.
- La compilación debug está identificada como **Comercial Franco (validacion)** y permite inspección WebView. Se entrega para pruebas; la entrega operativa requiere firma de release y validación en la red/equipos del cliente.

## Configuración y uso

1. Instalar la APK desde una ubicación confiable, habilitando la instalación para esa fuente cuando Android lo solicite.
2. Al abrir, ingresar el **origen** del servidor, por ejemplo `https://gestion.empresa.example` o `https://gestion.empresa.example:8443`. No incluir rutas, usuarios, contraseñas ni parámetros.
3. Iniciar sesión dentro del sistema con el usuario creado por el administrador. No existen usuarios ni contraseñas preconfigurados en la APK.
4. Navegar por los módulos que permita el usuario. Android utiliza las mismas restricciones de autorización que web. La variante A/B se elige en el servidor, no en el teléfono.
5. Cerrar sesión desde el botón de la aplicación web. El botón nativo **Servidor** cambia el origen y borra cookies/datos WebView al cambiarlo. **Reconectar** vuelve a cargar el servidor.

Sin conectividad no se admiten operaciones; no hay cola de ventas ni cobranzas fuera de línea. Si se pierde la respuesta de una operación, revisar el resultado en el servidor antes de repetirla con otra clave. Las páginas externas y los recursos de otro origen se bloquean. La WebView no habilita acceso a archivos locales ni puente JavaScript nativo. Los informes se pueden consultar en pantalla; no se implementa descarga nativa de archivos o impresión Android.

Para un emulador Android local, la build debug admite exclusivamente `http://10.0.2.2:3080`, `http://127.0.0.1:3080` o `http://localhost:3080`; el puerto debe coincidir con el servicio de prueba. `10.0.2.2` alcanza el host desde el emulador. Un teléfono físico debe usar HTTPS y la dirección resoluble de la red/VPN. No se ignoran errores de certificado ni se aceptan certificados de usuario arbitrarios.

## Compilación reproducible

Instalar JDK 21 y Android SDK con `platforms;android-35`, `build-tools;35.0.0` y `platform-tools`. Definir `JAVA_HOME` y `ANDROID_HOME` fuera del repositorio. El proyecto usa las herramientas oficiales `aapt2`, `javac`, `d8`, `zipalign` y `apksigner`; no necesita paquetes de terceros ni descargar Gradle. No hay lógica nativa que requiera AndroidX.

Desde la raíz del repositorio en PowerShell:

```powershell
node tests/android-policy.cjs
powershell -NoProfile -ExecutionPolicy Bypass -File tools/android/build.ps1
node tests/android-artifact.cjs
```

La salida incluye la ruta y SHA256; el hash también queda al lado de la APK. El script utiliza un directorio nuevo en `mobile/build/` para cada compilación. Esa carpeta y el almacén debug se excluyen de Git. La clave debug usa los valores estándar Android, solo para validación. Al regenerar la clave puede cambiar la firma y Android podría exigir desinstalar la APK previa: hacerlo solamente en un emulador o teléfono de prueba, porque elimina sus datos locales. Los datos del negocio permanecen en el servidor.

No se promete igualdad binaria de compilaciones: la marca temporal y la firma pueden cambiar. Son reproducibles los pasos, las versiones requeridas y las verificaciones.

Para una build operativa, el responsable de entrega debe suministrar un keystore privado fuera del repositorio y estas variables mediante el gestor de secretos de la sesión: `FRANCO_ANDROID_KEYSTORE`, `FRANCO_ANDROID_KEY_ALIAS`, `FRANCO_ANDROID_STORE_PASSWORD`, `FRANCO_ANDROID_KEY_PASSWORD`. No escribir valores en scripts ni documentación.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File tools/android/build.ps1 -Configuration Release
```

Release no habilita depuración WebView ni excepciones HTTP. Genera `artifacts/android/comercial-franco-release.apk`, verifica su firma y escribe SHA256. Custodiar la clave y su respaldo: las actualizaciones requieren la misma identidad de firma. La firma real, dominio/certificado y despliegue del cliente son dependencias externas; no se inventan.

## Verificación en dispositivo

Iniciar un AVD aislado. Confirmar su identificador con `adb devices -l`. El smoke siguiente está restringido a emuladores y no borra datos:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File tools/android/smoke.ps1 -Serial emulator-5554
```

Ese smoke verifica instalación, lanzamiento y actividad visible. Para validar conectividad, configurar `http://10.0.2.2:3080` contra una instancia con base de pruebas; iniciar sesión y ejecutar los flujos compartidos. Registrar separadamente el resultado de conexión/autenticación y los flujos financieros. La instalación por sí sola no acredita operación comercial, integraciones, acceso remoto ni funcionamiento en el teléfono del cliente.

La suite de WebView requiere una APK debug abierta y configurada contra **B en una instancia aislada**. Definir `FRANCO_TEST_USERNAME` y `FRANCO_TEST_PASSWORD` con las credenciales sintéticas del administrador de esa instancia, y ejecutar:

```powershell
node tests/android-webview.cjs emulator-5556
```

La suite navega todos los módulos, inicia/cierra sesiones, crea un cajero sintético, registra apertura, ingreso, egreso y arqueo desde los formularios, verifica el saldo central, comprueba una denegación de permiso y cierra la caja con un supervisor distinto. Crea datos de prueba en el servidor indicado; nunca ejecutarla contra datos operativos. El resultado sin contraseñas ni tokens queda en `artifacts/android/webview-validation.json`. Utiliza depuración WebView disponible únicamente en debug y retira al finalizar el puerto adb que abrió.

## Referencias oficiales consultadas

La política valida esquema, host y puerto antes de cargar contenido, siguiendo [WebViews: Unsafe URI Loading](https://developer.android.com/privacy-and-security/risks/unsafe-uri-loading). El tráfico HTTP se restringe por dominio con [Network Security Configuration](https://developer.android.com/privacy-and-security/security-config); el acceso local se deshabilita según [WebViews: Unsafe File Inclusion](https://developer.android.com/privacy-and-security/risks/webview-unsafe-file-inclusion). Consulta: 2026-11-30.
