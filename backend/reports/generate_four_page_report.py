#!/usr/bin/env python3
"""Gera o pré-diagnóstico AXIS no template executivo de quatro páginas."""
import argparse, json, re
from pathlib import Path
from xml.sax.saxutils import escape
from reportlab.lib import colors
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether

NAVY, GOLD = HexColor("#0E233D"), HexColor("#C5A059")
LIGHT, INK, GREY = HexColor("#F0EAD6"), HexColor("#121212"), HexColor("#596575")
W, H = A4
S = getSampleStyleSheet()
S.add(ParagraphStyle(name="Brand4", fontName="Helvetica-Bold", fontSize=20, leading=23, textColor=NAVY))
S.add(ParagraphStyle(name="Kicker4", fontName="Helvetica", fontSize=7, leading=9, textColor=GREY, tracking=1.1))
S.add(ParagraphStyle(name="Title4", fontName="Helvetica-Bold", fontSize=16, leading=19, textColor=NAVY, spaceAfter=6))
S.add(ParagraphStyle(name="Head4", fontName="Helvetica-Bold", fontSize=9.5, leading=12, textColor=NAVY, spaceBefore=8, spaceAfter=4))
S.add(ParagraphStyle(name="Body4", fontName="Helvetica", fontSize=8.2, leading=11, textColor=INK, spaceAfter=5))
S.add(ParagraphStyle(name="Small4", fontName="Helvetica", fontSize=7, leading=9, textColor=GREY, spaceAfter=4))
S.add(ParagraphStyle(name="Cell4", fontName="Helvetica", fontSize=7.5, leading=9.5, textColor=INK))
S.add(ParagraphStyle(name="CellBold4", fontName="Helvetica-Bold", fontSize=7.5, leading=9.5, textColor=NAVY))
S.add(ParagraphStyle(name="White4", fontName="Helvetica-Bold", fontSize=7, leading=8.5, textColor=colors.white))

def P(v, style="Body4"):
    return Paragraph(escape(str(v or "")).replace("\n", "<br/>"), S[style])

def footer(c, doc):
    c.saveState(); c.setStrokeColor(GOLD); c.setLineWidth(.7)
    c.line(18*mm, 16*mm, W-18*mm, 16*mm)
    c.setFont("Helvetica-Bold", 6.5); c.setFillColor(NAVY)
    c.drawString(18*mm, 10.5*mm, "AXIS — ENGENHARIA COMERCIAL")
    c.setFont("Helvetica", 6.5); c.setFillColor(GREY)
    c.drawRightString(W-18*mm, 10.5*mm, f"Pré-diagnóstico · {doc.page}/4")
    c.restoreState()

def table(rows, widths, header=True, padding=5):
    t=Table(rows,colWidths=widths,repeatRows=1 if header else 0)
    cmds=[("GRID",(0,0),(-1,-1),.35,colors.lightgrey),("VALIGN",(0,0),(-1,-1),"TOP"),
          ("LEFTPADDING",(0,0),(-1,-1),6),("RIGHTPADDING",(0,0),(-1,-1),6),
          ("TOPPADDING",(0,0),(-1,-1),padding),("BOTTOMPADDING",(0,0),(-1,-1),padding)]
    if header: cmds.append(("BACKGROUND",(0,0),(-1,0),NAVY))
    t.setStyle(TableStyle(cmds)); return t

