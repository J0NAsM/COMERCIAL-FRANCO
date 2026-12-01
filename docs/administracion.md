# Administración y entrega por alternativa

Crear identidades separadas para administración, supervisión, caja y auditoría. La contraseña requiere14 caracteres; las sesiones vencen a las8 horas y se revocan al cerrar sesión, deshabilitar usuario o cambiar contraseña. Deshabilitar exige primero cerrar todas las cajas del usuario y preservar al menos un administrador activo. No compartir una identidad para cumplir la separación de funciones.

Roles y métodos permitidos están definidos por el servidor en business.cjs y treasury.cjs; la interfaz no determina la autorización. El cajero ve sus cajas/movimientos/ventas y el catálogo/cartera necesario para cobrar. Administración, supervisión y auditoría tienen lectura gerencial. Los perfiles individuales de cuentas/límites no tienen editor operativo: tesorería aplica límites fijos del puente y acceso global de las identidades autorizadas. Configuración individual y segregación por sucursal requieren acuerdo y extensión; no atribuir a los perfiles simulados seguridad operativa.

## Entrega A

Inicializar una BD A diferente de cualquier ensayoB. Instalar servicio común sin reemplazar PuntoV. Inventariar su copia SQL y acordar el dueño de ventas, stock, documentos, caja y crédito. Mapear identificadores estables a legacy.ingest (sourceId/externalId); conciliarlos por cantidad/importe y revisar rechazos. Probar reenvío idéntico y conflicto de contenido. Los cobros generan integrationOutbox en la misma transacción y requieren confirmación externa correlacionada; un estado pending no equivale a escritura en PuntoV. Hasta verificar el adaptador real y bloquear cobranza paralela en el legado no habilitar cartera integrada. Facturación externa requiere su propia homologación. Manuales y capacitación aplican a módulos comunes; APK no se agregó como condición comercial de A.

## Entrega B

Inicializar BD B, migrar staging validado sobre copia vacía, conciliar maestros/stock/cuotas con el responsable. Configurar precios y políticas realmente acordadas; no inventar impuestos/intereses. Crear usuarios y hacer apertura de cajas. Ensayar compra/recepción/pago efectivo y cheque, venta contado/crédito, cobro parcial, mora, arqueo y cierre con supervisor independiente. El pago por cheque se emite desde la compra: el sistema reserva saldo hasta anulación/reemplazo/cobro y evita pagar lo reservado otra vez en caja. Conciliar el banco y respaldar. Homologar facturación externa antes de emitir documentos fiscales. Instalar APK release firmada por responsable, configurar origen HTTPS y verificar permisos y conectividad en equipo del cliente.

## Aceptación y soporte

Registrar revisión Git, alternativa, hash APK, versiónNode, responsable técnico/datos y fecha de pruebas. Repetir pruebas con las reglas finales y muestras autorizadas. Validar respaldo/recuperación y acceso remoto. Conservar acta de diferencias y dependencias: no convertir un bloqueo fiscal/legado en éxito aparente. La documentación técnica y evidencia sintética están en docs/pruebas.md; la capacitación práctica está en docs/usuario.md. Garantía, pagos, certificados/terceros y cargo mensual se rigen por la propuesta vigente, sin alterarlos desde este manual.
