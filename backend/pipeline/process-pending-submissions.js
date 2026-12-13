"use strict";
const { createGoogleSheetsClient } = require("./google-sheets-client");
const { createProcessingLockClient } = require("./processing-lock-client");
const { createResendEmailClient } = require("./resend-email-client");
const { renderReportFromSheetRow } = require("./render-report");

async function processPendingSubmissions({ readRows, lockClient, emailClient, renderReport = renderReportFromSheetRow, outputDir }) {
  if (typeof readRows !== "function" || !lockClient || !emailClient) throw new Error("Leitor da planilha, controle de estado e cliente de e-mail são obrigatórios.");
  const rows = await readRows(), results = [];
  for (let index = 0; index < rows.length; index += 1) {
    const row = rows[index], submissionId = String(row[30] || "").trim();
    if (!submissionId) { results.push({ row: index + 2, status: "IGNORADA", reason: "Token ausente." }); continue; }
    const state = await lockClient.get(submissionId), status = state.record?.status || null;
    if (status !== "PENDENTE") { results.push({ row: index + 2, submissionId, status: status || "SEM_CONTROLE", skipped: true }); continue; }
    const claimed = await lockClient.transition(submissionId, "PROCESSANDO");
    if (claimed.status !== "PROCESSANDO") { results.push({ row: index + 2, submissionId, status: claimed.status || "NAO_REIVINDICADA", skipped: true }); continue; }
    let sendStarted = false;
    try {
      const rendered = await renderReport(row, { outputDir });
      if (!rendered?.path || rendered.payload?.translation_status !== "VALIDATED") throw new Error("Relatório sem tradução executiva validada.");
      if (rendered.payload?.report_status !== "EDITORIAL_TEMPLATE_APPROVED") throw new Error("Relatório não está associado ao modelo editorial aprovado.");
      const recipient = String(rendered.payload.respondent_email || "").trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) throw new Error("E-mail do destinatário ausente ou inválido.");
      const ready = await lockClient.transition(submissionId, "RELATORIO_GERADO");
      if (ready.status !== "RELATORIO_GERADO") throw new Error("Controle não confirmou a geração do relatório.");
      const started = await lockClient.transition(submissionId, "ENVIO_INICIADO", { recipient });
      if (started.status !== "ENVIO_INICIADO") throw new Error("Controle não confirmou o início do envio.");
      sendStarted = true;
      const sent = await emailClient.sendReport({ recipient, companyName: rendered.payload.company, pdfPath: rendered.path });
      if (!sent?.id) throw new Error("Resend não retornou identificador de envio.");
      const confirmed = await lockClient.transition(submissionId, "ENVIADO", { resendMessageId: sent.id, provider: "resend", recipient });
      if (confirmed.status !== "ENVIADO") throw new Error("Resend aceitou a mensagem, mas o controle não confirmou o estado ENVIADO.");
      results.push({ row: index + 2, submissionId, status: "ENVIADO", reportStatus: rendered.payload.report_status, translationStatus: rendered.payload.translation_status, providerMessageId: sent.id, recipient, pdf: rendered.path });
    } catch (error) {
      const reason = String(error?.message || "Falha no processamento.").slice(0, 450);
      if (sendStarted) {
        try {
          await lockClient.transition(submissionId, "REVISAO_MANUAL", { reason: "Resultado do envio Resend não confirmado; reconciliar antes de qualquer reenvio. " + reason });
          results.push({ row: index + 2, submissionId, status: "REVISAO_MANUAL", retryEligible: false, error: reason });
        } catch (stateError) {
          results.push({ row: index + 2, submissionId, status: "REVISAO_NECESSARIA", retryEligible: false, error: reason, controlError: String(stateError?.message || "Falha ao atualizar estado.").slice(0, 300) });
        }
      } else {
        try {
          await lockClient.transition(submissionId, "ERRO", { failureBeforeSend: true, reason: "Falha antes de qualquer chamada ao provedor: " + reason });
          results.push({ row: index + 2, submissionId, status: "ERRO", retryEligible: true, error: reason });
        } catch (stateError) {
          results.push({ row: index + 2, submissionId, status: "REVISAO_NECESSARIA", retryEligible: false, error: reason, controlError: String(stateError?.message || "Falha ao atualizar estado.").slice(0, 300) });
        }
      }
    }
  }
  return results;
}
async function runFromEnvironment(env = process.env) {
  const sheets = createGoogleSheetsClient({ serviceAccountJson: env.GOOGLE_SERVICE_ACCOUNT_JSON, spreadsheetId: env.GOOGLE_SHEETS_SPREADSHEET_ID, gid: env.GOOGLE_SHEETS_GID });
  const lockClient = createProcessingLockClient({ endpoint: env.PROCESSING_CONTROL_ENDPOINT, token: env.PROCESSING_CONTROL_TOKEN });
  const emailClient = createResendEmailClient({ apiKey: env.RESEND_API_KEY, from: env.RESEND_FROM_EMAIL, copyTo: env.RESEND_COPY_EMAIL, replyTo: env.REPLY_TO_EMAIL, whatsappUrl: env.WHATSAPP_URL });
  return processPendingSubmissions({ readRows: () => sheets.readSubmissionRows(), lockClient, emailClient, outputDir: env.AXIS_PDF_OUTPUT_DIR || "dist/axis-pdfs" });
}
if (require.main === module) {
  runFromEnvironment().then(results => {
    process.stdout.write(JSON.stringify({ scanned: results.length, sent: results.filter(x => x.status === "ENVIADO").length, failed: results.filter(x => ["ERRO", "REVISAO_NECESSARIA"].includes(x.status)).length, manualReview: results.filter(x => x.status === "REVISAO_MANUAL").length, skipped: results.filter(x => x.skipped || x.status === "IGNORADA").length, results }, null, 2) + "\n");
    if (results.some(x => ["ERRO", "REVISAO_NECESSARIA", "REVISAO_MANUAL"].includes(x.status))) process.exitCode = 1;
  }).catch(error => { process.stderr.write("AXIS pipeline: " + String(error.message || error) + "\n"); process.exitCode = 1; });
}
module.exports = { processPendingSubmissions, runFromEnvironment };
