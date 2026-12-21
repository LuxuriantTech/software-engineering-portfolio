"""Build the public English/French CVs and English motivation letter.

The generated PDFs deliberately omit a phone number, street address, financial
information, and application-specific identifiers. Both PDFs and the in-page reader use ``src/careerContent.json``.
"""

from __future__ import annotations

from pathlib import Path
from html import escape
import json

import reportlab
from reportlab.lib import colors
from reportlab.lib.enums import TA_RIGHT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase import pdfmetrics
from reportlab.platypus import (
    BaseDocTemplate,
    Frame,
    HRFlowable,
    KeepTogether,
    PageTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
)


ROOT = Path(__file__).resolve().parents[1]
OUTPUT_DIR = ROOT / "public" / "documents"
CONTENT = json.loads((ROOT / "src" / "careerContent.json").read_text(encoding="utf-8"))

INK = colors.HexColor("#171713")
PAPER = colors.HexColor("#F7F4EC")
ORANGE = colors.HexColor("#FF5B36")
COBALT = colors.HexColor("#3859FF")
MUTED = colors.HexColor("#5C5A54")
RULE = colors.HexColor("#CFC9BB")
ACCENT = colors.HexColor("#00675D")
SECONDARY = colors.HexColor("#415364")


def register_fonts() -> tuple[str, str]:
    """Use Arial when available and portable PDF core fonts otherwise."""

    fonts_dir = Path("C:/Windows/Fonts")
    regular = fonts_dir / "arial.ttf"
    bold = fonts_dir / "arialbd.ttf"
    if regular.exists() and bold.exists():
        pdfmetrics.registerFont(TTFont("PublicSans", str(regular)))
        pdfmetrics.registerFont(TTFont("PublicSans-Bold", str(bold)))
        return "PublicSans", "PublicSans-Bold"
    return "Helvetica", "Helvetica-Bold"


FONT, FONT_BOLD = register_fonts()


def register_cv_fonts() -> tuple[str, str]:
    """Embed Arial on Windows or WSL, with ReportLab's own fonts elsewhere."""
    for directory in (Path("C:/Windows/Fonts"), Path("/mnt/c/Windows/Fonts")):
        regular, bold = directory / "arial.ttf", directory / "arialbd.ttf"
        if regular.is_file() and bold.is_file():
            break
    else:
        directory = Path(reportlab.__file__).parent / "fonts"
        regular, bold = directory / "Vera.ttf", directory / "VeraBd.ttf"
    pdfmetrics.registerFont(TTFont("CvSans", str(regular)))
    pdfmetrics.registerFont(TTFont("CvSans-Bold", str(bold)))
    return "CvSans", "CvSans-Bold"


CV_FONT, CV_BOLD = register_cv_fonts()


def styles():
    base = getSampleStyleSheet()
    return {
        "name": ParagraphStyle(
            "Name",
            parent=base["Normal"],
            fontName=FONT_BOLD,
            fontSize=24,
            leading=25,
            textColor=INK,
            spaceAfter=2 * mm,
        ),
        "role": ParagraphStyle(
            "Role",
            parent=base["Normal"],
            fontName=FONT,
            fontSize=10.2,
            leading=13,
            textColor=INK,
        ),
        "contact": ParagraphStyle(
            "Contact",
            parent=base["Normal"],
            fontName=FONT,
            fontSize=7.8,
            leading=10,
            textColor=MUTED,
            alignment=TA_RIGHT,
        ),
        "cv_name": ParagraphStyle(
            "CVName", fontName=CV_BOLD, fontSize=24, leading=27,
            textColor=INK, spaceAfter=5,
        ),
        "cv_role": ParagraphStyle(
            "CVRole", fontName=CV_BOLD, fontSize=12.4, leading=16,
            textColor=ACCENT, spaceAfter=5,
        ),
        "cv_contact": ParagraphStyle(
            "CVContact", fontName=CV_FONT, fontSize=9.4, leading=13, textColor=SECONDARY,
        ),
        "section": ParagraphStyle(
            "Section", fontName=CV_BOLD, fontSize=10.4, leading=13,
            textColor=ACCENT, spaceBefore=13, spaceAfter=5,
            textTransform="uppercase", keepWithNext=True,
        ),
        "body": ParagraphStyle(
            "Body", fontName=CV_FONT, fontSize=10.3, leading=14.1, textColor=INK,
        ),
        "item_title": ParagraphStyle(
            "ItemTitle", fontName=CV_BOLD, fontSize=11, leading=14,
            textColor=INK, spaceBefore=8, spaceAfter=2,
        ),
        "item_meta": ParagraphStyle(
            "ItemMeta", fontName=CV_FONT, fontSize=9.6, leading=13,
            textColor=SECONDARY, spaceAfter=1,
        ),
        "letter_body": ParagraphStyle(
            "LetterBody",
            parent=base["Normal"],
            fontName=FONT,
            fontSize=10,
            leading=15.2,
            textColor=INK,
            spaceAfter=4.1 * mm,
        ),
        "letter_meta": ParagraphStyle(
            "LetterMeta",
            parent=base["Normal"],
            fontName=FONT,
            fontSize=8.4,
            leading=11,
            textColor=MUTED,
            alignment=TA_RIGHT,
        ),
    }


