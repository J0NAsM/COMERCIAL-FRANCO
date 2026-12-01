"""Genera la propuesta revisada con el manual Lynex, edición 1.1 (30/11/2026).

Ejecutar desde cualquier directorio: python propuesta/generar_propuesta.py
Requiere ReportLab y Arial (incluida en Windows). Conserva intacto el PDF original.
"""

from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path
import os

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas
from reportlab.platypus import Paragraph


HERE = Path(__file__).resolve().parent
OUTPUT = HERE.parent / "current" / "Propuesta_comercial_13000_con_APK.pdf"
LOGO = HERE / "activos" / "lynex-geometrico-plata.png"
FONT_DIR = Path(os.environ.get("WINDIR", "C:/Windows")) / "Fonts"
pdfmetrics.registerFont(TTFont("Arial", str(FONT_DIR / "arial.ttf")))
pdfmetrics.registerFont(TTFont("Arial-Bold", str(FONT_DIR / "arialbd.ttf")))
pdfmetrics.registerFontFamily("Arial", normal="Arial", bold="Arial-Bold")

# Paleta y tipografía del manual vigente; el logo conserva su lienzo y resguardo.
BLUE = "#020813"
MID = "#06162B"
LIGHT_BLUE = "#0B294D"
WHITE = "#FFFFFF"
SILVER = "#E7EBEF"
SILVER_MID = "#D7DCE2"
SILVER_SHADOW = "#B9C0C8"
PAGE_W, PAGE_H = A4
MARGIN = 42
WIDTH = PAGE_W - 2 * MARGIN

MODULES_A = [
    ("Cierre de caja y cheques.", 3_240_000),
    ("Integración de movimientos de caja con el sistema actual.", 4_850_000),
    ("Gestión general del negocio integrada al sistema actual.", 5_870_000),
    ("Implementación e integración de facturación electrónica.", 7_280_000),
    ("Gestión de créditos integrada al sistema actual.", 5_510_000),
]
MODULES_B = [
    ("Gestión de caja, arqueos, cierres y cheques.", 2_240_000),
    ("Gestión de ventas y puntos de venta.", 2_150_000),
    ("Gestión de compras y proveedores.", 1_830_000),
    ("Gestión de inventario y stock.", 1_940_000),
    ("Gestión administrativa y reportes gerenciales.", 2_260_000),
    ("Facturación electrónica.", 3_510_000),
    ("Gestión de créditos, cuotas y cobranzas.", 2_840_000),
    ("Migración de datos del sistema actual.", 1_570_000),
    ("Seguridad, usuarios, permisos y auditoría.", 980_000),
    ("Instalación en servidor propio del cliente.", 0),
]
TOTAL_A = sum(value for _, value in MODULES_A)
BASE_B = sum(value for _, value in MODULES_B)
TOTAL_B = 13_000_000
BONUS = BASE_B - TOTAL_B
SAVING = TOTAL_A - TOTAL_B
SAVING_PCT = (Decimal(SAVING) * 100 / Decimal(TOTAL_A)).quantize(
    Decimal("0.01"), rounding=ROUND_HALF_UP
)

COMPARISON = [
    ("Caja y cheques", "Nuevo módulo", "Módulo propio"),
    ("Ventas, compras y stock", "Sistema existente", "Módulos propios"),
    ("Gestión general", "Integrada al actual", "Nativa"),
    ("Facturación y créditos", "Integrados al actual", "Nativos"),
    ("Base de datos", "Arquitectura existente", "Unificada"),
    ("Migración de datos", "Según alcance acordado", "Incluida"),
    ("Dependencia externa", "Se mantiene parcialmente", "Reducida"),
    ("Licencia permanente", "Nuevos módulos", "Sistema completo"),
    ("Cantidad de cajas", "Sin límite de licencia", "Sin límite de licencia"),
    ("Servidor del cliente", "Sin cargo de provisión", "Sin cargo de provisión"),
]

