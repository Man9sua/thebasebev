"""Bar recipe cards, A4, from the recipes on the site.

  npx tsx scripts/recipe-cards-data.mts > /tmp/cards.json
  python3 scripts/recipe-cards-pdf.py /tmp/cards.json public/files/the-base-bar-recipe-cards.pdf

Two cards a page, grouped by line, so a page can be printed and kept at the station.
"""
import json
import sys
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import BaseDocTemplate, Frame, PageTemplate, Paragraph, Spacer, Table, TableStyle, KeepTogether
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.colors import HexColor

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
pdfmetrics.registerFont(TTFont("Body", FONT))
pdfmetrics.registerFont(TTFont("Bold", BOLD))
INK, SOFT, LINE = HexColor("#0e0e0e"), HexColor("#5c5652"), HexColor("#d9d3cd")

title = ParagraphStyle("t", fontName="Bold", fontSize=15, leading=19, textColor=INK, spaceAfter=2)
meta = ParagraphStyle("m", fontName="Body", fontSize=9.5, leading=13, textColor=SOFT, spaceAfter=8)
cell = ParagraphStyle("c", fontName="Body", fontSize=10, leading=13, textColor=INK)
head = ParagraphStyle("h", fontName="Bold", fontSize=9, leading=12, textColor=SOFT)
method = ParagraphStyle("me", fontName="Body", fontSize=10, leading=14, textColor=INK, spaceBefore=8)


def card(drink):
    rows = [[Paragraph("Ingredient", head), Paragraph("Amount", head)]]
    rows += [[Paragraph(item, cell), Paragraph(dose, cell)] for item, dose in drink["rows"]]
    table = Table(rows, colWidths=[118 * mm, 52 * mm], hAlign="LEFT")
    table.setStyle(TableStyle([
        ("LINEBELOW", (0, 0), (-1, -1), 0.5, LINE),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]))
    return KeepTogether([
        Paragraph(drink["name"], title),
        Paragraph(f'{drink["line"]}. {drink["serve"]}', meta),
        table,
        Paragraph(drink["method"], method),
        Spacer(1, 14 * mm),
    ])


def footer(canvas, doc):
    canvas.saveState()
    canvas.setFont("Body", 8.5)
    canvas.setFillColor(SOFT)
    canvas.drawString(20 * mm, 12 * mm, "The Base bar recipe cards. Doses for the cup size shown. thebasebev.com")
    canvas.drawRightString(190 * mm, 12 * mm, str(doc.page))
    canvas.restoreState()


def main(source, target):
    drinks = json.load(open(source, encoding="utf8"))
    order = []
    for drink in drinks:
        if drink["line"] not in order:
            order.append(drink["line"])
    drinks.sort(key=lambda drink: order.index(drink["line"]))
    doc = BaseDocTemplate(target, pagesize=A4, leftMargin=20 * mm, rightMargin=20 * mm, topMargin=18 * mm, bottomMargin=20 * mm,
                          title="The Base bar recipe cards", author="The Base", subject=f"{len(drinks)} drink recipes with doses")
    doc.addPageTemplates([PageTemplate(frames=[Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id="f", leftPadding=0, rightPadding=0)], onPage=footer)])
    story = [
        Paragraph("Bar recipe cards", ParagraphStyle("H", fontName="Bold", fontSize=24, leading=28, textColor=INK, spaceAfter=6)),
        Paragraph(f"{len(drinks)} drinks made with The Base ingredients. Each card gives the cup, the amounts and the method. Weigh the base on scales, so every cup tastes the same.", ParagraphStyle("I", parent=meta, fontSize=11, leading=15, spaceAfter=14 * mm)),
    ]
    story += [card(drink) for drink in drinks]
    doc.build(story)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
