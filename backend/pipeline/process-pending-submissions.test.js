"use strict";
const assert = require("node:assert/strict");
const { processPendingSubmissions, parseProcessingStart } = require("./process-pending-submissions");

function fakeLock(initial) {
  const states = new Map(Object.entries(initial).map(([id, value]) => [id, typeof value === "string" ? { status: value, created_at: "2026-12-14T00:00:00.000Z" } : { ...value }]));
  const transitions = [];
  return {
    states, transitions,
    async get(id) { return { record: states.get(id) || null }; },
    async transition(id, next, metadata = {}) {
      transitions.push({ id, next, metadata });
      const current = states.get(id) || {};
      if (current.status === "ENVIO_INICIADO" && next === "ENVIADO" && !metadata.resendMessageId) throw new Error("resendMessageId ausente");
      const record = { ...current, ...metadata, status: next };
      states.set(id, record);
      return record;
    }
  };
}
const makeRow = id => { const row = Array(31).fill(""); row[27] = "cliente@example.com"; row[30] = id; return row; };
const payload = { respondent_email: "cliente@example.com", company: "Empresa Teste", report_status: "EDITORIAL_TEMPLATE_APPROVED", translation_status: "VALIDATED" };
const cutoff = "2026-12-13T22:00:00Z";

(async () => {
  assert.throws(() => parseProcessingStart(""), /PROCESSING_STARTS_AT/);
  assert.throws(() => parseProcessingStart("13/12/2026"), /ISO 8601 UTC/);

  const lock = fakeLock({
    "pending-token-0001": "PENDENTE",
    "sent-token-000002": "ENVIADO",
    "old-token-0000003": { status: "PENDENTE", created_at: "2026-12-13T21:59:59.000Z" }
  });
  const sentCalls = [];
  const results = await processPendingSubmissions({
    readRows: async () => [makeRow("pending-token-0001"), makeRow("sent-token-000002"), makeRow("old-token-0000003")],
    lockClient: lock,
    renderReport: async () => ({ path: "/tmp/report.pdf", payload }),
    emailClient: { async sendReport(args) { sentCalls.push(args); return { id: "re_123" }; } },
    processingStartsAt: cutoff
  });
  assert.equal(results[0].status, "ENVIADO");
  assert.equal(results[0].providerMessageId, "re_123");
  assert.equal(results[1].status, "ENVIADO");
  assert.equal(results[1].skipped, true);
  assert.equal(results[2].status, "FORA_DA_JANELA_AUTOMATICA");
  assert.equal(results[2].skipped, true);
  assert.equal(sentCalls.length, 1);
  assert.deepEqual(lock.transitions.map(x => x.next), ["PROCESSANDO", "RELATORIO_GERADO", "ENVIO_INICIADO", "ENVIADO"]);
  assert.equal(lock.states.get("pending-token-0001").resendMessageId, "re_123");

  const ambiguousLock = fakeLock({ "pending-token-0003": "PENDENTE" });
  const ambiguous = await processPendingSubmissions({
    readRows: async () => [makeRow("pending-token-0003")],
    lockClient: ambiguousLock,
    renderReport: async () => ({ path: "/tmp/report.pdf", payload }),
    emailClient: { async sendReport() { throw new Error("timeout após POST"); } },
    processingStartsAt: cutoff
  });
  assert.equal(ambiguous[0].status, "REVISAO_MANUAL");
  assert.equal(ambiguous[0].retryEligible, false);
  assert.deepEqual(ambiguousLock.transitions.map(x => x.next), ["PROCESSANDO", "RELATORIO_GERADO", "ENVIO_INICIADO", "REVISAO_MANUAL"]);

  const failedLock = fakeLock({ "pending-token-0004": "PENDENTE" });
  const failed = await processPendingSubmissions({
    readRows: async () => [makeRow("pending-token-0004")],
    lockClient: failedLock,
    renderReport: async () => { throw new Error("PDF indisponível"); },
    emailClient: { async sendReport() { throw new Error("não deveria enviar"); } },
    processingStartsAt: cutoff
  });
  assert.equal(failed[0].status, "ERRO");
  assert.equal(failed[0].retryEligible, true);
  assert.deepEqual(failedLock.transitions.map(x => x.next), ["PROCESSANDO", "ERRO"]);

  const invalidLock = fakeLock({ "pending-token-0005": "PENDENTE" });
  const invalid = await processPendingSubmissions({
    readRows: async () => [makeRow("pending-token-0005")],
    lockClient: invalidLock,
    renderReport: async () => ({ path: "/tmp/report.pdf", payload: { ...payload, translation_status: "FAILED" } }),
    emailClient: { async sendReport() { throw new Error("não deveria enviar"); } },
    processingStartsAt: cutoff
  });
  assert.equal(invalid[0].status, "ERRO");
  assert.equal(invalidLock.transitions.some(x => x.next === "ENVIO_INICIADO"), false);
  process.stdout.write("process-pending-submissions: janela de novas submissões, duplicidade, falha pré-envio e timeout ambíguo aprovados.\n");
})().catch(error => { process.stderr.write(error.stack + "\n"); process.exitCode = 1; });
