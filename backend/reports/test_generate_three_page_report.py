import json
import tempfile
import unittest
from pathlib import Path
from pypdf import PdfReader
from generate_three_page_report import make_pdf, validate


class ReportGeneratorTests(unittest.TestCase):
    def payload(self):
        return {
            "id": "REAL-020",
            "company": "AXIS TESTE DE INTEGRAÇÃO",
            "date": "11/12/2026",
            "profile_context": {
                "segment": "Consultoria",
                "business_model": "B2B",
                "revenue_range": "Acima de R$ 10 milhões até R$ 25 milhões",
                "team_size": "4 a 5 pessoas"
            },
            "maturity": "N2 — Em desenvolvimento",
            "reliability": "Média",
            "axes": [
                ["Eixo 1 — Processo comercial", "Frágil"],
                ["Eixo 2 — Indicadores e gestão", "Frágil"],
                ["Eixo 3 — Pessoas e sustentabilidade", "Em desenvolvimento"],
            ],
            "executive": "Leitura preliminar baseada nas respostas declaradas.",
            "attention": "O acompanhamento das oportunidades merece investigação, especialmente na etapa de follow-up.",
            "directions": [
                "Validar processo.",
                "Examinar indicadores.",
                "Investigar equipe.",
            ],
            "validation": "Causas e impactos precisam ser validados.",
            "source_answers": {"q11": "Parcial", "q15": "Pontual", "q20": "Não"},
            "strategic_context": {
                "challenges": ["Gerar oportunidades", "Aumentar previsibilidade"],
                "priority": "Aumentar previsibilidade",
                "performance": "Abaixo das metas",
                "ambition": "Ter uma operação previsível",
                "conversion_perception": "Boa",
                "loss_stage": "Follow-up",
                "channels": ["Indicação de clientes", "Parceiros / Canais", "Base de clientes"],
                "opportunity_system": "CRM / ERP"
            },
        }

    def test_requires_three_axes_and_priorities(self):
        data = self.payload()
        data["axes"] = data["axes"][:2]
        with self.assertRaises(ValueError):
            validate(data)

    def test_renders_validated_operation_analysis_and_next_step(self):
        data = self.payload()
        data["translation_status"] = "VALIDATED"
        data["translated_text"] = {
            "executive_summary": data["executive"],
            "operation_analysis": "Eixo 1 — Processo comercial: leitura editorial validada.\nEixo 2 — Indicadores: leitura editorial validada.\nEixo 3 — Pessoas: leitura editorial validada.",
            "main_attention_point": data["attention"],
            "executive_direction": "\n".join(data["directions"]),
            "conclusion": data["validation"],
            "next_step": "Próximo passo editorial validado para aprofundamento."
        }
        with tempfile.TemporaryDirectory() as tmp:
            path = make_pdf(data, Path(tmp))
            reader = PdfReader(str(path))
            self.assertEqual(len(reader.pages), 3)
            text = "\n".join(page.extract_text() or "" for page in reader.pages)
            self.assertIn("leitura editorial validada", text)
            self.assertIn("Próximo passo editorial validado para aprofundamento.", text)

    def test_generates_exactly_three_pages_and_preserves_motor_results(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = make_pdf(self.payload(), Path(tmp))
            reader = PdfReader(str(path))
            self.assertEqual(len(reader.pages), 3)
            text = "\n".join(page.extract_text() or "" for page in reader.pages)
            self.assertIn("AXIS", text)
            self.assertIn("LEITURA EXECUTIVA", text)
            self.assertIn("PONTOS OBSERVADOS NAS RESPOSTAS", text)
            self.assertNotIn("N2 — Em desenvolvimento", text)
            self.assertNotIn("Média", text)
            self.assertNotIn("Eixo 1 — Processo comercial", text)
            self.assertNotIn("Frágil", text)
            self.assertNotIn("confiabilidade", text.lower())
            self.assertIn("DIRECIONAMENTO PARA A INVESTIGAÇÃO", text)
            self.assertIn("Aumentar previsibilidade", text)
            self.assertIn("Abaixo das metas", text)
            self.assertIn("Ter uma operação previsível", text)
            self.assertIn("Consultoria", text)
            self.assertIn("Follow-up", text)
            self.assertIn("CRM / ERP", text)


if __name__ == "__main__":
    unittest.main()
