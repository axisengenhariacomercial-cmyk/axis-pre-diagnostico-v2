import json
import tempfile
import unittest
from pathlib import Path
from pypdf import PdfReader
from generate_three_page_report import make_pdf, validate

class ReportGeneratorTests(unittest.TestCase):
    def payload(self):
        return {
            "id": "REAL-020", "company": "AXIS TESTE DE INTEGRAÇÃO",
            "date": "11/12/2026", "maturity": "N1 — Estruturação",
            "reliability": "Média",
            "axes": [["Eixo 1", "Frágil"], ["Eixo 2", "Frágil"], ["Eixo 3", "Em desenvolvimento"]],
            "executive": "Leitura preliminar baseada nas respostas declaradas.",
            "attention": "Duas fragilidades foram identificadas pelo motor.",
            "directions": ["Validar processo.", "Examinar indicadores.", "Investigar equipe."],
            "validation": "Causas e impactos precisam ser validados.",
            "source_answers": {"q11":"Parcial", "q15":"Pontual", "q20":"Não"}
        }

    def test_requires_three_axes_and_priorities(self):
        data = self.payload()
        data["axes"] = data["axes"][:2]
        with self.assertRaises(ValueError):
            validate(data)

    def test_generates_exactly_three_pages(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = make_pdf(self.payload(), Path(tmp))
            reader = PdfReader(str(path))
            self.assertEqual(len(reader.pages), 3)
            text = "\n".join(page.extract_text() or "" for page in reader.pages)
            self.assertIn("AXIS", text)
            self.assertIn("EVIDÊNCIAS E LEITURA POR EIXO", text)
            self.assertIn("DIRECIONAMENTO PARA A INVESTIGAÇÃO", text)

if __name__ == "__main__":
    unittest.main()