TERMS = [
    ("Licencia permanente", "Sin limitaciones en la cantidad de cajas, terminales o usuarios, ni cargos adicionales por su habilitación. La capacidad operativa dependerá de la infraestructura disponible."),
    ("Migración de datos", "Incluida en la alternativa integral: transferencia, validación y consistencia de la información existente, conforme al alcance y accesos acordados."),
    ("Infraestructura y configuración técnica", "Se utilizará el servidor propio del cliente. No se cobrará adquisición, alquiler ni provisión de servidores. Incluye instalación, configuración de red, conectividad entre terminales y servidor, base de datos y demás componentes necesarios, sujetos a compatibilidad técnica."),
    ("Documentación integral", "Entrega de documentación funcional, técnica y operativa: manuales de usuario y administración, arquitectura, base de datos, instalación, configuración, integraciones, seguridad y procedimientos de respaldo y recuperación."),
    ("Documentación de infraestructura", "Configuraciones de red, servidor, servicios, puertos, conectividad, dependencias y parámetros necesarios para mantenimiento, reinstalación y recuperación del sistema."),
    ("Implementación y capacitación", "Instalación, puesta en funcionamiento, validación operativa y capacitación inicial para usuarios operativos, administrativos y responsables técnicos."),
    ("Forma de pago y garantía", "50 % de anticipo y 50 % contra entrega de cada etapa. Garantía de 90 días por errores de funcionamiento atribuibles al software."),
    ("Mantenimiento y costos externos", "Mantenimiento posterior a la garantía y nuevas funcionalidades se cotizarán por separado. Certificados digitales y servicios de terceros no incluidos. Tratamiento del IVA y cronograma pendientes de definición."),
    ("Alcance y carácter de la propuesta", "Presupuesto preliminar sujeto a revisión y aprobación mutua. Precios, funcionalidades, integraciones, plazos y condiciones podrán modificarse ante nuevas definiciones, requerimientos o cambios de alcance del cliente."),
]


def money(value):
    return "Gs. " + f"{value:,}".replace(",", ".")


def color(value):
    return colors.HexColor(value)