def make_pdf(case, out):
    required=["id","company","executive","attention","directions"]
    missing=[x for x in required if x not in case]
    if missing: raise ValueError("Campos ausentes: "+", ".join(missing))
    if len(case["directions"]) != 3: raise ValueError("São necessárias três prioridades.")
    tr=case.get("translated_text") or {}
    if case.get("translation_status")=="VALIDATED":
        case=dict(case)
        case["executive"]=tr.get("executive_summary",case["executive"])
        case["attention"]=tr.get("main_attention_point",case["attention"])
        case["directions"]=tr.get("executive_direction","").splitlines()
        case["validation"]=tr.get("conclusion",case["validation"])
        if len(case["directions"]) != 3: raise ValueError("A tradução deve preservar três prioridades.")
    out.mkdir(parents=True,exist_ok=True)
    slug=re.sub(r"[^A-Za-z0-9_-]+","-",str(case["id"]))
    company=re.sub(r"[^A-Za-z0-9]+","-",case["company"]).strip("-") or "empresa"
    path=out/f"AXIS_Pre-Diagnostico_{slug}_{company}.pdf"
    doc=SimpleDocTemplate(str(path),pagesize=A4,leftMargin=19*mm,rightMargin=19*mm,topMargin=15*mm,bottomMargin=22*mm)
    story=[]
    profile=case.get("profile_context") or {}
    meta=" · ".join(x for x in [profile.get("segment"),profile.get("business_model"),
        ("Faturamento: "+profile.get("revenue_range","")) if profile.get("revenue_range") else "",
        ("Equipe: "+profile.get("team_size","")) if profile.get("team_size") else ""] if x)
    # PÁGINA 1 — leitura executiva
    story += [P("AXIS","Brand4"),P("ENGENHARIA COMERCIAL · INTELIGÊNCIA DE OPERAÇÕES","Kicker4"),Spacer(1,6*mm),
      P("PRÉ-DIAGNÓSTICO COMERCIAL","Title4"),P(f"{case['company']} · Respondido em {case.get('date') or 'não informado'}","Small4"),
      P(meta,"Small4"),P("LEITURA EXECUTIVA","Head4"),P(case["executive"])]
    declared=[[P("PRIORIDADE INFORMADA","Kicker4"),P("DESEMPENHO RELATADO","Kicker4")],
      [P(case.get("strategic_context",{}).get("priority") or "Não informado","CellBold4"),P(case.get("strategic_context",{}).get("performance") or "Não informado","CellBold4")]]
    st=Table(declared,colWidths=[83*mm,83*mm]); st.setStyle(TableStyle([
      ("BACKGROUND",(0,0),(-1,-1),LIGHT),("BOX",(0,0),(-1,-1),.6,GOLD),("INNERGRID",(0,0),(-1,-1),.35,GOLD),
      ("VALIGN",(0,0),(-1,-1),"MIDDLE"),("LEFTPADDING",(0,0),(-1,-1),8),("TOPPADDING",(0,0),(-1,-1),7),("BOTTOMPADDING",(0,0),(-1,-1),7)]))
    story += [st,P("PONTO CENTRAL DE GESTÃO","Head4"),P(case["attention"]),
      P("Leitura preliminar baseada nas respostas declaradas. Não representa auditoria nem comprovação independente da operação.","Small4"),PageBreak()]
    # PÁGINA 2 — evidências declaradas
    story += [P("EVIDÊNCIAS DECLARADAS","Title4"),P("As informações abaixo reproduzem declarações do respondente; não equivalem, isoladamente, a evidências documentais ou observação direta.","Small4")]
    a=case.get("source_answers") or {}
    labels=[("q11","Processo comercial"),("q12","Canais de aquisição"),("q13","Conversão percebida"),("q14","Principal etapa de perda"),
      ("q15","Acompanhamento das oportunidades"),("q16","Indicadores acompanhados"),("q17","Rotina de análise"),
      ("q18","Clareza sobre etapas eficazes"),("q19","Confiança nos dados"),("q20","Metodologia comercial"),
      ("q21","Distribuição dos resultados"),("q22","Desenvolvimento da equipe")]
    rows=[[P("TEMA","White4"),P("RESPOSTA DECLARADA","White4")]]
    for key,label in labels: rows.append([P(label,"CellBold4"),P(a.get(key) or "Não informado","Cell4")])
    story += [table(rows,[53*mm,113*mm],padding=4),P("LEITURA DAS DECLARAÇÕES","Head4")]
    for item in case.get("evidence_interpretations",[]):
        story.append(P(item))
    story += [P("TENSÕES PRIORITÁRIAS A INVESTIGAR","Head4")]
    tensions=case.get("tensions") or []
    for i,item in enumerate(tensions[:2],1):
        story.append(KeepTogether([P(f"{i:02d} · {item.get('title','Ponto de atenção')}","Head4"),P(item.get("analysis",""))]))
    story += [P("As respostas precisam ser confrontadas com registros, dados e evidências de execução antes de sustentar conclusões.","Small4"),PageBreak()]
    # PÁGINA 3 — tensões e investigação
    story += [P("TENSÕES E PONTOS CEGOS A INVESTIGAR","Title4")]
    tensions=case.get("tensions") or []
    if len(tensions) > 2:
        for i,item in enumerate(tensions[2:4],3):
            story.append(KeepTogether([P(f"{i:02d} · {item.get('title','Ponto de atenção')}","Head4"),P(item.get("analysis",""))]))
    elif not tensions:
        story.append(P(case["attention"]))
    story += [P("DIRECIONAMENTO — DA LEITURA À INVESTIGAÇÃO","Head4"),
      P("As prioridades abaixo indicam o que precisa ser confrontado com dados, registros, rotinas e evidências. Não representam causas comprovadas.")]
    for i,d in enumerate(case["directions"],1): story.append(P(f"{i:02d} · {d}"))
    questions=case.get("investigation_questions") or []
    if questions:
        story.append(P("PERGUNTAS PARA UMA INVESTIGAÇÃO MAIS PROFUNDA","Head4"))
        for i,q in enumerate(questions[:3],1): story.append(P(f"{i:02d} · {q}"))
    story.append(PageBreak())
    # PÁGINA 4 — decisão e limites
    story += [P("DECISÃO DE GESTÃO","Title4"),
      P(case.get("management_decision") or "Decidir se a operação deve aprofundar a análise com a AXIS, confrontando os pontos levantados com dados, registros, rotinas e evidências, ou se seguirá gerindo com base nas percepções disponíveis."),
      P("O QUE PRECISA SER VALIDADO","Head4"),P("As hipóteses e os pontos de atenção deste documento devem ser confrontados com dados históricos, registros do CRM, critérios comerciais, rotinas de gestão e distribuição dos resultados. Somente essa verificação permitirá confirmar causas, dimensionar impactos e definir prioridades definitivas."),
      P("PRÓXIMO PASSO","Head4"),P(tr.get("next_step") or case.get("next_step") or "Aprofundar a investigação comercial para transformar pontos cegos em evidências, prioridades e direcionamentos de gestão."),
      (P("QUESTÃO FINAL PARA A GESTÃO","Head4") if len(case.get("investigation_questions") or []) > 3 else Spacer(1,1)),
      (P("04 · "+case.get("investigation_questions",[])[3]) if len(case.get("investigation_questions") or []) > 3 else Spacer(1,1)),
      P("LIMITES DESTA LEITURA","Head4"),
      P("Este pré-diagnóstico organiza informações declaradas e hipóteses para investigação. Não comprova causas, impactos financeiros ou operacionais, não substitui uma auditoria comercial e não deve ser utilizado isoladamente como avaliação definitiva da empresa.","Small4")]
    doc.build(story,onFirstPage=footer,onLaterPages=footer)
    return path

def main():
    ap=argparse.ArgumentParser(); ap.add_argument("payload",type=Path); ap.add_argument("--out",type=Path,default=Path("dist/axis-pdfs"))
    args=ap.parse_args(); case=json.loads(args.payload.read_text(encoding="utf-8")); print(make_pdf(case,args.out))
if __name__=="__main__": main()
