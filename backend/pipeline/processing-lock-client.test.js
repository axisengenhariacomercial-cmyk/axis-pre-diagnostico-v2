"use strict";
const assert = require("node:assert/strict");
const { createProcessingLockClient } = require("./processing-lock-client");

(async () => {
  const requests = [];
  const client = createProcessingLockClient({
    endpoint: "https://worker.example.workers.dev/",
    token: "unit-test-secret",
    fetchImpl: async (url, init) => {
      requests.push({ url, init });
      return new Response(JSON.stringify({ record: { status: "PENDENTE" } }), { status: 200 });
    }
  });

  const state = await client.get("submission-123456");
  assert.equal(state.record.status, "PENDENTE");
  assert.equal(requests[0].url, "https://worker.example.workers.dev/internal/processing");
  assert.equal(requests[0].init.headers.Authorization, "Bearer unit-test-secret");
  assert.deepEqual(JSON.parse(requests[0].init.body), { action: "get", submissionId: "submission-123456" });

  await client.transition("submission-123456", "PROCESSANDO");
  assert.deepEqual(JSON.parse(requests[1].init.body), {
    action: "transition", submissionId: "submission-123456", nextStatus: "PROCESSANDO"
  });

  const denied = createProcessingLockClient({
    endpoint: "https://worker.example.workers.dev",
    token: "x",
    fetchImpl: async () => new Response(JSON.stringify({ error: "Não autorizado." }), { status: 401 })
  });
  await assert.rejects(() => denied.get("submission-123456"), error => error.status === 401);

  assert.throws(() => createProcessingLockClient({ endpoint: "http://worker.example", token: "x" }), /HTTPS/);
  assert.throws(() => createProcessingLockClient({ endpoint: "https://worker.example" }), /Token/);
  process.stdout.write("processing-lock-client: integração autenticada e erros HTTP aprovados.\n");
})().catch(error => { process.stderr.write(error.stack + "\n"); process.exitCode = 1; });