S = styles()


def p(text: str, style: str = "body") -> Paragraph:
    return Paragraph(text, S[style])


def rule() -> Table:
    table = Table([[""]], colWidths=[174 * mm], rowHeights=[0.35 * mm])
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), INK),
                ("LEFTPADDING", (0, 0), (-1, -1), 0),
                ("RIGHTPADDING", (0, 0), (-1, -1), 0),
            ]
        )
    )
    return table


def document(path: Path, title: str, subject: str, story: list, footer: str | None = None) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    doc = BaseDocTemplate(
        str(path),
        pagesize=A4,
        leftMargin=18 * mm,
        rightMargin=18 * mm,
        topMargin=15 * mm,
        bottomMargin=14 * mm,
        title=title,
        author="Ardian Mehaj",
        subject=subject,
        creator="",
        producer="",
        invariant=1,
    )
    frame = Frame(
        doc.leftMargin,
        doc.bottomMargin,
        doc.width,
        doc.height,
        leftPadding=0,
        rightPadding=0,
        topPadding=0,
        bottomPadding=0,
    )

    def decorate(canvas, _doc):
        canvas.saveState()
        canvas.setFillColor(PAPER)
        canvas.rect(0, 0, A4[0], A4[1], stroke=0, fill=1)
        canvas.setFillColor(ORANGE)
        canvas.rect(0, A4[1] - 5 * mm, 64 * mm, 5 * mm, stroke=0, fill=1)
        canvas.setFillColor(COBALT)
        canvas.rect(64 * mm, A4[1] - 5 * mm, 14 * mm, 5 * mm, stroke=0, fill=1)
        if footer:
            canvas.setStrokeColor(RULE)
            canvas.line(18 * mm, 12 * mm, A4[0] - 18 * mm, 12 * mm)
            canvas.setFillColor(MUTED)
            canvas.setFont(FONT, 7)
            canvas.drawString(18 * mm, 8 * mm, footer)
            canvas.drawRightString(A4[0] - 18 * mm, 8 * mm, "Public portfolio edition · 2026")
        canvas.restoreState()

    if footer is None:
        template = PageTemplate(id="cv", frames=[frame])
    else:
        template = PageTemplate(id="page", frames=[frame], onPage=decorate)
    doc.addPageTemplates([template])
    doc.build(story)


def header(role="", location="Brussels, Belgium"):
    contact = (escape(location) + '<br/>'
        '<link href="mailto:mehajardian@gmail.com">mehajardian@gmail.com</link><br/>'
        '<link href="https://github.com/LuxuriantTech">github.com/LuxuriantTech</link><br/>'
        '<link href="https://www.linkedin.com/in/ardian-mehaj-572b5a3b0/">LinkedIn / Ardian Mehaj</link><br/>'
        '<link href="https://ardianmehaj.dev/">Portfolio</link>')
    table = Table([[p("ARDIAN MEHAJ", "name"), p(contact, "contact")],
        [p(escape(role), "role"), ""]], colWidths=[112 * mm, 62 * mm])
    table.setStyle(TableStyle([
        ("VALIGN", (0,0),(-1,-1),"TOP"), ("SPAN",(1,0),(1,1)),
        ("LEFTPADDING",(0,0),(-1,-1),0), ("RIGHTPADDING",(0,0),(-1,-1),0),
        ("TOPPADDING",(0,0),(-1,-1),0), ("BOTTOMPADDING",(0,0),(-1,-1),0)]))
    return table


