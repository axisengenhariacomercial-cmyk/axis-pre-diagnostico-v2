#!/usr/bin/env python3
"""Gera relatório AXIS V2 de três páginas a partir de um payload JSON.
Uso: python backend/reports/generate_three_page_report.py payload.json --out dist/axis-pdfs
"""
import argparse, json, re
from pathlib import Path
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak,
    KeepTogether
)

NAVY = HexColor("#0E233D")
GOLD = HexColor("#C5A059")
LIGHT = HexColor("#F0EAD6")
INK = HexColor("#121212")
GREY = HexColor("#596575")
PAGE_W, PAGE_H = A4

styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name="AXBrand3", fontName="Helvetica-Bold", fontSize=19, leading=22, textColor=NAVY))
styles.add(ParagraphStyle(name="AXKicker3", fontName="Helvetica", fontSize=7, leading=9, textColor=GREY, tracking=1.2))
styles.add(ParagraphStyle(name="AXTitle3", fontName="Helvetica-Bold", fontSize=16, leading=19, textColor=NAVY, spaceBefore=5, spaceAfter=5))
styles.add(ParagraphStyle(name="AXSubTitle3", fontName="Helvetica-Bold", fontSize=10, leading=13, textColor=NAVY, spaceBefore=9, spaceAfter=5))
styles.add(ParagraphStyle(name="AXBody3", fontName="Helvetica", fontSize=8.6, leading=12, textColor=INK, spaceAfter=6))
styles.add(ParagraphStyle(name="AXSmall3", fontName="Helvetica", fontSize=7.2, leading=9.5, textColor=GREY, spaceAfter=4))
styles.add(ParagraphStyle(name="AXCell3", fontName="Helvetica", fontSize=8, leading=10.5, textColor=INK))
styles.add(ParagraphStyle(name="AXCellBold3", fontName="Helvetica-Bold", fontSize=8, leading=10, textColor=NAVY))
styles.add(ParagraphStyle(name="AXWhite3", fontName="Helvetica-Bold", fontSize=7.5, leading=9, textColor=colors.white))
styles.add(ParagraphStyle(name="AXAxisHead3", fontName="Helvetica-Bold", fontSize=8.2, leading=9.5, textColor=NAVY, spaceBefore=3, spaceAfter=1))
styles.add(ParagraphStyle(name="AXAxisText3", fontName="Helvetica", fontSize=7.1, leading=8.6, textColor=INK, leftIndent=5, spaceAfter=2))
styles.add(ParagraphStyle(name="AXAxisQuestion3", fontName="Helvetica", fontSize=7.1, leading=8.6, textColor=INK, leftIndent=8, spaceAfter=1))


def p(value, style="AXBody3"):
    return Paragraph(escape(str(value or "")), styles[style])

def footer(canvas, doc):
    canvas.saveState()
    canvas.setStrokeColor(GOLD)
    canvas.setLineWidth(.7)
    canvas.line(18*mm, 16*mm, PAGE_W-18*mm, 16*mm)
    canvas.setFont("Helvetica-Bold", 6.5)
    canvas.setFillColor(NAVY)
    canvas.drawString(18*mm, 10.5*mm, "AXIS — ENGENHARIA COMERCIAL")
    canvas.setFont("Helvetica", 6.5)
    canvas.setFillColor(GREY)
    canvas.drawRightString(PAGE_W-18*mm, 10.5*mm, f"Pré-diagnóstico · {doc.page}/3")
    canvas.restoreState()

def validate(case):
    required = ["id", "company", "maturity", "reliability", "axes", "executive",
                "attention", "directions", "validation"]
    missing = [key for key in required if key not in case]
    if missing:
        raise ValueError("Campos obrigatórios ausentes: " + ", ".join(missing))
    if len(case["axes"]) != 3:
        raise ValueError("O relatório deve conter exatamente três eixos.")
    if len(case["directions"]) != 3:
        raise ValueError("O relatório deve conter exatamente três prioridades de investigação.")

