import tempfile
import unittest
from pathlib import Path
from pypdf import PdfReader
from generate_four_page_report import make_pdf


class FourPageTemplateTests(unittest.TestCase):
    def payload(self):
        return {
            "id": "REAL-022",
            "company": "RAFA TESTE",
            "date": "13/12/2026",
            "profile_context": {
                "segment": "Consultoria",
                "business_model": "B2B",
                "revenue_range": "R$ 10 mi a R$ 25 mi",
                "team_size": "4 a 5 pessoas"
            },
            "strategic_context": {
                "priority": "Aumentar previsibilidade comercial",
                "performance": "Frequentemente abaixo das metas"
            },
            # Campos internos permanecem no payload por compatibilidade,
            # mas nunca podem aparecer na versão entregue ao cliente.
            "maturity": "Inconclusiva — Inconclusiva",
            "reliability": "Baixa",
            "axes": [
                ["Eixo 1 — Processo comercial", "Atenção"],
                ["Eixo 2 — Indicadores e gestão", "Atenção"],
                ["Eixo 3 — Pessoas e sustentabilidade", "Atenção"]
            ],
            "executive": "Leitura executiva REAL-022 baseada nas respostas declaradas.",
            "attention": "A operação precisa explicar a diferença entre percepção de conversão e resultado.",
            "directions": [
                "Reconstruir a jornada das oportunidades e o follow-up.",
                "Validar dados, indicadores e cadência de análise.",
                "Investigar concentração e reprodução de práticas."
            ],
            "validation": "Causas e impactos dependem de validação.",
            "source_answers": {
                "q11": "Parcial", "q12": "Indicação; parceiros; base",
                "q13": "Boa", "q14": "Follow-up",
                "q15": "Não há processo estruturado",
                "q16": "Faturamento; oportunidades; ticket",
                "q17": "Sem rotina definida",
                "q18": "Não identifica etapas eficazes",
                "q19": "Confiança parcial", "q20": "Existe parcialmente",
                "q21": "Muito concentrado", "q22": "Desenvolvimento pontual"
            },
            "tensions": [
                {"title": "Conversão percebida versus resultado", "analysis": "Conversão é percebida como boa, mas as metas frequentemente não são atingidas. Validar volume e conversão por etapa."},
                {"title": "Follow-up sem estrutura", "analysis": "A etapa de perda é conhecida, mas falta processo estruturado. Validar responsáveis, próximos passos e prazos."},
                {"title": "Indicadores versus visibilidade", "analysis": "Há indicadores e sistema, mas não há rotina definida nem clareza sobre etapas eficazes."},
                {"title": "Concentração versus reprodução", "analysis": "Resultados dependem de poucos vendedores e o desenvolvimento é pontual. Validar distribuição e replicação."}
            ],
            "evidence_interpretations": ["A prioridade declarada é aumentar previsibilidade."],
            "investigation_questions": [
                "Como variam conversão por canal e etapa?",
                "Quem é responsável e qual próximo passo?",
                "Quais decisões recentes foram tomadas com indicadores?",
                "Como o resultado se distribui por vendedor?"
            ],
            "management_decision": "Aprofundar com dados, registros e evidências."
        }

    def test_real022_renders_four_pages_and_preserves_editorial_rules(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = make_pdf(self.payload(), Path(tmp))
            pages = PdfReader(str(path)).pages
            self.assertEqual(len(pages), 4)
            page_text = [page.extract_text() or "" for page in pages]
            full_text = "\n".join(page_text)

            for term in [
                "RAFA TESTE", "EVIDÊNCIAS DECLARADAS",
                "TENSÕES E PONTOS CEGOS A INVESTIGAR", "DECISÃO DE GESTÃO",
                "TEMA", "RESPOSTA DECLARADA"
            ]:
                self.assertIn(term, full_text)

            for forbidden in [
                "MATURIDADE", "CONFIABILIDADE DAS RESPOSTAS",
                "CLASSIFICAÇÃO DOS EIXOS", "Inconclusiva", "Baixa"
            ]:
                self.assertNotIn(forbidden, full_text)

            self.assertIn("Conversão percebida versus resultado", page_text[1])
            self.assertIn("Follow-up sem estrutura", page_text[1])
            self.assertIn("Indicadores versus visibilidade", page_text[2])
            self.assertIn("Concentração versus reprodução", page_text[2])
            self.assertIn("Como variam conversão por canal e etapa?", page_text[2])
            self.assertIn("Quem é responsável e qual próximo passo?", page_text[2])
            self.assertIn("Quais decisões recentes foram tomadas com indicadores?", page_text[2])
            self.assertIn("Como o resultado se distribui por vendedor?", page_text[3])


if __name__ == "__main__":
    unittest.main()