class Proposal:
    """Coordenadas desde la esquina superior para controlar los saltos de página."""

    def __init__(self):
        self.canvas = Canvas(str(OUTPUT), pagesize=A4, pageCompression=1)
        self.canvas.setTitle("Propuesta comercial · Comercial Franco · Gs. 13.000.000 con APK")
        self.canvas.setAuthor("Lynex")
        self.canvas.setSubject("Alternativas de inversión, comparación y condiciones comerciales. Noviembre 2026.")
        self.canvas.setCreator("Lynex · Propuesta comercial")

    def rect(self, x, y, width, height, fill):
        self.canvas.setFillColor(color(fill))
        self.canvas.rect(x, PAGE_H - y - height, width, height, stroke=0, fill=1)

    def line(self, x1, y1, x2, y2, stroke=SILVER_MID, width=0.5):
        self.canvas.setStrokeColor(color(stroke))
        self.canvas.setLineWidth(width)
        self.canvas.line(x1, PAGE_H-y1, x2, PAGE_H-y2)

    def text(self, x, y, value, size=9, bold=False, fill=BLUE, right=False):
        font = "Arial-Bold" if bold else "Arial"
        text_width = pdfmetrics.stringWidth(value, font, size)
        left = x-text_width if right else x
        assert left >= 0 and left+text_width <= PAGE_W, (value, left, text_width)
        self.canvas.setFillColor(color(fill))
        self.canvas.setFont(font, size)
        # y refiere al comienzo de la caja tipográfica; baseline a 0,82 em.
        drawer = self.canvas.drawRightString if right else self.canvas.drawString
        drawer(x, PAGE_H - y - size * 0.82, value)

    def paragraph(self, x, y, value, width=WIDTH, size=9.3, leading=13.2, fill=LIGHT_BLUE):
        style = ParagraphStyle("body", fontName="Arial", fontSize=size,
                               leading=leading, textColor=color(fill), alignment=TA_LEFT)
        paragraph = Paragraph(value, style)
        actual_width, height = paragraph.wrap(width, PAGE_H)
        assert y+height < 790, (value, y, height)
        paragraph.drawOn(self.canvas, x, PAGE_H-y-height)
        return height

    def page(self, number, title, subtitle):
        self.rect(0, 0, PAGE_W, 78, BLUE)
        # 168 pt totales: 52,5 mm de ancho visible (> mínimo plata 45 mm).
        self.canvas.drawImage(str(LOGO), MARGIN-9.58, PAGE_H-12-52.64,
                              width=168, height=52.64, mask="auto")
        self.text(PAGE_W-MARGIN, 25, "PROPUESTA COMERCIAL", 8.5, True, SILVER, right=True)
        self.text(PAGE_W-MARGIN, 42, "Comercial Franco · Noviembre 2026", 9.3, False, WHITE, right=True)
        self.text(MARGIN, 103, title, 22, True)
        self.paragraph(MARGIN, 136, subtitle, size=9.5, leading=13)
        self.line(MARGIN, 797, PAGE_W-MARGIN, 797)
        self.text(MARGIN, 809, "Lynex · Software a medida", 8, False, LIGHT_BLUE)
        self.text(PAGE_W/2, 809, "Propuesta preliminar", 8, False, LIGHT_BLUE)
        self.text(PAGE_W-MARGIN, 809, f"{number} / 3", 8, False, LIGHT_BLUE, right=True)

    def module_table(self, top, modules, total, integral=False):
        x = MARGIN
        self.rect(x, top, WIDTH, 21, MID)
        self.text(x+10, top+6, "N.º", 8.2, True, WHITE)
        self.text(x+39, top+6, "Entregable / módulo", 8.2, True, WHITE)
        self.text(x+WIDTH-10, top+6, "Inversión", 8.2, True, WHITE, right=True)
        y = top + 21
        for index, (description, amount) in enumerate(modules, start=1):
            self.rect(x, y, WIDTH, 20, SILVER if index % 2 else WHITE)
            self.text(x+10, y+6, f"{index:02}", 8.2, fill=LIGHT_BLUE)
            assert pdfmetrics.stringWidth(description, "Arial", 8.5) < WIDTH-160
            self.text(x+39, y+6, description, 8.5)
            self.text(x+WIDTH-10, y+6, money(amount) if amount else "Sin cargo", 8.5, True, right=True)
            y += 20
        if integral:
            for label, amount in [("Valor individual de los módulos", money(BASE_B)),
                                  ("Bonificación por contratación integral", "− " + money(BONUS))]:
                self.text(x+39, y+6, label, 8.7)
                self.text(x+WIDTH-10, y+6, amount, 8.7, True, right=True)
                y += 20
        self.rect(x, y, WIDTH, 30, BLUE)
        self.text(x+12, y+10, "INVERSIÓN FINAL", 9, True, WHITE)
        self.text(x+WIDTH-12, y+7, money(total), 14, True, WHITE, right=True)
        return y+30

    def finish_page(self):
        self.canvas.showPage()


