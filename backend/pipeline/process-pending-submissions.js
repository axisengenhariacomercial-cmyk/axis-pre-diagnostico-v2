"use strict";
const { createGoogleSheetsClient } = require("./google-sheets-client");
const { createProcessingLockClient } = require("./processing-lock-client");
const { renderReportFromSheetRow } = require("./render-report");

async function processPendingSubmissions({
  readRows,
  lockClient,
  renderReport = renderReportFromSheetRow,
  outputDir
}) {
  if (typeof readRows !== "function" || !lockClient) throw new Error("Leitor da planilha e cliente de controle são obrigatórios.");
  const rows = await readRows();
  const results = [];
  for (let index = 0; index < rows.length; index += 1) {
    const row = rows[index];
    const submissionId = String(row[30] || "").trim();
    if (!submissionId) {
      results.push({ row: index + 2, status: "IGNORADA", reason: "Token ausente." });
      continue;
    }

    const state = await lockClient.get(submissionId);
    const status = state.record?.status || null;
    if (status !== "PENDENTE") {
      results.push({ row: index + 2, submissionId, status: status || "SEM_CONTROLE", skipped: true });
      continue;
    }

    const claimed = await lockClient.transition(submissionId, "PROCESSANDO");
    if (claimed.status !== "PROCESSANDO") {
      results.push({ row: index + 2, submissionId, status: claimed.status || "NAO_REIVINDICADA", skipped: true });
      continue;
    }

    try {
      const rendered = renderReport(row, { outputDir });
      const completed = await lockClient.transition(submissionId, "RELATORIO_GERADO");
      if (completed.status !== "RELATORIO_GERADO") throw new Error("Controle não confirmou a geração do relatório.");
      results.push({
        row: index + 2,
        submissionId,
        status: "RELATORIO_GERADO",
        reportStatus: rendered.payload?.report_status || "DRAFT_REQUIRES_EDITORIAL_REVIEW",
        pdf: rendered.path
      });
    } catch (error) {
      const reason = String(error && error.message || "Falha na geração do relatório.").slice(0, 450);
      try {
        await lockClient.transition(submissionId, "ERRO", {
          failureBeforeSend: true,
          reason: "Falha antes de qualquer envio: " + reason
        });
        results.push({ row: index + 2, submissionId, status: "ERRO", retryEligible: true, error: reason });
      } catch (stateError) {
        results.push({
          row: index + 2,
          submissionId,
          status: "REVISAO_NECESSARIA",
          error: reason,
          controlError: String(stateError && stateError.message || "Falha ao atualizar estado.").slice(0, 300)
        });
      }
    }
  }
  return results;
}

async function runFromEnvironment(env = process.env) {
  const sheets = createGoogleSheetsClient({
    serviceAccountJson: env.GOOGLE_SERVICE_ACCOUNT_JSON,
    spreadsheetId: env.GOOGLE_SHEETS_SPREADSHEET_ID,
    gid: env.GOOGLE_SHEETS_GID
  });
  const lockClient = createProcessingLockClient({
    endpoint: env.PROCESSING_CONTROL_ENDPOINT,
    token: env.PROCESSING_CONTROL_TOKEN
  });
  return processPendingSubmissions({
    readRows: () => sheets.readSubmissionRows(),
    lockClient,
    outputDir: env.AXIS_PDF_OUTPUT_DIR || "dist/axis-pdfs"
  });
}

if (require.main === module) {
  runFromEnvironment().then(results => {
    process.stdout.write(JSON.stringify({
      scanned: results.length,
      generated: results.filter(item => item.status === "RELATORIO_GERADO").length,
      failed: results.filter(item => item.status === "ERRO" || item.status === "REVISAO_NECESSARIA").length,
      skipped: results.filter(item => item.skipped || item.status === "IGNORADA").length,
      results
    }, null, 2) + "\n");
    if (results.some(item => item.status === "ERRO" || item.status === "REVISAO_NECESSARIA")) process.exitCode = 1;
  }).catch(error => {
    process.stderr.write("AXIS pipeline: " + String(error.message || error) + "\n");
    process.exitCode = 1;
  });
}

module.exports = { processPendingSubmissions, runFromEnvironment };
