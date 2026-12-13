"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { renderReportFromSheetRow } = require("./render-report");

const row = [
  "AXIS TESTE DE INTEGRAÇÃO", "AXIS TESTE DE INTEGRAÇÃO", "", "", "", "", "", "", "",
  "", "Existe parcialmente, mas não é seguido de forma consistente", "", "", "",
  "O acompanhamento acontece de forma pontual, quando necessário",
  "Faturamento / vendas, Número de oportunidades, Atividades comerciais / Reuniões",
  "São analisados apenas quando surge algum problema ou necessidade",
  "Não conseguimos identificar com clareza", "Confio pouco", "Não",
  "Relativamente distribuído, existe diferença de performance, mas o resultado é bem distribuído",
  "O desenvolvimento acontece de forma pontual ou quando surgem problemas de performance",
  "", "", "", "", "", "teste@example.com", "", "11/12/2026, 17:05:11",
  "8205ebf1-5aa2-4ce6-a702-e4074f04790d"
];
const outputDir = fs.mkdtempSync(path.join(os.tmpdir(), "axis-pdf-test-"));
(async () => {
  try {
    const result = await renderReportFromSheetRow(row, {
      outputDir,
      translateReport: async payload => ({
        ...payload,
        translation_status: "VALIDATED",
        translated_text: {
          executive_summary: payload.executive,
          operation_analysis: "Análise baseada nas respostas declaradas.",
          main_attention_point: payload.attention,
          executive_direction: payload.directions.join("\n"),
          conclusion: payload.validation,
          next_step: "Aprofundar a análise na auditoria comercial."
        }
      })
    });
    assert.equal(result.payload.maturity, "N2 — Em desenvolvimento");
    assert.equal(result.payload.report_status, "DRAFT_REQUIRES_EDITORIAL_REVIEW");
    assert.equal(result.payload.translation_status, "VALIDATED");
    assert.ok(fs.existsSync(result.path));
    assert.equal(fs.readFileSync(result.path).subarray(0, 5).toString("ascii"), "%PDF-");
    process.stdout.write("Integração motor → tradução validada → PDF: OK.\n");
  } finally { fs.rmSync(outputDir, { recursive: true, force: true }); }
})().catch(error => { process.stderr.write(error.stack + "\n"); process.exitCode = 1; });
