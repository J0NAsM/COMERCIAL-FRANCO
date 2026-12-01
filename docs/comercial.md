# Referencia comercial y alternativas de entrega

La referencia vigente es [Propuesta_comercial_13000_con_APK.pdf](../commercial/current/Propuesta_comercial_13000_con_APK.pdf), edición 1.1 del 30/11/2026 según su fuente [generar_propuesta.py](../commercial/source/generar_propuesta.py). La [propuesta de 15.340.000](../commercial/archive/Propuesta_comercial_15340_con_APK.pdf) es antecedente. Cada PDF contiene las alternativas A y B: los archivos no representan una alternativa cada uno.

Las copias comerciales conservan los bytes de los originales locales. No se regeneraron ni modificaron precios o condiciones. Los originales que estaban sin seguimiento permanecen en la raíz y en `propuesta/`; la copia mantenida está en `commercial/`.

| Archivo | SHA256 |
|---|---|
| Vigente 13000 | `5C6A33847014BD6C790F28734ED951FAD2A13B8B676E910DF06F9F49C1AD563B` |
| Histórico 15340 | `DF6152AB91651D8C470C1D26B505E6AA61134B0C02F2F76A8773A3A96D90756B` |

## Ediciones separadas por propuesta (1.2, 01/12/2026)

Para presentar cada alternativa por su cuenta existen dos documentos independientes, generados por [generar_propuestas_separadas.py](../commercial/source/generar_propuestas_separadas.py). Ninguno menciona al otro ni incluye comparación o ahorro.

| Documento | Contenido | Importe |
|---|---|---|
| [Propuesta A](../commercial/current/Propuesta_A_Ampliacion_sistema_actual.pdf) | 5 módulos, 37 ítems con precio, incluido/no incluido, pago, requisitos y condiciones | Total Gs. 26.750.000 |
| [Propuesta B](../commercial/current/Propuesta_B_Sistema_integral.pdf) | 10 módulos con 58 ítems con precio + APK (6 ítems sin cargo), bonificación, pago, requisitos y condiciones | Valor individual Gs. 19.320.000, bonificación Gs. 6.320.000, final Gs. 13.000.000 |

Los precios por módulo, los totales y las condiciones son los de la edición 1.1. El **desglose por ítem es nuevo**: reparte el precio de cada módulo y el generador aborta si la suma de los ítems difiere del precio vigente del módulo o del total. Para cambiar un importe por ítem, editar `MODULES_A`/`MODULES_B` en el generador y regenerar; cambiar un precio de módulo requiere una nueva edición comercial. El generador también verifica en el texto de cada PDF que estén los importes propios y que no aparezcan los de la otra propuesta.

## Responsabilidades de las alternativas

| Área | A: ampliación | B: integral | Fuente vigente |
|---|---|---|---|
| Caja, arqueos, cierres y cheques | Módulo nuevo integrado | Módulo propio | p1; arqueos expresos B y pedido del usuario para ambas |
| Ventas, compras y stock | Conserva responsabilidad del sistema anterior | Módulos propios | p1–2 |
| Gestión general | Integrada al sistema anterior | Nativa | p1–2 |
| Facturación y créditos | Integrados al anterior | Nativos | p1–2 |
| Datos | Arquitectura existente más datos de los módulos nuevos | Base unificada y migración | p2 |
| Migración | Según alcance acordado | Incluida | p2–3 |
| APK de administración | No incluida expresamente en A | Incluida sin cargo adicional de adquisición | p1–2 |

La selección técnica A debe impedir que operaciones propias de B reemplacen ventas/compras/stock de PuntoV. El contrato de integración identifica el dueño de cada dato; no se presume integración por compartir una pantalla. La selección B utiliza los módulos propios. La aplicación y Android acceden a los mismos servicios y permisos; el modo demostración se mantiene separado.

## Condiciones que se preservan

Importes de p1: A Gs. 26.750.000; B Gs. 13.000.000. La base individual de B es Gs. 19.320.000 y su bonificación conjunta Gs. 6.320.000. El antecedente fijaba B Gs. 15.340.000. Ninguno de estos importes se configura como tarifa operativa ni se recalcula desde el sistema.

La expedición electrónica tiene un cargo mensual adicional en ambas alternativas, separado de la implementación. Importe y modalidad por volumen permanecen pendientes; no se supone gratuidad, tarifa por documento ni mensualidad fija (p2).

Se conserva la licencia permanente sin límite de licencia por cajas, terminales o usuarios; la capacidad depende de la infraestructura. Se utiliza servidor propio del cliente sin adquisición, alquiler o provisión de servidor cobrados por esta propuesta, sujeto a compatibilidad técnica. Documentación integral, instalación/configuración, validación operativa y capacitación inicial están incluidas. Pago 50 % anticipo y 50 % contra entrega de cada etapa; garantía de 90 días por errores atribuibles al software. Mantenimiento posterior y funcionalidades nuevas se cotizan aparte. Certificados y terceros no incluidos; IVA y cronograma pendientes (p3).

La propuesta tiene carácter preliminar y está sujeta a revisión y aprobación mutua. Este repositorio no modifica ese carácter ni acredita una puesta en producción. [Alcance](alcance.md) contiene el estado técnico por flujo y [Integraciones](integraciones.md) los bloqueos externos.
