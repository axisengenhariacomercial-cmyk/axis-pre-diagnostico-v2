"use strict";
const assert = require("node:assert/strict");

function makeContext() {
  const values = new Map();
  let tail = Promise.resolve();
  return {
    storage: { get: async k => values.get(k), put: async (k,v) => values.set(k,v) },
    blockConcurrencyWhile(fn) {
      const previous = tail;
      let release;
      tail = new Promise(resolve => { release = resolve; });
      return (async () => {
        await previous;
        try { return await fn(); } finally { release(); }
      })();
    }
  };
}
async function call(lock, body) {
  return lock.fetch(new Request("https://lock.internal/", { method: "POST", body: JSON.stringify(body) }));
}
async function json(lock, body) { return (await call(lock, body)).json(); }

(async () => {
  const { SubmissionLock } = await import("./submission-lock.mjs");
  const lock = new SubmissionLock(makeContext());

  const claims = await Promise.all(Array.from({ length: 20 }, () => call(lock, { action: "claim" })));
  const results = await Promise.all(claims.map(r => r.json()));
  assert.equal(results.filter(x => x.acquired).length, 1, "somente uma reivindicação deve vencer");
  assert.equal(results.filter(x => !x.acquired).length, 19);
  assert.equal((await json(lock, { action: "complete" })).status, "PENDENTE");
  assert.equal((await json(lock, { action: "claim" })).acquired, false);

  assert.equal((await json(lock, { action: "transition", nextStatus: "PROCESSANDO" })).status, "PROCESSANDO");
  assert.equal((await json(lock, { action: "transition", nextStatus: "RELATORIO_GERADO" })).status, "RELATORIO_GERADO");
  assert.equal((await json(lock, { action: "transition", nextStatus: "ENVIO_INICIADO" })).status, "ENVIO_INICIADO");
  assert.equal((await call(lock, { action: "transition", nextStatus: "ENVIADO", gmailMessageId: "legacy-id" })).status, 400, "envio exige ID Resend");
  assert.equal((await json(lock, { action: "transition", nextStatus: "ENVIADO", resendMessageId: "re_123", recipient: "cliente@example.com" })).status, "ENVIADO");
  assert.equal((await json(lock, { action: "transition", nextStatus: "PROCESSANDO" })).error, "Transição não permitida.");

  const retry = new SubmissionLock(makeContext());
  await json(retry, { action: "claim" });
  await json(retry, { action: "complete" });
  await json(retry, { action: "transition", nextStatus: "PROCESSANDO" });
  assert.equal((await json(retry, { action: "transition", nextStatus: "ERRO" })).error.includes("comprovada"), true);
  assert.equal((await json(retry, { action: "transition", nextStatus: "ERRO", failureBeforeSend: true })).status, "ERRO");
  assert.equal((await json(retry, { action: "transition", nextStatus: "PROCESSANDO" })).error.includes("autorização explícita"), true);
  assert.equal((await json(retry, { action: "transition", nextStatus: "PROCESSANDO", retryApproved: true })).status, "PROCESSANDO");

  const uncertain = new SubmissionLock(makeContext());
  await json(uncertain, { action: "claim" });
  await json(uncertain, { action: "complete" });
  await json(uncertain, { action: "transition", nextStatus: "PROCESSANDO" });
  await json(uncertain, { action: "transition", nextStatus: "RELATORIO_GERADO" });
  await json(uncertain, { action: "transition", nextStatus: "ENVIO_INICIADO" });
  assert.equal((await json(uncertain, { action: "transition", nextStatus: "REVISAO_MANUAL" })).error.includes("motivo"), true);
  assert.equal((await json(uncertain, { action: "transition", nextStatus: "REVISAO_MANUAL", reason: "Timeout após requisição Resend" })).status, "REVISAO_MANUAL");
  assert.equal((await json(uncertain, { action: "transition", nextStatus: "ENVIO_INICIADO" })).error, "Transição não permitida.");

  const other = new SubmissionLock(makeContext());
  assert.equal((await json(other, { action: "claim" })).acquired, true, "outro token tem estado independente");
  assert.equal((await json(other, { action: "review", reason: "Falha no registro" })).status, "REVISAO_MANUAL");
  assert.equal((await json(other, { action: "claim" })).acquired, false);

  process.stdout.write("submission-lock: concorrência, ciclo de processamento e bloqueios aprovados.\n");
})().catch(error => { process.stderr.write(error.stack + "\n"); process.exitCode = 1; });
