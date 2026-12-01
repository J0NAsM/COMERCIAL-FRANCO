"""Genera las propuestas A y B como documentos independientes (edición 1.2, 01/12/2026).

Ejecutar desde cualquier directorio: python commercial/source/generar_propuestas_separadas.py
Requiere ReportLab y pypdf; usa Arial de Windows y el logo Lynex de activos/.

Cada documento describe una sola propuesta, sin referencias a la otra. Los precios por
módulo, la inversión final y las condiciones son los de la edición 1.1
(Propuesta_comercial_13000_con_APK.pdf). El desglose por ítem reparte el precio de cada
módulo y las aserciones impiden que la suma se aparte del valor vigente.
"""

from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path
import os

from pypdf import PdfReader
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT, TA_RIGHT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas
from reportlab.platypus import (BaseDocTemplate, CondPageBreak, Frame, KeepTogether, PageTemplate,
                                Paragraph, Spacer, Table, TableStyle)


HERE = Path(__file__).resolve().parent
CURRENT = HERE.parent / "current"
LOGO = HERE / "activos" / "lynex-geometrico-plata.png"
FONT_DIR = Path(os.environ.get("WINDIR", "C:/Windows")) / "Fonts"
pdfmetrics.registerFont(TTFont("Arial", str(FONT_DIR / "arial.ttf")))
pdfmetrics.registerFont(TTFont("Arial-Bold", str(FONT_DIR / "arialbd.ttf")))
pdfmetrics.registerFontFamily("Arial", normal="Arial", bold="Arial-Bold")

# Paleta del manual Lynex vigente (misma que generar_propuesta.py).
BLUE = colors.HexColor("#020813")
MID = colors.HexColor("#06162B")
LIGHT_BLUE = colors.HexColor("#0B294D")
WHITE = colors.white
SILVER = colors.HexColor("#E7EBEF")
SILVER_MID = colors.HexColor("#D7DCE2")
PAGE_W, PAGE_H = A4
MARGIN = 42
WIDTH = PAGE_W - 2 * MARGIN
HEADER_H = 78
EDITION = "Edición 1.2 · 01/12/2026"
PERIOD = "Comercial Franco · Diciembre 2026"

# Precios vigentes de la edición 1.1: no modificar sin una nueva edición comercial.
VIGENTE_A = {"A1": 3_240_000, "A2": 4_850_000, "A3": 5_870_000, "A4": 7_280_000, "A5": 5_510_000}
VIGENTE_B = {"B1": 2_240_000, "B2": 2_150_000, "B3": 1_830_000, "B4": 1_940_000, "B5": 2_260_000,
             "B6": 3_510_000, "B7": 2_840_000, "B8": 1_570_000, "B9": 980_000, "B10": 0}
TOTAL_A = 26_750_000
BASE_B = 19_320_000
TOTAL_B = 13_000_000


def money(value):
    return "Gs. " + f"{value:,}".replace(",", ".")


