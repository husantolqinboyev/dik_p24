from __future__ import annotations

import re
from pathlib import Path
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    Flowable, HRFlowable, KeepTogether, ListFlowable, ListItem, PageBreak,
    Paragraph, Preformatted, SimpleDocTemplate, Spacer, Table, TableStyle,
)

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "deliverables"
FONT_DIR = Path("C:/Windows/Fonts")
pdfmetrics.registerFont(TTFont("Segoe", str(FONT_DIR / "segoeui.ttf")))
pdfmetrics.registerFont(TTFont("Segoe-Bold", str(FONT_DIR / "segoeuib.ttf")))
pdfmetrics.registerFont(TTFont("Consolas", str(FONT_DIR / "consola.ttf")))

INK = colors.HexColor("#242332")
MUTED = colors.HexColor("#686778")
PURPLE = colors.HexColor("#6C55AE")
PALE = colors.HexColor("#F0ECFA")
LINE = colors.HexColor("#DDD9E8")

styles = getSampleStyleSheet()
styles.add(ParagraphStyle("TitleP24", fontName="Segoe-Bold", fontSize=22, leading=27, textColor=INK, spaceAfter=6))
styles.add(ParagraphStyle("H2P24", fontName="Segoe-Bold", fontSize=14, leading=18, textColor=PURPLE, spaceBefore=12, spaceAfter=6, keepWithNext=True))
styles.add(ParagraphStyle("H3P24", fontName="Segoe-Bold", fontSize=10.5, leading=14, textColor=INK, spaceBefore=8, spaceAfter=4, keepWithNext=True))
styles.add(ParagraphStyle("BodyP24", fontName="Segoe", fontSize=8.6, leading=12.4, textColor=INK, spaceAfter=5))
styles.add(ParagraphStyle("SmallP24", fontName="Segoe", fontSize=7.5, leading=10.2, textColor=MUTED, spaceAfter=4))
styles.add(ParagraphStyle("CellP24", fontName="Segoe", fontSize=7, leading=9.2, textColor=INK))
styles.add(ParagraphStyle("CellHeadP24", fontName="Segoe-Bold", fontSize=7, leading=9.2, textColor=colors.white))
styles.add(ParagraphStyle("MetaP24", fontName="Segoe", fontSize=9, leading=13, textColor=MUTED))
styles.add(ParagraphStyle("CodeP24", fontName="Consolas", fontSize=6.8, leading=9, textColor=INK, backColor=colors.HexColor("#F5F3F8"), borderColor=LINE, borderWidth=.5, borderPadding=7, leftIndent=4, rightIndent=4, spaceBefore=4, spaceAfter=7))


def inline(text: str) -> str:
    text = escape(text.strip())
    text = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", text)
    text = re.sub(r"`(.+?)`", r"<font name='Consolas' color='#574786'>\1</font>", text)
    text = re.sub(r"\[(.+?)\]\((.+?)\)", r"<link href='\2' color='#6C55AE'>\1</link>", text)
    return text


class ArchitectureGraphic(Flowable):
    def __init__(self, ci=False):
        super().__init__()
        self.ci = ci
        self.width = 176 * mm
        self.height = 45 * mm if not ci else 52 * mm

    def draw(self):
        c = self.canv
        if not self.ci:
            boxes = [
                (0, 23, "Tadqiqotchi /\nxodim", 33),
                (42, 23, "React UI", 24),
                (76, 23, "Auth +\nRLS API", 27),
                (111, 23, "Postgres\n3 jadval", 28),
                (149, 32, "Edge\nworkflow", 24),
                (149, 10, "Realtime\nupdate", 24),
            ]
            for x, y, label, width in boxes:
                c.setFillColor(PALE if x not in (151,) else colors.HexColor("#F4F1FB"))
                c.setStrokeColor(LINE)
                c.roundRect(x * mm, y * mm, width * mm, 13 * mm, 2 * mm, fill=1, stroke=1)
                c.setFillColor(INK)
                for li, line in enumerate(label.split("\n")):
                    c.setFont("Segoe-Bold" if li == 0 else "Segoe", 6.4)
                    c.drawCentredString((x + width / 2) * mm, (y + 7.2 - li * 3) * mm, line)
            c.setStrokeColor(PURPLE)
            c.setLineWidth(1)
            for a, b in [((33, 29), (42, 29)), ((66, 29), (76, 29)), ((103, 29), (111, 29)), ((139, 30), (149, 38)), ((139, 27), (149, 16)), ((149, 35), (139, 29))]:
                c.line(a[0] * mm, a[1] * mm, b[0] * mm, b[1] * mm)
                c.circle(b[0] * mm, b[1] * mm, .5 * mm, fill=1, stroke=0)
            c.setFillColor(MUTED)
            c.setFont("Segoe", 6)
            c.drawString(0, 4 * mm, "RLS: researcher faqat o‘z hisobotlari va public javoblarni ko‘radi; Edge Function workflow’ni tekshiradi.")
        else:
            steps = ["Push / PR", "Vitest", "Vite build", "Tasdiq", "Vercel UI"]
            x0 = 0
            widths = [26, 27, 31, 31, 32]
            y = 30 * mm
            for label, width in zip(steps, widths):
                c.setFillColor(colors.HexColor("#E2F4ED") if label == "Vercel UI" else PALE)
                c.setStrokeColor(LINE)
                c.roundRect(x0 * mm, y, width * mm, 13 * mm, 2 * mm, fill=1, stroke=1)
                c.setFillColor(INK)
                c.setFont("Segoe-Bold", 6.2)
                c.drawCentredString((x0 + width / 2) * mm, y + 5 * mm, label)
                if label != steps[-1]:
                    c.setStrokeColor(PURPLE)
                    c.line((x0 + width) * mm, y + 6.5 * mm, (x0 + width + 5) * mm, y + 6.5 * mm)
                x0 += width + 5
            c.setFillColor(colors.HexColor("#F9E8EA"))
            c.setStrokeColor(colors.HexColor("#EAC9CE"))
            c.roundRect(44 * mm, 8 * mm, 37 * mm, 11 * mm, 2 * mm, fill=1, stroke=1)
            c.setFillColor(INK)
            c.setFont("Segoe", 6.4)
            c.drawCentredString(62.5 * mm, 12 * mm, "Test xato → reliz to‘xtaydi")
            c.setStrokeColor(colors.HexColor("#D48A91"))
            c.line(59 * mm, 30 * mm, 62 * mm, 19 * mm)
            c.setFillColor(MUTED)
            c.setFont("Segoe", 6)
            c.drawString(0, 3 * mm, "Rollback: oldingi Vercel deploymentni tiklash; Edge Function’ni oxirgi sog‘lom commitdan chiqarish.")


