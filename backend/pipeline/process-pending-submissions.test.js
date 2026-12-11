"use strict";
const assert = require("node:assert/strict");
const { processPendingSubmissions } = require("./process-pending-submissions");

(async () => {
  const rows = [
    Array(30).fill(""), // token is supplied in AE below
    Array(30).fill("")
  ];
  rows[0][30] = "pending-token-0001";
  rows[1][30] = "sent-token-000002";
  const states = new Map([
    ["pending-token-0001", { status: "PENDENTE" }],
    ["sent-token-000002", { status: "ENVIADO" }]
  ]);
  const transitions = [];
  const lockClient = {
    async get(id) { return { record: states.get(id) || null }; },
    async transition(id, next, metadata = {}) {
      transitions.push({ id, next, metadata });
      const record = { ...states.get(id), status: next };
      states.set(id, record);
      return record;
    }
  };
  const rendered = [];
  const results = await processPendingSubmissions({
    readRows: async () => rows,
    lockClient,
    renderReport: (row) => {
      rendered.push(row[30]);
      return { path: "/tmp/report.pdf", payload: { report_status: "DRAFT_REQUIRES_EDITORIAL_REVIEW" } };
    }
  });
  assert.equal(rendered.length, 1);
  assert.deepEqual(rendered, ["pending-token-0001"]);
  assert.equal(results[0].status, "RELATORIO_GERADO");
  assert.equal(results[0].reportStatus, "DRAFT_REQUIRES_EDITORIAL_REVIEW");
  assert.equal(results[1].status, "ENVIADO");
  assert.equal(results[1].skipped, true);
  assert.deepEqual(transitions.map(item => item.next), ["PROCESSANDO", "RELATORIO_GERADO"]);

  const failedState = new Map([["pending-token-0002", { status: "PENDENTE" }]]);
  const failedTransitions = [];
  const failed = await processPendingSubmissions({
    readRows: async () => { const row = Array(31).fill(""); row[30] = "pending-token-0002"; return [row]; },
    lockClient: {
      async get() { return { record: failedState.get("pending-token-0002") }; },
      async transition(id, next, metadata = {}) {
        failedTransitions.push({ next, metadata });
        if (next === "ERRO" && metadata.failureBeforeSend !== true) throw new Error("flag ausente");
        const state = { status: next, failure_before_send: metadata.failureBeforeSend === true };
        failedState.set(id, state);
        return state;
      }
    },
    renderReport: () => { throw new Error("PDF indisponível"); }
  });
  assert.equal(failed[0].status, "ERRO");
  assert.equal(failed[0].retryEligible, true);
  assert.equal(failedTransitions[1].next, "ERRO");
  assert.equal(failedTransitions[1].metadata.failureBeforeSend, true);

  process.stdout.write("process-pending-submissions: pendentes, duplicidades e falhas pré-envio aprovados.\n");
})().catch(error => { process.stderr.write(error.stack + "\n"); process.exitCode = 1; });