def linked(url: str, text: str) -> str:
    return (
        f'<link href="{escape(url, quote=True)}" color="{ACCENT.hexval()}">'
        f'<u>{escape(text)}</u></link>'
    )


def item(entry, *, education=False):
    title = escape(entry["name"])
    if entry.get("url") and not entry.get("demoUrl"):
        title = linked(entry["url"], entry["name"])
    meta = escape(entry["meta"])
    if not education:
        title += f' <font name="{CV_FONT}" size="9.6" color="{SECONDARY.hexval()}"> · {meta}</font>'
    if entry.get("demoUrl"):
        code = linked(entry["url"], "Code")
        demo = linked(entry["demoUrl"], entry["demoLabel"])
        title += f' <font name="{CV_FONT}" size="9.6"> · {code} · {demo}</font>'
    lines = [p(title, "item_title")]
    if education:
        lines.append(p(meta, "item_meta"))
    lines.append(p(escape(entry["detail"])))
    return KeepTogether(lines)


def cv_header(role: str, location: str) -> list:
    contact = " &nbsp;|&nbsp; ".join([
        escape(location),
        linked("mailto:mehajardian@gmail.com", "mehajardian@gmail.com"),
        linked("https://ardianmehaj.dev/", "ardianmehaj.dev"),
        linked("https://github.com/LuxuriantTech", "GitHub"),
        linked("https://www.linkedin.com/in/ardian-mehaj-572b5a3b0/", "LinkedIn"),
    ])
    return [
        p("Ardian Mehaj", "cv_name"), p(escape(role), "cv_role"), p(contact, "cv_contact"),
        HRFlowable(width="100%", thickness=1, color=ACCENT, spaceBefore=9, spaceAfter=10),
    ]


def build_cv(language="en") -> Path:
    is_french = language == "fr"
    cv = CONTENT["cv_fr" if is_french else "cv"]
    projects, tools, experience, education, certificates, languages = (
        ("Projets sélectionnés", "Compétences techniques", "Expérience", "Formation",
         "Certificats", "Langues et disponibilité")
        if is_french
        else ("Selected projects", "Technical skills", "Experience", "Education",
              "Certificates", "Languages and availability")
    )
    story = [*cv_header(cv["role"], cv["location"]), p(escape(cv["profile"]))]
    story.append(p(projects, "section"))
    story.extend(item(entry) for entry in cv["projects"])
    story.extend([p(tools, "section"), p(escape(cv["tools"]))])
    story.append(p(experience, "section"))
    story.extend(item(entry) for entry in cv["experience"])
    story.append(p(education, "section"))
    story.extend(item(entry, education=True) for entry in cv["education"])
    story.append(p(certificates, "section"))
    certificates_by_id = {entry["id"]: entry for entry in CONTENT["certificates"]}
    for credential_id in CONTENT["cvCertificateIds"]:
        certificate = certificates_by_id[credential_id]
        story.append(p(linked(certificate["url"], certificate["title"])))
    story.extend([
        p(languages, "section"), p(escape(cv["languages"])), p(escape(cv["availability"])),
    ])
    path = OUTPUT_DIR / f"Ardian_Mehaj_Public_CV_{language.upper()}.pdf"
    document(path, "Ardian Mehaj - CV " + language.upper(), cv["role"], story)
    return path


def build_letter() -> Path:
    letter = CONTENT["letter"]
    story=[header("Junior software developer"), Spacer(1, 5*mm), rule(), Spacer(1,12*mm), p(escape(letter["subject"]),"role"),
        Spacer(1,8*mm), p(escape(letter["salutation"]),"letter_body")]
    story.extend(p(escape(text),"letter_body") for text in letter["paragraphs"])
    story += [Spacer(1,2*mm), p(escape(letter["closing"]),"letter_body"), p("<b>Ardian Mehaj</b>","letter_body")]
    path=OUTPUT_DIR / "Ardian_Mehaj_General_Motivation_Letter_EN.pdf"
    document(path,"Ardian Mehaj - General Motivation Letter","Open application for junior software, backend, and applied AI roles",story,"ARDIAN MEHAJ · MOTIVATION LETTER")
    return path


if __name__ == "__main__":
    for generated_path in (build_cv(), build_cv("fr"), build_letter()):
        print(generated_path)