def pct(part, whole):
    value = (Decimal(part) * 100 / Decimal(whole)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    return str(value).replace(".", ",") + " %"


# ---------------------------------------------------------------------------
# Contenido de la propuesta A
# ---------------------------------------------------------------------------

MODULES_A = [
    {
        "code": "A1",
        "title": "Cierre de caja y cheques",
        "objective": "Control diario de la caja por responsable y administración completa de los cheques "
                     "emitidos y recibidos, con separación de funciones y registro de cada operación.",
        "items": [
            ("Apertura de caja por responsable con fondo inicial; ingresos y egresos con motivo.", 620_000),
            ("Arqueo de caja con total contado y registro de diferencias.", 480_000),
            ("Cierre de caja confirmado por un supervisor distinto del cajero.", 420_000),
            ("Bancos, cuentas, beneficiarios y chequeras con numeración controlada.", 460_000),
            ("Emisión de cheques individual y por lote; aprobación simple y doble aprobación.", 540_000),
            ("Ciclo del cheque emitido: firma, entrega, cobro con débito único, rechazo, anulación y "
             "reemplazo.", 420_000),
            ("Cheques recibidos de clientes: custodia, endoso, depósito, cobro y rechazo.", 300_000),
        ],
        "acceptance": "Una caja se abre, opera, arquea y cierra con un supervisor distinto del cajero; un cheque "
                      "se emite, lo aprueba otra persona y su cobro genera un único débito; un cheque recibido "
                      "se sigue hasta su cobro o rechazo.",
    },
    {
        "code": "A2",
        "title": "Integración de movimientos de caja con el sistema actual",
        "objective": "Incorporar a la caja los ingresos y egresos que se originan en el sistema de gestión "
                     "actual, una sola vez y con trazabilidad de su origen.",
        "items": [
            ("Relevamiento técnico del sistema actual sobre una copia autorizada: versión de SQL Server, "
             "tablas, campos y relaciones.", 780_000),
            ("Definición y aprobación del contrato de intercambio y del responsable de cada dato.", 520_000),
            ("Exportación controlada de movimientos desde el sistema actual, con fecha de corte, origen y "
             "suma de control.", 1_150_000),
            ("Importación con identificador único por movimiento: sin duplicados ni registros parciales.",
             980_000),
            ("Conciliación de movimientos importados: cantidades, importes, faltantes y sobrantes.", 760_000),
            ("Gestión de rechazos, reprocesos y recuperación ante fallas de comunicación.", 400_000),
            ("Ensayo integral sobre la copia y puesta en marcha controlada.", 260_000),
        ],
        "acceptance": "Sobre una copia autorizada del sistema actual, cada movimiento se registra una sola vez, un "
                      "reenvío idéntico no lo duplica, un contenido distinto con el mismo identificador se "
                      "rechaza y la conciliación de cantidades e importes cierra sin diferencias sin explicar.",
    },
    {
        "code": "A3",
        "title": "Gestión general del negocio integrada al sistema actual",
        "objective": "Visión gerencial y administrativa que reúne la información de los módulos nuevos con la "
                     "del sistema actual, más tesorería bancaria, seguridad y auditoría.",
        "items": [
            ("Tablero gerencial con información consolidada de caja, tesorería y cartera.", 1_050_000),
            ("Reportes de ventas, compras y stock obtenidos del sistema actual, sin duplicar sus registros.",
             1_380_000),
            ("Tesorería: movimientos bancarios, transferencias entre cuentas e importación de extractos.",
             820_000),
            ("Conciliación bancaria, regularizaciones y cierre mensual del período.", 760_000),
            ("Usuarios individuales, roles, permisos y separación de funciones.", 720_000),
            ("Auditoría de operaciones: quién, qué y cuándo.", 480_000),
            ("Respaldo y recuperación de la base de los módulos nuevos.", 380_000),
            ("Parametrización de cajas, cuentas, bancos y políticas operativas.", 280_000),
        ],
        "acceptance": "Los reportes consolidados coinciden con el sistema actual en un período de muestra; la "
                      "conciliación bancaria y el cierre mensual se ejecutan; cada persona opera con su usuario y "
                      "permisos, y la auditoría es consultable por los roles autorizados.",
    },
    {
        "code": "A4",
        "title": "Implementación e integración de facturación electrónica",
        "objective": "Emisión de documentos electrónicos ante SIFEN (DNIT) a partir de las ventas registradas "
                     "en el sistema actual, en forma directa o mediante un proveedor habilitado.",
        "items": [
            ("Relevamiento de requisitos y definición de la modalidad: conexión directa a SIFEN o proveedor "
             "habilitado.", 560_000),
            ("Generación del documento electrónico (XML según el Manual Técnico SIFEN vigente) desde las "
             "ventas del sistema actual.", 1_820_000),
            ("Firma digital con el certificado del contribuyente.", 780_000),
            ("Envío, recepción y consulta de estado (aprobado o rechazado).", 1_240_000),
            ("Eventos del documento: cancelación, inutilización y demás eventos aplicables.", 860_000),
            ("KuDE: representación gráfica impresa y digital del documento.", 620_000),
            ("Vinculación del estado fiscal con cada venta del sistema actual.", 900_000),
            ("Pruebas en el ambiente oficial de testing y acompañamiento de la habilitación.", 500_000),
        ],
        "acceptance": "Documentos de prueba aprobados en el ambiente oficial de testing, eventos de cancelación "
                      "ensayados y KuDE generado; luego, habilitación en producción con los datos del "
                      "contribuyente.",
    },
    {
        "code": "A5",
        "title": "Gestión de créditos integrada al sistema actual",
        "objective": "Administración de créditos y cuotas coordinada con el sistema actual, con un único saldo "
                     "por crédito y la cobranza registrada en la caja.",
        "items": [
            ("Importación de créditos y cuotas desde el sistema actual con identificador único.", 1_020_000),
            ("Calendario de cuotas y saldo pendiente por cuota.", 680_000),
            ("Cobranza en caja con recibo, total o parcial, sin cobro duplicado ni sobrepago.", 920_000),
            ("Devolución de cada cobranza al sistema actual con confirmación de su comprobante.", 1_180_000),
            ("Control de morosidad por vencimiento y saldo.", 620_000),
            ("Reportes de cartera, cobranzas y morosidad.", 560_000),
            ("Conciliación de cartera entre ambos registros: un único saldo por crédito.", 530_000),
        ],
        "acceptance": "Un crédito se importa con su calendario; los cobros parciales y totales no se duplican; "
                      "cada cobro se informa al sistema actual y se confirma con su comprobante; la cartera "
                      "queda conciliada.",
    },
]

PROPOSAL_A = {
    "file": "Propuesta_A_Ampliacion_sistema_actual.pdf",
    "letter": "A",
    "kicker": "PROPUESTA A · AMPLIACIÓN",
    "footer": "Propuesta A · preliminar",
    "title": "Ampliación del sistema actual",
    "subtitle": "Nuevos módulos integrados al sistema de gestión en uso. Licencia permanente, sin límite "
                "de cajas, terminales o usuarios.",
    "intro": "Esta propuesta conserva el sistema de gestión que Comercial Franco utiliza actualmente, que "
             "continúa a cargo de las ventas, las compras y el stock, e incorpora cinco módulos nuevos: "
             "cierre de caja y cheques, integración de movimientos de caja, gestión general del negocio, "
             "facturación electrónica y gestión de créditos. Los módulos nuevos funcionan sobre un servicio "
             "central instalado en el servidor propio del cliente y se vinculan con el sistema actual mediante "
             "integraciones controladas, de modo que ninguna operación se registre dos veces.",
    "modules": MODULES_A,
    "vigente": VIGENTE_A,
    "total": TOTAL_A,
    "base": None,
    "facts": [
        ("Inversión total", money(TOTAL_A)),
        ("Alcance", "5 módulos · {items} ítems"),
        ("Licencia", "Permanente, módulos nuevos"),
        ("Cajas, terminales, usuarios", "Sin límite de licencia"),
        ("Servidor", "Propio del cliente, sin cargo"),
        ("Garantía", "90 días"),
    ],
    "included": [
        ("Licencia permanente de los módulos nuevos, sin límite de cajas, terminales o usuarios ni cargos "
         "por su habilitación.", "Incluido"),
        ("Instalación en el servidor propio del cliente: servicio central, base de datos, configuración de "
         "red y conectividad entre terminales y servidor.", "Sin cargo"),
        ("Documentación funcional, técnica y operativa: manuales de usuario y administración, arquitectura, "
         "base de datos, instalación, configuración, integraciones, seguridad, respaldo y recuperación.",
         "Incluido"),
        ("Documentación de infraestructura: red, servidor, servicios, puertos, conectividad, dependencias y "
         "parámetros para mantenimiento, reinstalación y recuperación.", "Incluido"),
        ("Puesta en funcionamiento y validación operativa con usuarios del cliente.", "Incluido"),
        ("Capacitación inicial para usuarios operativos, administrativos y responsables técnicos.",
         "Incluido"),
        ("Garantía de 90 días por errores de funcionamiento atribuibles al software.", "Incluido"),
    ],
    "excluded": [
        ("Expedición mensual de facturas electrónicas.",
         "Cargo mensual adicional; importe y modalidad (tarifa por documento o monto mensual fijo) a "
         "definir según el volumen de documentos emitidos."),
        ("Certificado digital, inscripción como facturador electrónico, timbrado y trámites ante la DNIT.",
         "A cargo del cliente."),
        ("Servicios de terceros: proveedor fiscal, conectividad, dominio y certificados de seguridad.",
         "No incluidos."),
        ("Licencia, soporte y modificaciones del sistema actual por parte de su proveedor.",
         "No incluidos; continúan a cargo de su titular."),
        ("Adquisición, alquiler o provisión de servidores, terminales y equipos.",
         "No incluidos; se utiliza el servidor propio del cliente."),
        ("Aplicación móvil Android de administración.",
         "No incluida en esta propuesta; de requerirse, se cotiza por separado."),
        ("Mantenimiento posterior a la garantía, nuevas funcionalidades y cambios de alcance.",
         "Cotización por separado."),
        ("Impuesto al Valor Agregado (IVA).", "Tratamiento pendiente de definición."),
    ],
    "requirements": [
        "Acceso autorizado a una copia consistente de la base de datos del sistema actual (SQL Server) y a "
        "su documentación, o colaboración de su proveedor.",
        "Designación del responsable de cada dato (caja, créditos, ventas y stock) y aprobación del mapeo "
        "de integración antes de operar.",
        "Definición del registro que administra la cartera de créditos antes de habilitar la cobranza "
        "integrada, para mantener un único saldo por crédito.",
        "Para facturación electrónica: inscripción ante la DNIT, timbrado, certificado digital vigente, "
        "código de seguridad (CSC) y, si corresponde, contrato con un proveedor fiscal.",
        "Servidor propio técnicamente compatible, red entre terminales y servidor, y un destino protegido "
        "para los respaldos.",
        "Políticas operativas: tratamiento de diferencias de caja, umbrales de doble aprobación de cheques "
        "y condiciones de crédito.",
        "Personal disponible para la validación operativa y la capacitación.",
    ],
    "terms": [
        ("Licencia permanente", "Licencia permanente de los módulos nuevos, sin limitaciones en la cantidad "
         "de cajas, terminales o usuarios, ni cargos adicionales por su habilitación. La capacidad operativa "
         "dependerá de la infraestructura disponible. El sistema actual mantiene su propio licenciamiento."),
        ("Datos del sistema actual", "El sistema actual conserva su base de datos y la responsabilidad sobre "
         "ventas, compras y stock. Los módulos nuevos reciben esa información mediante las integraciones "
         "descritas. La carga inicial de datos que requieran los módulos nuevos se realiza según el alcance "
         "y los accesos acordados."),
        ("Infraestructura y configuración técnica", "Se utilizará el servidor propio del cliente. No se "
         "cobrará adquisición, alquiler ni provisión de servidores. Incluye instalación, configuración de red, "
         "conectividad entre terminales y servidor, base de datos y demás componentes necesarios, sujetos a "
         "compatibilidad técnica."),
        ("Implementación y capacitación", "Instalación, puesta en funcionamiento, validación operativa y "
         "capacitación inicial para usuarios operativos, administrativos y responsables técnicos."),
        ("Forma de pago y garantía", "50 % de anticipo y 50 % contra entrega de cada etapa. Garantía de 90 "
         "días por errores de funcionamiento atribuibles al software."),
        ("Mantenimiento y costos externos", "Mantenimiento posterior a la garantía y nuevas funcionalidades se "
         "cotizarán por separado. Certificados digitales y servicios de terceros no incluidos. Tratamiento del "
         "IVA y cronograma pendientes de definición."),
        ("Desglose de precios", "Los importes por ítem muestran la composición del precio de cada módulo; la "
         "contratación se realiza por módulo y la inversión total corresponde a los cinco módulos."),
        ("Alcance y carácter de la propuesta", "Presupuesto preliminar sujeto a revisión y aprobación mutua. "
         "Precios, funcionalidades, integraciones, plazos y condiciones podrán modificarse ante nuevas "
         "definiciones, requerimientos o cambios de alcance del cliente."),
    ],
}


# ---------------------------------------------------------------------------
# Contenido de la propuesta B
# ---------------------------------------------------------------------------

MODULES_B = [
    {
        "code": "B1",
        "title": "Gestión de caja, arqueos, cierres y cheques",
        "objective": "Control diario de la caja por responsable, arqueos con diferencias trazables, cierre "
                     "supervisado y administración completa de bancos y cheques.",
        "items": [
            ("Apertura de caja por responsable con fondo inicial; ingresos y egresos con motivo.", 380_000),
            ("Arqueo de caja con total contado y registro de diferencias.", 300_000),
            ("Cierre de caja confirmado por un supervisor distinto del cajero.", 260_000),
            ("Bancos, cuentas, beneficiarios y chequeras con numeración controlada.", 300_000),
            ("Emisión de cheques individual y por lote; aprobación simple y doble aprobación.", 380_000),
            ("Ciclo del cheque emitido: firma, entrega, cobro con débito único, rechazo, anulación y "
             "reemplazo.", 260_000),
            ("Cheques recibidos de clientes: custodia, endoso, depósito, cobro y rechazo.", 180_000),
            ("Importación de extractos, conciliación bancaria y cierre mensual.", 180_000),
        ],
        "acceptance": "Una caja se abre, opera, arquea y cierra con un supervisor distinto del cajero; un cheque "
                      "se emite, lo aprueba otra persona y su cobro genera un único débito; el extracto se "
                      "concilia y el período se cierra.",
    },
    {
        "code": "B2",
        "title": "Gestión de ventas y puntos de venta",
        "objective": "Ventas al contado y a crédito desde uno o varios puntos de venta, con precio definido por "
                     "el sistema, descuento de stock y cobro en caja en una misma operación.",
        "items": [
            ("Registro de clientes con documento y datos de contacto.", 260_000),
            ("Punto de venta: carga de productos y cantidades, precio fijado por el sistema y control de "
             "stock disponible.", 720_000),
            ("Venta al contado con ingreso automático en la caja del vendedor.", 380_000),
            ("Venta a crédito con generación automática del calendario de cuotas.", 340_000),
            ("Operación simultánea de varios puntos de venta y cajas, sin duplicar ventas ni cobros.",
             250_000),
            ("Consulta e historial de ventas.", 200_000),
        ],
        "acceptance": "Una venta al contado y una a crédito registran juntas sus efectos en caja, stock y cartera; "
                      "un reintento no duplica la venta y no se vende un producto sin stock.",
    },
    {
        "code": "B3",
        "title": "Gestión de compras y proveedores",
        "objective": "Registro de compras y de la deuda con cada proveedor, con pagos desde caja o con cheque y "
                     "sin riesgo de pagar dos veces.",
        "items": [
            ("Registro de proveedores con documento y datos de contacto.", 240_000),
            ("Recepción de compras con referencia única del proveedor y detalle por producto.", 560_000),
            ("Cuenta corriente de proveedores: deuda, pagos y saldo pendiente.", 420_000),
            ("Pago de compras desde caja.", 230_000),
            ("Pago con cheque vinculado a la compra, con reserva del saldo hasta su cobro, anulación o "
             "reemplazo.", 380_000),
        ],
        "acceptance": "Una compra recibida ingresa al stock y registra la deuda; se paga en parte en caja y en "
                      "parte con cheque, y un pago que excede el saldo pendiente se rechaza.",
    },
    {
        "code": "B4",
        "title": "Gestión de inventario y stock",
        "objective": "Catálogo de productos y existencias con el historial completo (kardex) de cada "
                     "movimiento.",
        "items": [
            ("Catálogo de productos: código, descripción y precio en guaraníes.", 380_000),
            ("Kardex por producto: compras, ventas, ajustes y saldo inicial.", 560_000),
            ("Control de stock sin existencias negativas, aun con ventas simultáneas.", 380_000),
            ("Ajustes de inventario autorizados y registrados en auditoría.", 300_000),
            ("Reportes de existencias y movimientos.", 320_000),
        ],
        "acceptance": "El kardex coincide con el stock de cada producto después de compras, ventas, ajustes y "
                      "saldos iniciales migrados.",
    },
    {
        "code": "B5",
        "title": "Gestión administrativa y reportes gerenciales",
        "objective": "Información gerencial consolidada del negocio y parametrización administrativa.",
        "items": [
            ("Tablero gerencial: ventas, caja, deudas con proveedores, cartera y stock.", 560_000),
            ("Reportes de ventas y caja por período.", 440_000),
            ("Reportes de compras y deudas con proveedores.", 320_000),
            ("Reportes de cartera, cobranzas y morosidad.", 360_000),
            ("Tesorería consolidada: saldos por cuenta y moneda.", 240_000),
            ("Parametrización de cajas, cuentas, bancos y políticas operativas.", 340_000),
        ],
        "acceptance": "El tablero y los reportes coinciden con las operaciones registradas en el período de "
                      "prueba y solo los perfiles gerenciales acceden a ellos.",
    },
    {
        "code": "B6",
        "title": "Facturación electrónica",
        "objective": "Emisión de documentos electrónicos ante SIFEN (DNIT) desde las ventas del sistema, en "
                     "forma directa o mediante un proveedor habilitado.",
        "items": [
            ("Relevamiento de requisitos y definición de la modalidad: conexión directa a SIFEN o proveedor "
             "habilitado.", 280_000),
            ("Generación del documento electrónico (XML según el Manual Técnico SIFEN vigente) desde cada "
             "venta.", 860_000),
            ("Firma digital con el certificado del contribuyente.", 420_000),
            ("Envío, recepción y consulta de estado (aprobado o rechazado).", 620_000),
            ("Eventos del documento: cancelación, inutilización y demás eventos aplicables.", 440_000),
            ("KuDE: representación gráfica impresa y digital del documento.", 360_000),
            ("Pruebas en el ambiente oficial de testing y acompañamiento de la habilitación.", 530_000),
        ],
        "acceptance": "Documentos de prueba aprobados en el ambiente oficial de testing, eventos de cancelación "
                      "ensayados y KuDE generado; luego, habilitación en producción con los datos del "
                      "contribuyente.",
    },
    {
        "code": "B7",
        "title": "Gestión de créditos, cuotas y cobranzas",
        "objective": "Administración de la cartera de clientes: créditos, cuotas, cobranzas y morosidad, con "
                     "saldo exacto por cuota.",
        "items": [
            ("Otorgamiento de crédito y calendario de cuotas exacto en guaraníes.", 620_000),
            ("Cobranza en caja con recibo, total o parcial, sin sobrepago ni cobro duplicado.", 680_000),
            ("Cuenta corriente de clientes: saldo por crédito y por cuota.", 460_000),
            ("Control de morosidad por vencimiento y saldo pendiente.", 480_000),
            ("Consulta de cartera y vencimientos por cliente.", 340_000),
            ("Parametrización de las políticas de crédito acordadas: plazos y cuotas.", 260_000),
        ],
        "acceptance": "Un crédito genera su calendario sin diferencias de redondeo; los cobros parciales y "
                      "totales emiten recibo y actualizan caja una sola vez; saldo y morosidad son correctos "
                      "a la fecha.",
    },
    {
        "code": "B8",
        "title": "Migración de datos del sistema actual",
        "objective": "Traspaso controlado de la información del sistema actual al sistema nuevo, validado y "
                     "conciliado antes de la puesta en marcha.",
        "items": [
            ("Relevamiento de la base del sistema actual sobre una copia autorizada.", 300_000),
            ("Mapeo de datos y aprobación por el responsable del cliente.", 240_000),
            ("Migración de clientes y proveedores.", 220_000),
            ("Migración de productos, precios y stock inicial.", 260_000),
            ("Migración de créditos y cuotas pendientes.", 260_000),
            ("Conciliación de totales y acta de saldos firmada por el cliente.", 190_000),
            ("Ensayo de migración y corte final planificado.", 100_000),
        ],
        "acceptance": "Los conteos y saldos de clientes, proveedores, productos, stock y cartera coinciden con los "
                      "controles calculados en el origen y el responsable del cliente firma el acta de saldos. "
                      "Una diferencia invalida el lote completo y se corrige antes del corte.",
    },
    {
        "code": "B9",
        "title": "Seguridad, usuarios, permisos y auditoría",
        "objective": "Acceso individual, permisos por rol, separación de funciones y registro de auditoría.",
        "items": [
            ("Usuarios individuales con contraseña segura y sesiones con vencimiento.", 260_000),
            ("Roles y permisos: administración, supervisión, caja y auditoría.", 280_000),
            ("Separación de funciones: quien emite no aprueba.", 160_000),
            ("Auditoría de operaciones: quién, qué y cuándo.", 180_000),
            ("Respaldo y recuperación de la base de datos.", 100_000),
        ],
        "acceptance": "Cada persona ingresa con su usuario; un cajero no ve cajas ajenas; quien emite un cheque "
                      "no puede aprobarlo; las operaciones quedan en auditoría consultable solo por roles "
                      "autorizados.",
    },
    {
        "code": "B10",
        "title": "Instalación en servidor propio del cliente",
        "objective": "Puesta en funcionamiento del sistema en la infraestructura del cliente, sin cargo de "
                     "provisión de servidores.",
        "items": [
            ("Instalación del servicio central y de la base de datos en el servidor del cliente.", 0),
            ("Configuración de red y conectividad entre terminales y servidor.", 0),
            ("Configuración de respaldos y prueba de restauración.", 0),
        ],
        "acceptance": "El sistema es accesible desde las terminales del cliente y una copia de respaldo se "
                      "restaura con éxito en la prueba.",
    },
]

APK_B = {
    "code": "APK",
    "title": "Aplicación Android de administración general",
    "objective": "Acceso móvil para la administración del negocio, conectado al mismo servidor y con los "
                 "mismos permisos de cada usuario. Requiere conexión con el servidor; el alcance y la "
                 "conectividad se definen técnicamente con el cliente.",
    "items": [
        ("Dashboard ejecutivo.", 0),
        ("Ventas, ingresos y egresos.", 0),
        ("Supervisión de cajas y cierres.", 0),
        ("Inventario.", 0),
        ("Créditos, cuotas, cobranzas y morosidad.", 0),
        ("Reportes.", 0),
    ],
    "acceptance": "La APK se instala en los equipos del cliente, el usuario ingresa con sus credenciales y "
                  "consulta y opera según los permisos de su rol.",
    "label": "Sin cargo adicional",
}

PROPOSAL_B = {
    "file": "Propuesta_B_Sistema_integral.pdf",
    "letter": "B",
    "kicker": "PROPUESTA B · SISTEMA INTEGRAL",
    "footer": "Propuesta B · preliminar",
    "title": "Sistema integral de gestión empresarial",
    "subtitle": "Sistema completo y propio con base de datos unificada. Migración de datos y APK Android "
                "de administración incluidas.",
    "intro": "Esta propuesta reemplaza el sistema de gestión actual de Comercial Franco por un sistema integral "
             "propio que reúne en una sola base de datos caja, cheques, ventas, compras, inventario, facturación "
             "electrónica, créditos y administración. Incluye la migración de los datos existentes, seguridad por "
             "usuario con auditoría, instalación en el servidor propio del cliente y una aplicación Android de "
             "administración general sin cargo adicional de adquisición.",
    "modules": MODULES_B,
    "vigente": VIGENTE_B,
    "total": TOTAL_B,
    "base": BASE_B,
    "facts": [
        ("Inversión final", money(TOTAL_B)),
        ("Alcance", "10 módulos · {items} ítems"),
        ("Licencia", "Permanente, sistema completo"),
        ("Cajas, terminales, usuarios", "Sin límite de licencia"),
        ("Migración y APK Android", "Incluidas"),
        ("Garantía", "90 días"),
    ],
    "included": [
        ("Licencia permanente del sistema completo, sin límite de cajas, terminales o usuarios ni cargos por "
         "su habilitación.", "Incluido"),
        ("Aplicación Android de administración general (detalle en el ítem APK).", "Sin cargo adicional"),
        ("Documentación funcional, técnica y operativa: manuales de usuario y administración, arquitectura, "
         "base de datos, instalación, configuración, integraciones, seguridad, respaldo y recuperación.",
         "Incluido"),
        ("Documentación de infraestructura: red, servidor, servicios, puertos, conectividad, dependencias y "
         "parámetros para mantenimiento, reinstalación y recuperación.", "Incluido"),
        ("Puesta en funcionamiento y validación operativa con usuarios del cliente.", "Incluido"),
        ("Capacitación inicial para usuarios operativos, administrativos y responsables técnicos.",
         "Incluido"),
        ("Garantía de 90 días por errores de funcionamiento atribuibles al software.", "Incluido"),
    ],
    "excluded": [
        ("Expedición mensual de facturas electrónicas.",
         "Cargo mensual adicional; importe y modalidad (tarifa por documento o monto mensual fijo) a "
         "definir según el volumen de documentos emitidos."),
        ("Certificado digital, inscripción como facturador electrónico, timbrado y trámites ante la DNIT.",
         "A cargo del cliente."),
        ("Servicios de terceros: proveedor fiscal, conectividad, dominio y certificados de seguridad.",
         "No incluidos."),
        ("Adquisición, alquiler o provisión de servidores, terminales, equipos y dispositivos Android.",
         "No incluidos; se utiliza el servidor propio del cliente."),
        ("Mantenimiento posterior a la garantía, nuevas funcionalidades y cambios de alcance.",
         "Cotización por separado."),
        ("Impuesto al Valor Agregado (IVA).", "Tratamiento pendiente de definición."),
    ],
    "requirements": [
        "Acceso autorizado a una copia consistente de la base de datos del sistema actual para la migración, "
        "y un responsable que valide el mapeo y firme el acta de saldos.",
        "Ventana de corte acordada para la puesta en marcha, con el sistema actual congelado durante la "
        "migración final.",
        "Políticas comerciales: precios, impuestos aplicables, condiciones de crédito, recargos por mora (solo "
        "si se definen), diferencias de caja y umbrales de doble aprobación de cheques.",
        "Para facturación electrónica: inscripción ante la DNIT, timbrado, certificado digital vigente, "
        "código de seguridad (CSC) y, si corresponde, contrato con un proveedor fiscal.",
        "Servidor propio técnicamente compatible, red entre terminales y servidor, destino protegido para los "
        "respaldos y acceso seguro (HTTPS) para la APK cuando se use fuera del local.",
        "Dispositivos Android para los usuarios de la aplicación.",
        "Personal disponible para la validación operativa y la capacitación.",
    ],
    "terms": [
        ("Licencia permanente", "Licencia permanente del sistema completo, sin limitaciones en la cantidad de "
         "cajas, terminales o usuarios, ni cargos adicionales por su habilitación. La capacidad operativa "
         "dependerá de la infraestructura disponible."),
        ("Migración de datos", "Incluida: transferencia, validación y consistencia de la información "
         "existente, conforme al alcance y accesos acordados."),
        ("Infraestructura y configuración técnica", "Se utilizará el servidor propio del cliente. No se "
         "cobrará adquisición, alquiler ni provisión de servidores. Incluye instalación, configuración de red, "
         "conectividad entre terminales y servidor, base de datos y demás componentes necesarios, sujetos a "
         "compatibilidad técnica."),
        ("Implementación y capacitación", "Instalación, puesta en funcionamiento, validación operativa y "
         "capacitación inicial para usuarios operativos, administrativos y responsables técnicos."),
        ("Forma de pago y garantía", "50 % de anticipo y 50 % contra entrega de cada etapa. Garantía de 90 "
         "días por errores de funcionamiento atribuibles al software."),
        ("Mantenimiento y costos externos", "Mantenimiento posterior a la garantía y nuevas funcionalidades se "
         "cotizarán por separado. Certificados digitales y servicios de terceros no incluidos. Tratamiento del "
         "IVA y cronograma pendientes de definición."),
        ("Bonificación y desglose de precios", "Los importes por ítem y por módulo se expresan a valor "
         "individual. La bonificación corresponde a la contratación conjunta de todos los módulos y la "
         "inversión final la incluye."),
        ("Alcance y carácter de la propuesta", "Presupuesto preliminar sujeto a revisión y aprobación mutua. "
         "Precios, funcionalidades, integraciones, plazos y condiciones podrán modificarse ante nuevas "
         "definiciones, requerimientos o cambios de alcance del cliente."),
    ],
    "apk": APK_B,
}


# ---------------------------------------------------------------------------
# Validación de importes
# ---------------------------------------------------------------------------

def module_price(module):
    return sum(amount for _, amount in module["items"])


def check_prices(proposal):
    prices = {m["code"]: module_price(m) for m in proposal["modules"]}
    assert prices == proposal["vigente"], (proposal["letter"], prices)
    subtotal = sum(prices.values())
    if proposal["base"] is None:
        assert subtotal == proposal["total"], subtotal
    else:
        assert subtotal == proposal["base"], subtotal
        assert proposal["apk"] and module_price(proposal["apk"]) == 0
    return subtotal


# ---------------------------------------------------------------------------
# Maquetación
# ---------------------------------------------------------------------------

def style(name, size=9.3, leading=13, color=LIGHT_BLUE, bold=False, align=TA_LEFT, space_after=0):
    return ParagraphStyle(name, fontName="Arial-Bold" if bold else "Arial", fontSize=size, leading=leading,
                          textColor=color, alignment=align, spaceAfter=space_after)


S = {
    "h1": style("h1", 22, 26, BLUE, True),
    "sub": style("sub", 9.5, 13),
    "h2": style("h2", 13.5, 17, BLUE, True),
    "h2note": style("h2note", 8.8, 12),
    "body": style("body", 9.3, 13.2),
    "small": style("small", 8.5, 11.6),
    "cell": style("cell", 8.6, 11.2, BLUE),
    "cell_num": style("cell_num", 8.2, 11.2, LIGHT_BLUE),
    "cell_price": style("cell_price", 8.6, 11.2, BLUE, True, TA_RIGHT),
    "head": style("head", 8.2, 10.5, WHITE, True),
    "head_r": style("head_r", 8.2, 10.5, WHITE, True, TA_RIGHT),
    "mod": style("mod", 10.5, 13, WHITE, True),
    "mod_r": style("mod_r", 10.5, 13, WHITE, True, TA_RIGHT),
    "total": style("total", 9, 12, WHITE, True),
    "total_r": style("total_r", 14, 17, WHITE, True, TA_RIGHT),
    "total_small_r": style("total_small_r", 9, 12, WHITE, True, TA_RIGHT),
    "fact_label": style("fact_label", 7.4, 9.5, LIGHT_BLUE, True),
    "fact_value": style("fact_value", 11.5, 14, BLUE, True),
    "fact_label_inv": style("fact_label_inv", 7.4, 9.5, SILVER, True),
    "fact_value_inv": style("fact_value_inv", 15, 18, WHITE, True),
    "term_title": style("term_title", 10.5, 14, BLUE, True),
    "bullet": ParagraphStyle("bullet", fontName="Arial", fontSize=9.2, leading=13, textColor=LIGHT_BLUE,
                             leftIndent=12, bulletIndent=0, bulletFontName="Arial-Bold"),
    "kicker": style("kicker", 9, 12, LIGHT_BLUE, True),
}


def P(text, key="cell"):
    return Paragraph(text, S[key])


def zebra(rows, start=1):
    commands = []
    for index in range(start, rows):
        commands.append(("BACKGROUND", (0, index), (-1, index), SILVER if (index - start) % 2 == 0 else WHITE))
    return commands


NUM_W = 40  # columna de numeración: admite "APK.6"

BASE_TABLE = [
    ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
    ("TOPPADDING", (0, 0), (-1, -1), 5),
    ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ("LEFTPADDING", (0, 0), (-1, -1), 8),
    ("RIGHTPADDING", (0, 0), (-1, -1), 8),
]


def section(title, note=None):
    parts = [Spacer(1, 6), Paragraph(title, S["h2"])]
    if note:
        parts += [Spacer(1, 3), Paragraph(note, S["h2note"])]
    parts.append(Spacer(1, 9))
    return parts


def facts_grid(proposal, items_count):
    gap = 8
    width = (WIDTH - 2 * gap) / 3
    facts = [(label, value.format(items=items_count)) for label, value in proposal["facts"]]
    out = []
    for start in range(0, len(facts), 3):
        row = []
        for offset, (label, value) in enumerate(facts[start:start + 3]):
            inverse = start + offset == 0
            row.append([Paragraph(label.upper(), S["fact_label_inv" if inverse else "fact_label"]),
                        Spacer(1, 3), Paragraph(value, S["fact_value_inv" if inverse else "fact_value"])])
        table = Table([[row[0], "", row[1], "", row[2]]], colWidths=[width, gap, width, gap, width],
                      rowHeights=[50])
        commands = list(BASE_TABLE) + [("LEFTPADDING", (0, 0), (-1, -1), 11), ("VALIGN", (0, 0), (-1, -1), "TOP"),
                                       ("TOPPADDING", (0, 0), (-1, -1), 8)]
        for column in (0, 2, 4):
            fill = BLUE if start == 0 and column == 0 else SILVER
            commands.append(("BACKGROUND", (column, 0), (column, 0), fill))
        table.setStyle(TableStyle(commands))
        out += [table, Spacer(1, 6)]
    return out


def summary_table(proposal):
    rows = [[P("N.º", "head"), P("Módulo", "head"), P("Ítems", "head_r"), P("Inversión", "head_r")]]
    for index, module in enumerate(proposal["modules"], start=1):
        price = module_price(module)
        rows.append([P(f"{index:02}", "cell_num"), P(module["title"] + "."), P(str(len(module["items"])), "cell_price"),
                     P(money(price) if price else "Sin cargo", "cell_price")])
    commands = list(BASE_TABLE) + [("BACKGROUND", (0, 0), (-1, 0), MID), ("TOPPADDING", (0, 0), (-1, -1), 4),
                                   ("BOTTOMPADDING", (0, 0), (-1, -1), 4)] + zebra(len(rows))
    apk = proposal.get("apk")
    if apk:
        rows.append([P("APK", "cell_num"), P(apk["title"] + "."), P(str(len(apk["items"])), "cell_price"),
                     P(apk["label"], "cell_price")])
        commands.append(("BACKGROUND", (0, len(rows) - 1), (-1, len(rows) - 1), SILVER_MID))
    if proposal["base"] is not None:
        bonus = proposal["base"] - proposal["total"]
        rows.append(["", P("Valor individual de los módulos"), "", P(money(proposal["base"]), "cell_price")])
        rows.append(["", P(f"Bonificación por contratación integral ({pct(bonus, proposal['base'])})"), "",
                     P("− " + money(bonus), "cell_price")])
        commands += [("BACKGROUND", (0, len(rows) - 2), (-1, len(rows) - 1), WHITE),
                     ("LINEABOVE", (0, len(rows) - 2), (-1, len(rows) - 2), 0.6, SILVER_MID)]
    label = "INVERSIÓN FINAL" if proposal["base"] is not None else "INVERSIÓN TOTAL"
    rows.append([P(label, "total"), "", P(money(proposal["total"]), "total_r"), ""])
    last = len(rows) - 1
    commands += [("BACKGROUND", (0, last), (-1, last), BLUE), ("SPAN", (0, last), (1, last)),
                 ("SPAN", (2, last), (3, last)),
                 ("TOPPADDING", (0, last), (-1, last), 8), ("BOTTOMPADDING", (0, last), (-1, last), 8)]
    table = Table(rows, colWidths=[NUM_W, WIDTH - NUM_W - 46 - 104, 46, 104])
    table.setStyle(TableStyle(commands))
    return [table]


def module_block(number, module, label=None):
    """Devuelve el módulo como flujo divisible.

    Si queda al menos ~60 % del módulo en la página, empieza ahí y la tabla continúa en la
    siguiente con su encabezado repetido; si no, el módulo comienza en página nueva. El
    criterio de entrega es la última fila de la tabla para no quedar separado de ella.
    """
    price = module_price(module)
    head = Table([[P(f"{number}", "mod"), P(module["title"], "mod"),
                   P(label or (money(price) if price else "Sin cargo"), "mod_r")]],
                 colWidths=[NUM_W, WIDTH - NUM_W - 130, 130])
    head.setStyle(TableStyle(list(BASE_TABLE) + [("BACKGROUND", (0, 0), (-1, -1), MID),
                                                 ("TOPPADDING", (0, 0), (-1, -1), 7),
                                                 ("BOTTOMPADDING", (0, 0), (-1, -1), 7)]))
    rows = [[P("Ítem", "head"), P("Descripción", "head"), P("Importe", "head_r")]]
    for index, (description, amount) in enumerate(module["items"], start=1):
        value = money(amount) if amount else ("Incluido" if label else "Sin cargo")
        rows.append([P(f"{number}.{index}", "cell_num"), P(description), P(value, "cell_price")])
    total_label = "Total del módulo" if not label else "Total"
    rows.append([P(total_label, "total"), "", P(label or (money(price) if price else "Sin cargo"), "mod_r")])
    rows.append([P(f"<b>Criterio de entrega.</b> {module['acceptance']}", "small"), "", ""])
    total_row, criteria_row = len(rows) - 2, len(rows) - 1
    commands = list(BASE_TABLE) + [("BACKGROUND", (0, 0), (-1, 0), LIGHT_BLUE)] + zebra(total_row) + [
        ("BACKGROUND", (0, total_row), (-1, total_row), BLUE), ("SPAN", (0, total_row), (1, total_row)),
        ("SPAN", (0, criteria_row), (-1, criteria_row)), ("BACKGROUND", (0, criteria_row), (-1, criteria_row), WHITE),
        ("LEFTPADDING", (0, criteria_row), (-1, criteria_row), 0),
        ("TOPPADDING", (0, criteria_row), (-1, criteria_row), 7),
        ("NOSPLIT", (0, 0), (-1, min(2, total_row - 1))),
        ("NOSPLIT", (0, max(1, total_row - 2)), (-1, criteria_row))]
    items = Table(rows, colWidths=[NUM_W, WIDTH - NUM_W - 112, 112], repeatRows=1)
    items.setStyle(TableStyle(commands))
    head.spaceBefore = 18  # se omite al inicio de página, a diferencia de un Spacer
    flow = [head, Spacer(1, 7), Paragraph(module["objective"], S["body"]), Spacer(1, 7), items]
    height = sum(f.wrap(WIDTH, PAGE_H)[1] for f in flow)
    return [CondPageBreak(max(200, 0.6 * height))] + flow


def two_col_table(rows, header, right_width, right_style="cell_price"):
    data = [[P(header[0], "head"), P(header[1], "head_r" if right_style == "cell_price" else "head")]]
    for left, right in rows:
        data.append([P(left), P(right, right_style)])
    table = Table(data, colWidths=[WIDTH - right_width, right_width], repeatRows=1)
    table.setStyle(TableStyle(list(BASE_TABLE) + [("BACKGROUND", (0, 0), (-1, 0), MID)] + zebra(len(data))))
    return [table]


def payment_table(proposal):
    total = proposal["total"]
    assert total % 2 == 0
    half = total // 2
    data = [[P("Concepto", "head"), P("Porcentaje", "head_r"), P("Importe", "head_r")],
            [P("Anticipo, al inicio de cada etapa."), P("50 %", "cell_price"), P(money(half), "cell_price")],
            [P("Saldo, contra entrega de cada etapa."), P("50 %", "cell_price"), P(money(half), "cell_price")],
            [P("TOTAL", "total"), P("100 %", "total_small_r"), P(money(total), "total_r")]]
    table = Table(data, colWidths=[WIDTH - 90 - 120, 90, 120])
    table.setStyle(TableStyle(list(BASE_TABLE) + [("BACKGROUND", (0, 0), (-1, 0), MID)] + zebra(3) +
                              [("BACKGROUND", (0, 3), (-1, 3), BLUE)]))
    return [table]


def bullets(lines):
    out = []
    for line in lines:
        out.append(Paragraph(line, S["bullet"], bulletText="•"))
        out.append(Spacer(1, 4))
    return out


def terms_block(terms):
    out = []
    for index, (title, body) in enumerate(terms):
        block = [Paragraph(title, S["term_title"]), Spacer(1, 3), Paragraph(body, S["body"]), Spacer(1, 10)]
        out.append(KeepTogether(block))
    return out


class NumberedCanvas(Canvas):
    """Difiere el pie de página hasta conocer el total de páginas."""

    def __init__(self, *args, footer="", **kwargs):
        super().__init__(*args, **kwargs)
        self._pages = []
        self._footer = footer

    def showPage(self):
        self._pages.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        total = len(self._pages)
        for state in self._pages:
            self.__dict__.update(state)
            self.setFont("Arial", 8)
            self.setFillColor(LIGHT_BLUE)
            self.drawRightString(PAGE_W - MARGIN, 26, f"{self._pageNumber} / {total}")
            super().showPage()
        super().save()


def draw_page(canvas, doc, proposal):
    canvas.saveState()
    canvas.setFillColor(BLUE)
    canvas.rect(0, PAGE_H - HEADER_H, PAGE_W, HEADER_H, stroke=0, fill=1)
    canvas.drawImage(str(LOGO), MARGIN - 9.58, PAGE_H - 12 - 52.64, width=168, height=52.64, mask="auto")
    canvas.setFillColor(SILVER)
    canvas.setFont("Arial-Bold", 8.5)
    canvas.drawRightString(PAGE_W - MARGIN, PAGE_H - 25 - 8.5 * 0.82, proposal["kicker"])
    canvas.setFillColor(WHITE)
    canvas.setFont("Arial", 9.3)
    canvas.drawRightString(PAGE_W - MARGIN, PAGE_H - 42 - 9.3 * 0.82, PERIOD)
    canvas.setStrokeColor(SILVER_MID)
    canvas.setLineWidth(0.5)
    canvas.line(MARGIN, 45, PAGE_W - MARGIN, 45)
    canvas.setFont("Arial", 8)
    canvas.setFillColor(LIGHT_BLUE)
    canvas.drawString(MARGIN, 26, "Lynex · Software a medida")
    canvas.drawCentredString(PAGE_W / 2, 26, proposal["footer"])
    canvas.restoreState()


def build(proposal):
    subtotal = check_prices(proposal)
    output = CURRENT / proposal["file"]
    items_count = sum(len(m["items"]) for m in proposal["modules"])

    doc = BaseDocTemplate(str(output), pagesize=A4, leftMargin=MARGIN, rightMargin=MARGIN,
                          topMargin=HEADER_H + 26, bottomMargin=62,
                          title=f"Propuesta {proposal['letter']} · {proposal['title']} · Comercial Franco",
                          author="Lynex", creator="Lynex · Propuesta comercial",
                          subject=f"Detalle de módulos, precios por ítem y condiciones. {EDITION}.")
    frame = Frame(MARGIN, 62, WIDTH, PAGE_H - HEADER_H - 26 - 62, id="body",
                  leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)
    doc.addPageTemplates([PageTemplate(id="page", frames=[frame],
                                       onPage=lambda c, d: draw_page(c, d, proposal))])

    story = [
        Paragraph(f"PROPUESTA {proposal['letter']}", S["kicker"]),
        Spacer(1, 4),
        Paragraph(proposal["title"], S["h1"]),
        Spacer(1, 6),
        Paragraph(proposal["subtitle"], S["sub"]),
        Spacer(1, 3),
        Paragraph(f"Propuesta preliminar · {EDITION}", S["small"]),
        Spacer(1, 14),
        Paragraph(proposal["intro"], S["body"]),
        Spacer(1, 12),
    ]
    story += facts_grid(proposal, items_count)
    story.append(Spacer(1, 4))
    # Título y tabla del resumen viajan juntos: la inversión final nunca queda sola en otra página.
    story.append(KeepTogether(
        section("1. Resumen de inversión", "Precio por módulo; el detalle de cada ítem figura en la sección 2."
                + (" Importes a valor individual antes de la bonificación." if proposal["base"] else ""))
        + summary_table(proposal)))

    story.append(CondPageBreak(320))
    story += section("2. Detalle de módulos y precios por ítem",
                     "Cada módulo indica su objetivo, los ítems que lo componen con su importe y el criterio "
                     "con el que se considera entregado.")
    for index, module in enumerate(proposal["modules"], start=1):
        story += module_block(f"{index:02}", module)
    if proposal.get("apk"):
        story += module_block("APK", proposal["apk"], label=proposal["apk"]["label"])

    story.append(CondPageBreak(260))
    story += section("3. Incluido sin cargo adicional",
                     "Servicios y componentes comprendidos en la inversión, sin importe aparte.")
    story += two_col_table(proposal["included"], ("Concepto", "Importe"), 120)

    story.append(CondPageBreak(260))
    story += section("4. Costos no incluidos y cargos aparte",
                     "Conceptos que no forman parte de la inversión y su tratamiento.")
    story += two_col_table(proposal["excluded"], ("Concepto", "Tratamiento"), 210, right_style="cell")

    story.append(CondPageBreak(200))
    story += section("5. Forma de pago",
                     "50 % de anticipo y 50 % contra entrega de cada etapa. Las etapas se fijan en el "
                     "cronograma, pendiente de definición; los importes siguientes corresponden a la "
                     "inversión completa.")
    story += payment_table(proposal)

    story.append(CondPageBreak(260))
    story += section("6. Requisitos a cargo del cliente",
                     "Condiciones necesarias para ejecutar y entregar cada módulo.")
    story += bullets(proposal["requirements"])

    story.append(CondPageBreak(220))
    story += section("7. Condiciones comerciales")
    story += terms_block(proposal["terms"])

    doc.build(story, canvasmaker=lambda *a, **k: NumberedCanvas(*a, footer=proposal["footer"], **k))
    return output, subtotal, items_count


# ---------------------------------------------------------------------------
# Verificación del PDF generado
# ---------------------------------------------------------------------------

def verify(path, required, forbidden):
    reader = PdfReader(str(path))
    text = "\n".join(page.extract_text() for page in reader.pages)
    flat = " ".join(text.split())
    missing = [value for value in required if value not in flat]
    present = [value for value in forbidden if value in flat]
    assert not missing, (path.name, "faltan", missing)
    assert not present, (path.name, "contiene", present)
    return len(reader.pages)


def main():
    out_a, _, items_a = build(PROPOSAL_A)
    out_b, base_b, items_b = build(PROPOSAL_B)

    pages_a = verify(
        out_a,
        required=[money(TOTAL_A), "INVERSIÓN TOTAL"] + [money(v) for v in VIGENTE_A.values()],
        forbidden=[money(TOTAL_B), money(BASE_B), money(BASE_B - TOTAL_B), "Propuesta B",
                   "Sistema integral", "sistema integral", "Ahorro", "ahorro", "Alternativa", "alternativa",
                   "Comparación", "comparación", "Bonificación", "bonificación", "opción B"],
    )
    pages_b = verify(
        out_b,
        required=[money(TOTAL_B), money(BASE_B), "− " + money(BASE_B - TOTAL_B), "INVERSIÓN FINAL"]
        + [money(v) for v in VIGENTE_B.values() if v],
        forbidden=[money(TOTAL_A), "Propuesta A", "Ampliación", "ampliación", "Ahorro", "ahorro",
                   "Alternativa", "alternativa", "Comparación", "comparación", "opción A"],
    )
    print(f"A: {out_a.name} | {pages_a} páginas | {items_a} ítems | total {money(TOTAL_A)}")
    print(f"B: {out_b.name} | {pages_b} páginas | {items_b} ítems | valor individual {money(base_b)} | "
          f"bonificación {money(BASE_B - TOTAL_B)} | final {money(TOTAL_B)}")
    print("Verificado: sumas por módulo = precios vigentes; sin referencias cruzadas entre propuestas.")


if __name__ == "__main__":
    main()
