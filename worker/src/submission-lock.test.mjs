import assert from "node:assert/strict";
import { SubmissionLock } from "./submission-lock.mjs";

function makeLock() {
  const values = new Map();
  const ctx = {
    storage: {
      get: async key => values.get(key),
      put: async (key, value) => values.set(key, structuredClone(value))
    },
    blockConcurrencyWhile: fn => fn()
  };
  return new SubmissionLock(ctx);
}

const lock = makeLock();
const request = body => new Request("https://lock.internal/", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body)
});

for (let i = 0; i < 10; i += 1) {
  const response = await lock.fetch(request({ action: "rateLimit" }));
  assert.equal(response.status, 200, "first ten requests should be allowed");
  assert.equal((await response.json()).allowed, true);
}
const blocked = await lock.fetch(request({ action: "rateLimit" }));
assert.equal(blocked.status, 429, "eleventh request should be rate limited");
assert.ok((await blocked.json()).retryAfterSeconds > 0);

const claim = await lock.fetch(request({ action: "claim" }));
assert.equal(claim.status, 200);
assert.equal((await claim.json()).acquired, true);
const duplicate = await lock.fetch(request({ action: "claim" }));
assert.equal((await duplicate.json()).acquired, false);


const invoke = body => lock.fetch(request(body));
await invoke({ action: "complete" });
assert.equal((await (await invoke({ action: "transition", nextStatus: "PROCESSANDO" })).json()).status, "PROCESSANDO");
assert.equal((await (await invoke({ action: "transition", nextStatus: "RELATORIO_GERADO" })).json()).status, "RELATORIO_GERADO");
assert.equal((await (await invoke({ action: "transition", nextStatus: "ENVIO_INICIADO", recipient: "cliente@example.com" })).json()).status, "ENVIO_INICIADO");
const missingProviderId = await invoke({ action: "transition", nextStatus: "ENVIADO", gmailMessageId: "legacy-id" });
assert.equal(missingProviderId.status, 400, "Gmail message ID must not confirm Resend delivery");
const confirmed = await invoke({ action: "transition", nextStatus: "ENVIADO", resendMessageId: "re_123", recipient: "cliente@example.com" });
assert.equal(confirmed.status, 200);
const saved = await (await invoke({ action: "get" })).json();
assert.equal(saved.record.resend_message_id, "re_123");
assert.equal(saved.record.provider, "resend");
\nconsole.log("Worker Durable Object tests passed.");
