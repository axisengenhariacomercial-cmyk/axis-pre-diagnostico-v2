#!/usr/bin/env python3
"""Gera PDFs do Pré-Diagnóstico AXIS a partir de um JSON de casos.
Requer: pip install reportlab
Uso: python backend/reports/generate_reports.py backend/reports/cases.json --out /tmp/axis-pdfs
"""
import argparse, json, re
from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.colors import HexColor
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle

NAVY, GOLD, LIGHT = HexColor("#0E233D"), HexColor("#C5A059"), HexColor("#F0EAD6")
GREY, INK = HexColor("#596575"), HexColor("#121212")
S = getSampleStyleSheet()
S.add(ParagraphStyle(name="AXBrand", fontName="Helvetica-Bold", fontSize=18, leading=21, textColor=NAVY))
S.add(ParagraphStyle(name="AXSub", fontName="Helvetica", fontSize=7.5, leading=9, textColor=GREY, tracking=1.3))
S.add(ParagraphStyle(name="AXTitle", fontName="Helvetica-Bold", fontSize=17, leading=21, textColor=NAVY, spaceBefore=8, spaceAfter=3))
S.add(ParagraphStyle(name="AXCompany", fontName="Helvetica", fontSize=10, leading=13, textColor=GREY, spaceAfter=10))
S.add(ParagraphStyle(name="AXHead", fontName="Helvetica-Bold", fontSize=9.5, leading=12, textColor=NAVY, spaceBefore=9, spaceAfter=5))
S.add(ParagraphStyle(name="AXBody", fontName="Helvetica", fontSize=8.4, leading=11.5, textColor=INK, spaceAfter=5))
S.add(ParagraphStyle(name="AXSmall", fontName="Helvetica", fontSize=7, leading=9, textColor=GREY))
S.add(ParagraphStyle(name="AXCell", fontName="Helvetica-Bold", fontSize=8, leading=10, textColor=NAVY))

def footer(canvas, doc):
    canvas.saveState()
    w, _ = A4
    canvas.setStrokeColor(GOLD); canvas.setLineWidth(.8)
    canvas.line(18*mm, 16*mm, w-18*mm, 16*mm)
    canvas.setFont("Helvetica-Bold", 6.5); canvas.setFillColor(NAVY)
    canvas.drawString(18*mm, 11*mm, "AXIS — ENGENHARIA COMERCIAL")
    canvas.setFont("Helvetica", 6.5); canvas.setFillColor(GREY)
    canvas.drawRightString(w-18*mm, 11*mm, f"Leitura preliminar · {doc.page}")
    canvas.restoreState()

def make_pdf(c, out):
    slug = re.sub(r"[^A-Za-z0-9]+", "-", c["company"]).strip("-")
    path = out / f"AXIS_Pre-Diagnostico_{c['id']}_{slug}.pdf"
    doc = SimpleDocTemplate(str(path), pagesize=A4, leftMargin=19*mm, rightMargin=19*mm,
                            topMargin=16*mm, bottomMargin=22*mm)
    story = [Paragraph("AXIS", S["AXBrand"]), Paragraph("ENGENHARIA COMERCIAL", S["AXSub"]),
             Spacer(1, 7*mm), Paragraph("PRÉ-DIAGNÓSTICO DA OPERAÇÃO COMERCIAL", S["AXTitle"]),
             Paragraph(f"{c['company']} · {c['id']} · Respondido em {c['date']}", S["AXCompany"]),
             Paragraph("LEITURA EXECUTIVA", S["AXHead"]), Paragraph(c["executive"], S["AXBody"])]
    rows = [[Paragraph("<b>MATURIDADE</b>", S["AXSmall"]), Paragraph("<b>CONFIABILIDADE</b>", S["AXSmall"])],
            [Paragraph(c["maturity"], S["AXCell"]), Paragraph(c["reliability"], S["AXCell"])]]
    t = Table(rows, colWidths=[83*mm, 83*mm])
    t.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,-1),LIGHT),("BOX",(0,0),(-1,-1),.5,GOLD),
                           ("INNERGRID",(0,0),(-1,-1),.3,GOLD),("VALIGN",(0,0),(-1,-1),"MIDDLE"),
                           ("LEFTPADDING",(0,0),(-1,-1),8),("TOPPADDING",(0,0),(-1,-1),6),
                           ("BOTTOMPADDING",(0,0),(-1,-1),6)]))
    story += [t, Paragraph("CLASSIFICAÇÃO DOS EIXOS", S["AXHead"])]
    ar = [[Paragraph("<b>EIXO</b>", S["AXSmall"]), Paragraph("<b>CLASSIFICAÇÃO</b>", S["AXSmall"])]]
    ar += [[Paragraph(a, S["AXCell"]), Paragraph(v, S["AXBody"])] for a, v in c["axes"]]
    at = Table(ar, colWidths=[83*mm,83*mm], repeatRows=1)
    at.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,0),NAVY),("TEXTCOLOR",(0,0),(-1,0),colors.white),
                            ("BOX",(0,0),(-1,-1),.4,colors.lightgrey),("INNERGRID",(0,0),(-1,-1),.3,colors.lightgrey),
                            ("VALIGN",(0,0),(-1,-1),"TOP"),("LEFTPADDING",(0,0),(-1,-1),7),
                            ("TOPPADDING",(0,0),(-1,-1),5),("BOTTOMPADDING",(0,0),(-1,-1),5)]))
    story += [at, Paragraph("01 · PRINCIPAL PONTO DE ATENÇÃO", S["AXHead"]),
              Paragraph(c["attention"], S["AXBody"]), Paragraph("02 · DIRECIONAMENTO EXECUTIVO", S["AXHead"])]
    for i, item in enumerate(c["directions"], 1):
        story.append(Paragraph(f"<b>{i}.</b> {item}", S["AXBody"]))
    story += [Paragraph("03 · O QUE PRECISA SER VALIDADO", S["AXHead"]),
              Paragraph(c["validation"], S["AXBody"]), Spacer(1, 3*mm),
              Paragraph("<b>Importante:</b> Leitura preliminar baseada nas respostas do respondente. As classificações refletem a interpretação do motor AXIS V2 sobre as evidências declaradas. Hipóteses e riscos dependem de investigação e validação; este material não substitui uma auditoria comercial completa.", S["AXSmall"])]
    doc.build(story, onFirstPage=footer, onLaterPages=footer)
    return path

def main():
    p = argparse.ArgumentParser()
    p.add_argument("cases", type=Path)
    p.add_argument("--out", type=Path, default=Path("dist/axis-pdfs"))
    args = p.parse_args()
    cases = json.loads(args.cases.read_text(encoding="utf-8"))
    args.out.mkdir(parents=True, exist_ok=True)
    for case in cases:
        print(make_pdf(case, args.out))

if __name__ == "__main__":
    main()
