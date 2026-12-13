"use strict";
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { buildReportPayload } = require("./report-payload");
const { translateReport } = require("../ai/translation-client");

async function renderReportFromSheetRow(row, options = {}) {
  const python = options.python || process.env.PYTHON || "python";
  const outputDir = options.outputDir || path.resolve("dist/axis-pdfs");
  fs.mkdirSync(outputDir, { recursive: true });
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "axis-report-"));
  const payloadPath = path.join(tempDir, "payload.json");
  try {
    let payload = buildReportPayload(row);
    if (options.translate !== false) {
      const translator = options.translateReport || translateReport;
      payload = await translator(payload, options.translationOptions || {});
      if (payload.translation_status !== "VALIDATED" || !payload.translated_text) {
        throw new Error("Tradução executiva não validada; PDF não será gerado.");
      }
    }
    fs.writeFileSync(payloadPath, JSON.stringify(payload, null, 2), { encoding: "utf8", mode: 0o600 });
    const script = path.resolve(__dirname, "../reports/generate_three_page_report.py");
    const result = spawnSync(python, [script, payloadPath, "--out", outputDir], {
      encoding: "utf8", timeout: 30000
    });
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error("Falha ao gerar PDF AXIS: " + (result.stderr || result.stdout || "erro sem detalhes").trim());
    const generated = result.stdout.trim().split(/\r?\n/).filter(Boolean).at(-1);
    if (!generated || !fs.existsSync(generated)) throw new Error("O gerador terminou sem confirmar o arquivo PDF.");
    const signature = fs.readFileSync(generated).subarray(0, 5).toString("ascii");
    if (signature !== "%PDF-") throw new Error("O arquivo gerado não possui assinatura PDF válida.");
    return { path: generated, payload };
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

if (require.main === module) {
  const inputPath = process.argv[2], outputDir = process.argv[3];
  if (!inputPath) { process.stderr.write("Uso: node backend/pipeline/render-report.js <linha-planilha.json> [diretorio-saida]\n"); process.exit(2); }
  const row = JSON.parse(fs.readFileSync(inputPath, "utf8"));
  renderReportFromSheetRow(row, { outputDir }).then(result => process.stdout.write(JSON.stringify({
    pdf: result.path, maturity: result.payload.maturity, reliability: result.payload.reliability,
    report_status: result.payload.report_status, translation_status: result.payload.translation_status
  }, null, 2) + "\n")).catch(error => { process.stderr.write(error.message + "\n"); process.exitCode = 1; });
}
module.exports = { renderReportFromSheetRow };