def make_pdf(case, output_dir):
    validate(case)
    translated = case.get("translated_text") or {}
    if case.get("translation_status") == "VALIDATED":
        case = dict(case)
        case["executive"] = translated.get("executive_summary", case["executive"])
        case["attention"] = translated.get("main_attention_point", case["attention"])
        case["directions"] = translated.get("executive_direction", "").splitlines()
        case["validation"] = translated.get("conclusion", case["validation"])
        if len(case["directions"]) != 3:
            raise ValueError("A tradução executiva deve preservar exatamente três direcionamentos.")
    company_slug = re.sub(r"[^A-Za-z0-9]+", "-", case["company"]).strip("-") or "empresa"
    case_slug = re.sub(r"[^A-Za-z0-9_-]+", "-", str(case["id"]))
    path = output_dir / f"AXIS_Pre-Diagnostico_{case_slug}_{company_slug}.pdf"
    doc = SimpleDocTemplate(str(path), pagesize=A4, leftMargin=19*mm,
                            rightMargin=19*mm, topMargin=15*mm, bottomMargin=22*mm)
    story = []

    # PÁGINA 1 — leitura executiva
    story += [
        p("AXIS", "AXBrand3"), p("ENGENHARIA COMERCIAL · INTELIGÊNCIA DE OPERAÇÕES", "AXKicker3"),
        Spacer(1, 7*mm), p("PRÉ-DIAGNÓSTICO DA OPERAÇÃO COMERCIAL", "AXTitle3"),
        p(f"{case['company']} · Respondido em {case.get('date') or 'não informado'}", "AXSmall3"),
        p(" · ".join(x for x in [
            (case.get("profile_context") or {}).get("segment"),
            (case.get("profile_context") or {}).get("business_model"),
            ("Faturamento: " + (case.get("profile_context") or {}).get("revenue_range", "")) if (case.get("profile_context") or {}).get("revenue_range") else "",
            ("Equipe comercial: " + (case.get("profile_context") or {}).get("team_size", "")) if (case.get("profile_context") or {}).get("team_size") else ""
        ] if x), "AXSmall3"),
        p("LEITURA EXECUTIVA", "AXSubTitle3"), p(case["executive"])
    ]
    summary = [
        [p("MATURIDADE", "AXKicker3"), p("CONFIABILIDADE DAS RESPOSTAS", "AXKicker3")],
        [p(case["maturity"], "AXCellBold3"), p(case["reliability"], "AXCellBold3")]
    ]
    t = Table(summary, colWidths=[83*mm, 83*mm])
    t.setStyle(TableStyle([
        ("BACKGROUND",(0,0),(-1,-1),LIGHT), ("BOX",(0,0),(-1,-1),.6,GOLD),
        ("INNERGRID",(0,0),(-1,-1),.35,GOLD), ("VALIGN",(0,0),(-1,-1),"MIDDLE"),
        ("LEFTPADDING",(0,0),(-1,-1),8), ("RIGHTPADDING",(0,0),(-1,-1),8),
        ("TOPPADDING",(0,0),(-1,-1),7), ("BOTTOMPADDING",(0,0),(-1,-1),7)
    ]))
    story += [t, p("CLASSIFICAÇÃO DOS EIXOS", "AXSubTitle3")]
    axis_rows = [[p("EIXO", "AXWhite3"), p("LEITURA DO MOTOR", "AXWhite3")]]
    axis_rows += [[p(a, "AXCellBold3"), p(v, "AXCell3")] for a, v in case["axes"]]
    at = Table(axis_rows, colWidths=[83*mm,83*mm], repeatRows=1)
    at.setStyle(TableStyle([
        ("BACKGROUND",(0,0),(-1,0),NAVY), ("GRID",(0,0),(-1,-1),.35,colors.lightgrey),
        ("VALIGN",(0,0),(-1,-1),"TOP"), ("LEFTPADDING",(0,0),(-1,-1),7),
        ("RIGHTPADDING",(0,0),(-1,-1),7), ("TOPPADDING",(0,0),(-1,-1),6),
        ("BOTTOMPADDING",(0,0),(-1,-1),6)
    ]))
    story += [at, p("PRINCIPAL PONTO DE ATENÇÃO", "AXSubTitle3"), p(case["attention"]),
              p("Esta é uma leitura preliminar baseada nas respostas declaradas. Não representa auditoria nem comprovação independente da operação.", "AXSmall3"),
              PageBreak()]

    # PÁGINA 2 — evidências declaradas e interpretação
    story += [p("EVIDÊNCIAS E LEITURA POR EIXO", "AXTitle3"),
              p("As respostas abaixo são apresentadas como declarações do respondente. Elas não equivalem, isoladamente, a evidências documentais ou observação direta.", "AXSmall3")]
    answers = case.get("source_answers") or {}
    question_labels = [
        ("q11", "Processo comercial definido"),
        ("q15", "Acompanhamento das oportunidades"),
        ("q20", "Metodologia comercial"),
        ("q16", "Indicadores acompanhados"),
        ("q17", "Rotina de análise dos indicadores"),
        ("q18", "Clareza sobre etapas eficazes"),
        ("q19", "Confiança nos dados"),
        ("q21", "Distribuição dos resultados"),
        ("q22", "Desenvolvimento da equipe")
    ]
    evidence_rows = [[p("TEMA", "AXWhite3"), p("RESPOSTA DECLARADA", "AXWhite3")]]
    for key, label in question_labels:
        evidence_rows.append([p(label, "AXCellBold3"), p(answers.get(key) or "Não informado", "AXCell3")])
    et = Table(evidence_rows, colWidths=[53*mm,113*mm], repeatRows=1)
    et.setStyle(TableStyle([
        ("BACKGROUND",(0,0),(-1,0),NAVY), ("GRID",(0,0),(-1,-1),.35,colors.lightgrey),
        ("VALIGN",(0,0),(-1,-1),"TOP"), ("LEFTPADDING",(0,0),(-1,-1),6),
        ("RIGHTPADDING",(0,0),(-1,-1),6), ("TOPPADDING",(0,0),(-1,-1),5),
        ("BOTTOMPADDING",(0,0),(-1,-1),5)
    ]))
    story += [et, Spacer(1, 3*mm)]
    operation_analysis = translated.get("operation_analysis", "").strip() if case.get("translation_status") == "VALIDATED" else ""
    if operation_analysis:
        story.append(p("LEITURA DOS TRÊS EIXOS", "AXSubTitle3"))
        for line in operation_analysis.splitlines():
            line = line.strip()
            if not line:
                continue
            if line.startswith("Eixo "):
                story.append(p(line, "AXAxisHead3"))
            elif line.startswith("Perguntas para aprofundamento:"):
                story.append(p(line, "AXAxisQuestion3"))
            else:
                story.append(p(line, "AXAxisText3"))
    story += [
              p("COMO INTERPRETAR", "AXSubTitle3"),
              p("O motor AXIS V2 aplica regras determinísticas às respostas para classificar os três eixos e a maturidade. A classificação não deve ser confundida com uma conclusão sobre causas, desempenho financeiro ou impacto operacional comprovado."),
              p(f"Versão do motor: {case.get('engine_version') or (case.get('fixed_results') or {}).get('engine_version') or 'não informada'}.", "AXSmall3"),
              PageBreak()]

    # PÁGINA 3 — prioridades e limites da leitura
    story += [p("DIRECIONAMENTO PARA A INVESTIGAÇÃO", "AXTitle3")]
    context = case.get("strategic_context") or {}
    context_rows = []
    if context.get("challenges"):
        context_rows.append([p("DESAFIOS DECLARADOS", "AXCellBold3"), p("; ".join(context["challenges"]), "AXCell3")])
    if context.get("priority"):
        context_rows.append([p("PRIORIDADE ESCOLHIDA", "AXCellBold3"), p(context["priority"], "AXCell3")])
    if context.get("performance"):
        context_rows.append([p("DESEMPENHO X METAS", "AXCellBold3"), p(context["performance"], "AXCell3")])
    if context.get("ambition"):
        context_rows.append([p("AMBIÇÃO DECLARADA", "AXCellBold3"), p(context["ambition"], "AXCell3")])
    if context.get("channels"):
        context_rows.append([p("CANAIS DE OPORTUNIDADES", "AXCellBold3"), p("; ".join(context["channels"]), "AXCell3")])
    if context.get("conversion_perception") or context.get("loss_stage"):
        context_rows.append([p("CONVERSÃO / PERDA PERCEBIDA", "AXCellBold3"), p("Conversão: " + (context.get("conversion_perception") or "não informada") + " · Maior perda: " + (context.get("loss_stage") or "não informada"), "AXCell3")])
    if context.get("opportunity_system"):
        context_rows.append([p("REGISTRO DE OPORTUNIDADES", "AXCellBold3"), p(context["opportunity_system"], "AXCell3")])
    if context_rows:
        ct = Table(context_rows, colWidths=[42*mm,124*mm])
        ct.setStyle(TableStyle([
            ("BACKGROUND",(0,0),(0,-1),LIGHT), ("BOX",(0,0),(-1,-1),.35,colors.lightgrey),
            ("INNERGRID",(0,0),(-1,-1),.3,colors.lightgrey), ("VALIGN",(0,0),(-1,-1),"TOP"),
            ("LEFTPADDING",(0,0),(-1,-1),6), ("RIGHTPADDING",(0,0),(-1,-1),6),
            ("TOPPADDING",(0,0),(-1,-1),4), ("BOTTOMPADDING",(0,0),(-1,-1),4)
        ]))
        story += [p("CONTEXTO E PRIORIDADE DO RESPONDENTE", "AXSubTitle3"), ct, Spacer(1, 2*mm)]
    story.append(p("PRIORIDADES PARA A AUDITORIA COMERCIAL", "AXSubTitle3"))
    for idx, direction in enumerate(case["directions"], 1):
        story.append(KeepTogether([
            p(f"{idx:02d}  ·  {direction}", "AXBody3"),
            Spacer(1, 2*mm)
        ]))
    story += [p("O QUE PRECISA SER VALIDADO", "AXSubTitle3"), p(case["validation"]),
              p("CONCLUSÃO E PRÓXIMO PASSO", "AXSubTitle3"),
              p(translated.get("next_step", "").strip() if case.get("translation_status") == "VALIDATED" and translated.get("next_step", "").strip() else "O pré-diagnóstico organiza percepções e aponta onde aprofundar a análise. A auditoria completa deverá confrontar essas declarações com dados do funil, registros do CRM, rotinas, entrevistas e evidências de execução, antes de concluir causas, impactos e prioridades definitivas."),
              Spacer(1, 4*mm),
              p("IMPORTANTE", "AXSubTitle3"),
              p("Este documento é uma leitura preliminar produzida a partir das informações fornecidas pelo respondente. Não substitui uma auditoria comercial completa, não atesta a veracidade das respostas e não deve ser utilizado isoladamente como avaliação definitiva da empresa.", "AXSmall3")]
    doc.build(story, onFirstPage=footer, onLaterPages=footer)
    return path

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("payload", type=Path)
    parser.add_argument("--out", type=Path, default=Path("dist/axis-pdfs"))
    args = parser.parse_args()
    case = json.loads(args.payload.read_text(encoding="utf-8"))
    args.out.mkdir(parents=True, exist_ok=True)
    print(make_pdf(case, args.out))

if __name__ == "__main__":
    main()