class Wireframes(Flowable):
    def __init__(self):
        super().__init__()
        self.width = 176 * mm
        self.height = 55 * mm

    def draw(self):
        c = self.canv
        panels = [
            (0, "01 · Hisobotlar", ["Nav / Hisobotlar", "Qidiruv · Holat filtri", "Hisobot qatori · daraja", "Tanlangan hisobot + amallar"]),
            (61, "02 · Xabar yuborish", ["Nav / Yangi hisobot", "Sarlavha · ta’sirlangan qism", "Muammo · takrorlash qadami", "Rozilik · Yuborish"]),
            (122, "03 · Dastur haqida", ["Nav / Dastur haqida", "Sinov doirasi", "Ko‘rib chiqish bosqichlari", "Aloqa qoidasi"]),
        ]
        for x, title, rows in panels:
            c.setFillColor(colors.white)
            c.setStrokeColor(LINE)
            c.roundRect(x * mm, 3 * mm, 54 * mm, 49 * mm, 2 * mm, fill=1, stroke=1)
            c.setFillColor(PURPLE)
            c.setFont("Segoe-Bold", 7)
            c.drawString((x + 3) * mm, 46 * mm, title)
            y = 38
            for row in rows:
                c.setFillColor(PALE if y == 38 else colors.HexColor("#F8F7FA"))
                c.setStrokeColor(LINE)
                c.roundRect((x + 3) * mm, (y - 3) * mm, 48 * mm, 7 * mm, 1 * mm, fill=1, stroke=1)
                c.setFillColor(INK)
                c.setFont("Segoe", 5.6)
                c.drawString((x + 5) * mm, (y - .5) * mm, row)
                y -= 9


def decorate(canvas, doc):
    canvas.saveState()
    w, h = A4
    canvas.setFillColor(INK)
    canvas.rect(0, h - 4 * mm, w, 4 * mm, fill=1, stroke=0)
    canvas.setFillColor(PURPLE)
    canvas.rect(0, h - 4 * mm, 42 * mm, 4 * mm, fill=1, stroke=0)
    canvas.setStrokeColor(LINE)
    canvas.line(17 * mm, 14 * mm, w - 17 * mm, 14 * mm)
    canvas.setFont("Segoe", 7)
    canvas.setFillColor(MUTED)
    canvas.drawString(17 * mm, 9 * mm, "DIK1305 · P24 · SWE_25-102A · Tolqinboyev Xusan")
    canvas.drawRightString(w - 17 * mm, 9 * mm, f"{doc.page}")
    canvas.restoreState()


def make_header(part: str, title: str):
    banner = Table([[Paragraph(f"DIK1305  /  INDIVIDUAL ISH<br/><font size='8'>P24 · TOPSHIRIQ {part}</font>", ParagraphStyle("Banner", fontName="Segoe-Bold", fontSize=10, leading=14, textColor=colors.white))]], colWidths=[176 * mm])
    banner.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), INK), ("BOX", (0, 0), (-1, -1), 0, INK), ("LEFTPADDING", (0, 0), (-1, -1), 12), ("TOPPADDING", (0, 0), (-1, -1), 10), ("BOTTOMPADDING", (0, 0), (-1, -1), 10)]))
    meta = Table([[Paragraph("Talaba", styles["SmallP24"]), Paragraph("Tolqinboyev Xusan", styles["BodyP24"]), Paragraph("Guruh", styles["SmallP24"]), Paragraph("SWE_25-102A", styles["BodyP24"])]], colWidths=[18 * mm, 54 * mm, 18 * mm, 86 * mm])
    meta.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), PALE), ("BOX", (0, 0), (-1, -1), .5, LINE), ("VALIGN", (0, 0), (-1, -1), "MIDDLE"), ("LEFTPADDING", (0, 0), (-1, -1), 6), ("TOPPADDING", (0, 0), (-1, -1), 7), ("BOTTOMPADDING", (0, 0), (-1, -1), 4)]))
    return [banner, Spacer(1, 7), Paragraph(title, styles["TitleP24"]), meta, Spacer(1, 10), HRFlowable(width="100%", color=LINE, thickness=.6)]


