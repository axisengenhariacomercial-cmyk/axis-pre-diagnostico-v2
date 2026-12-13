"use strict";
const assert = require("node:assert/strict");

(async () => {
  const { handleProcessingControl } = await import("./processing-control.mjs");
  const calls = [];
  const env = {
    PROCESSING_CONTROL_TOKEN: "test-control-secret",
    SUBMISSION_LOCK: {
      idFromName(token) { return token; },
      get(id) {
        return {
          async fetch(url, init) {
            calls.push({ id, body: JSON.parse(init.body) });
            return Response.json({ record: { status: "PENDENTE" } });
          }
        };
      }
    }
  };
  const request = (body, authorization = "Bearer test-control-secret", method = "POST") =>
    new Request("https://worker.test/internal/processing", {
      method,
      headers: { Authorization: authorization, "Content-Type": "application/json" },
      body: method === "POST" ? JSON.stringify(body) : undefined
    });

  let response = await handleProcessingControl(request({ action: "get", submissionId: "submission-123456" }), env);
  assert.equal(response.status, 200);
  assert.equal((await response.json()).record.status, "PENDENTE");
  assert.equal(calls.length, 1);

  response = await handleProcessingControl(request({ action: "get", submissionId: "submission-123456" }, "Bearer wrong"), env);
  assert.equal(response.status, 401);
  assert.equal(calls.length, 1, "requisição sem autenticação não pode acessar o Durable Object");

  response = await handleProcessingControl(request({ action: "claim", submissionId: "submission-123456" }), env);
  assert.equal(response.status, 400, "rota interna não pode reivindicar tokens");
  assert.equal(calls.length, 1);

  response = await handleProcessingControl(request({ action: "transition", submissionId: "submission-123456", nextStatus: "PROCESSANDO" }), env);
  assert.equal(response.status, 200);
  assert.equal(calls.length, 2);
  assert.equal(calls[1].body.nextStatus, "PROCESSANDO");

  response = await handleProcessingControl(request({ action: "get", submissionId: "x" }), env);
  assert.equal(response.status, 400);

  response = await handleProcessingControl(request({ action: "get", submissionId: "submission-123456" }, "Bearer test-control-secret", "GET"), env);
  assert.equal(response.status, 405);

  process.stdout.write("processing-control: autenticação, allowlist e acesso ao Durable Object aprovados.\n");
})().catch(error => { process.stderr.write(error.stack + "\n"); process.exitCode = 1; });