def build():
    p = Proposal()
    p.page(1, "Alternativas de inversión",
           "Licencia permanente, sin límite de cajas o terminales. Implementación por entregables.")
    p.text(MARGIN, 174, "A / Ampliación del sistema actual", 12.5, True)
    end_a = p.module_table(197, MODULES_A, TOTAL_A)
    p.paragraph(MARGIN, end_a+10,
                "Conserva el sistema existente e incorpora nuevas funcionalidades mediante integraciones.",
                size=8.7, leading=12)
    p.text(MARGIN, 388, "B / Sistema integral de gestión empresarial", 12.5, True)
    end_b = p.module_table(411, MODULES_B, TOTAL_B, integral=True)
    p.paragraph(MARGIN, end_b+9, "La bonificación corresponde a la contratación conjunta de los módulos.",
                size=8.7, leading=12)
    p.rect(MARGIN, 742, WIDTH, 32, SILVER)
    p.text(MARGIN+12, 753, "APK Android de administración general incluida en la opción B.", 9.3, True)
    p.finish_page()

    p.page(2, "Comparación de alternativas",
           "Diferencias económicas, funcionales y tecnológicas de ambas propuestas.")
    gap = 14
    card_width = (WIDTH-gap)/2
    p.rect(MARGIN, 168, card_width, 77, SILVER)
    p.rect(MARGIN+card_width+gap, 168, card_width, 77, BLUE)
    p.text(MARGIN+14, 180, "A / AMPLIACIÓN", 8.5, True, LIGHT_BLUE)
    p.text(MARGIN+14, 201, money(TOTAL_A), 23, True)
    p.text(MARGIN+14, 232, "Integraciones sobre el sistema actual", 8.3, fill=LIGHT_BLUE)
    bx = MARGIN+card_width+gap+14
    p.text(bx, 180, "B / SISTEMA INTEGRAL", 8.5, True, SILVER)
    p.text(bx, 201, money(TOTAL_B), 23, True, WHITE)
    p.text(bx, 232, "Migración + APK Android incluidas", 8.3, fill=SILVER)
    p.rect(MARGIN, 257, WIDTH, 43, SILVER)
    p.text(MARGIN+13, 265, "AHORRO CON EL SISTEMA INTEGRAL", 8.1, True, LIGHT_BLUE)
    p.text(MARGIN+13, 279, money(SAVING), 14, True)
    pct = str(SAVING_PCT).replace(".", ",") + " %"
    p.text(PAGE_W-MARGIN-13, 268, pct, 23, True, LIGHT_BLUE, right=True)
    p.paragraph(MARGIN, 313,
                "La plataforma integral centraliza los módulos y reduce la necesidad de construir y mantener "
                "integraciones con el sistema anterior. La migración de datos está incluida en su inversión final.",
                size=9.2, leading=13)
    y = 355
    columns = [MARGIN+10, MARGIN+179, MARGIN+344]
    p.rect(MARGIN, y, WIDTH, 24, MID)
    for x, label in zip(columns, ["Área", "A / Ampliación", "B / Integral"]):
        p.text(x, y+8, label, 8.8, True, WHITE)
    y += 24
    for index, row in enumerate(COMPARISON):
        p.rect(MARGIN, y, WIDTH, 21, SILVER if index % 2 == 0 else WHITE)
        for x, value in zip(columns, row):
            p.text(x, y+6, value, 8.7)
        y += 21
    p.rect(MARGIN, 606, WIDTH, 77, MID)
    p.text(MARGIN+13, 618, "Aplicación móvil de administración general", 10.5, True, WHITE)
    p.paragraph(MARGIN+13, 637,
                "APK Android sin cargo adicional de adquisición: dashboard ejecutivo, ventas, ingresos y egresos, "
                "supervisión de cajas y cierres, inventario, créditos, cuotas, cobranzas, morosidad y reportes. "
                "Acceso según permisos; alcance y conectividad sujetos a definición técnica con el cliente.",
                width=WIDTH-26, size=9, leading=12.2, fill=WHITE)
    p.text(MARGIN, 702, "Facturación electrónica / cargo mensual adicional", 10.5, True)
    p.paragraph(MARGIN, 722,
                "En ambas alternativas, la expedición de facturas electrónicas tendrá un costo mensual adicional, "
                "no incluido en la inversión inicial. El importe y la modalidad se definirán posteriormente según "
                "el volumen mensual de documentos electrónicos emitidos: tarifa por documento o monto mensual fijo.",
                size=9.2, leading=13)
    p.finish_page()

    p.page(3, "Condiciones comerciales",
           "Alcance de implementación, documentación, soporte y condiciones de contratación.")
    y = 174
    for index, (title, body) in enumerate(TERMS):
        p.text(MARGIN, y, title, 11, True)
        height = p.paragraph(MARGIN, y+19, body, size=9.4, leading=13)
        y += 19+height+16
        if index != len(TERMS)-1:
            p.line(MARGIN, y-8, PAGE_W-MARGIN, y-8)
    assert y < 790, y
    p.finish_page()
    p.canvas.save()
    print(f"PDF: {OUTPUT}")
    print(f"A: {money(TOTAL_A)} | Base B: {money(BASE_B)} | Bonificación: {money(BONUS)}")
    print(f"B: {money(TOTAL_B)} | Ahorro: {money(SAVING)} ({pct})")
    print("Páginas: 3 | Fuente: Arial embebida | Logo: Lynex oficial, estático, plata")


if __name__ == "__main__":
    build()