def parse_doc(path: Path, part: str):
    lines = path.read_text(encoding="utf-8").splitlines()
    title = next((line[2:].strip() for line in lines if line.startswith("# ")), "P24 topshiriq")
    story = make_header(part, title)
    index = 0
    in_code = False
    code_lines: list[str] = []
    while index < len(lines):
        line = lines[index].strip()
        if line.startswith("# "):
            index += 1
            continue
        if line.startswith("```"):
            if not in_code:
                in_code = True
                code_lines = []
            else:
                in_code = False
                joined = "\n".join(code_lines)
                if "flowchart" in joined:
                    story.append(ArchitectureGraphic(ci=part == "03"))
                    story.append(Spacer(1, 6))
                elif joined:
                    story.append(Preformatted(joined, styles["CodeP24"]))
            index += 1
            continue
        if in_code:
            code_lines.append(line)
            index += 1
            continue
        if not line:
            index += 1
            continue
        if line.startswith("## "):
            heading = line[3:].strip()
            story.append(Paragraph(inline(heading), styles["H2P24"]))
            if part == "01" and "Ekran sxemalari" in heading:
                story.append(Wireframes())
                story.append(Spacer(1, 7))
            index += 1
            continue
        if line.startswith("### "):
            story.append(Paragraph(inline(line[4:]), styles["H3P24"]))
            index += 1
            continue
        if line.startswith("| "):
            table_lines = []
            while index < len(lines) and lines[index].strip().startswith("|"):
                table_lines.append(lines[index].strip())
                index += 1
            cells = [[cell.strip() for cell in row.strip("|").split("|")] for row in table_lines]
            cells = [row for row in cells if not all(re.fullmatch(r":?-{3,}:?", item) for item in row)]
            if cells:
                data = [[Paragraph(inline(cell), styles["CellHeadP24"] if ri == 0 else styles["CellP24"]) for cell in row] for ri, row in enumerate(cells)]
                widths = [176 * mm / len(cells[0])] * len(cells[0])
                table = Table(data, colWidths=widths, repeatRows=1, hAlign="LEFT")
                table.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, 0), INK), ("GRID", (0, 0), (-1, -1), .45, LINE), ("VALIGN", (0, 0), (-1, -1), "TOP"), ("LEFTPADDING", (0, 0), (-1, -1), 6), ("RIGHTPADDING", (0, 0), (-1, -1), 6), ("TOPPADDING", (0, 0), (-1, -1), 5), ("BOTTOMPADDING", (0, 0), (-1, -1), 5), ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F7F6FA")])]))
                story.append(table)
                story.append(Spacer(1, 6))
            continue
        if line.startswith("- ") or re.match(r"\d+\. ", line):
            items = []
            while index < len(lines):
                cur = lines[index].strip()
                match = re.match(r"(?:- |\d+\. )(.*)", cur)
                if not match:
                    break
                items.append(ListItem(Paragraph(inline(match.group(1)), styles["BodyP24"]), leftIndent=9))
                index += 1
            story.append(ListFlowable(items, bulletType="bullet", leftIndent=14, bulletFontName="Segoe", bulletFontSize=7, bulletColor=PURPLE, spaceAfter=5))
            continue
        if line.startswith("> "):
            line = line[2:]
        story.append(Paragraph(inline(line), styles["BodyP24"]))
        index += 1
    return story


def main():
    OUT.mkdir(exist_ok=True)
    items = [
        ("01", ROOT / "docs/part-01-architecture.md", "P24_SWE_25-102A_Tolqinboyev_01.pdf"),
        ("02", ROOT / "docs/part-02-git-workflow.md", "P24_SWE_25-102A_Tolqinboyev_02.pdf"),
        ("03", ROOT / "docs/part-03-ci-demo.md", "P24_SWE_25-102A_Tolqinboyev_03.pdf"),
    ]
    for part, source, filename in items:
        doc = SimpleDocTemplate(str(OUT / filename), pagesize=A4, rightMargin=17 * mm, leftMargin=17 * mm, topMargin=16 * mm, bottomMargin=19 * mm, title=f"P24 topshiriq {part}", author="Tolqinboyev Xusan")
        story = parse_doc(source, part)
        doc.build(story, onFirstPage=decorate, onLaterPages=decorate)
        print(OUT / filename)


if __name__ == "__main__":
    main()
