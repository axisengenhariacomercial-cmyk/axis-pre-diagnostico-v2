"use strict";
const assert = require("node:assert/strict");


function makeContext() {
  const values = new Map();
  let tail = Promise.resolve();
  return {
    storage: { get: async k => values.get(k), put: async (k,v) => values.set(k,v) },
    // Model the Durable Object input gate: one event handler at a time,
    // including the asynchronous storage operations inside the handler.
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
(async () => {\n  const { SubmissionLock } = await import("./submission-lock.mjs");
  const lock = new SubmissionLock(makeContext());
  const claims = await Promise.all(Array.from({ length: 20 }, () => call(lock, { action: "claim" })));
  const results = await Promise.all(claims.map(r => r.json()));
  assert.equal(results.filter(x => x.acquired).length, 1, "somente uma reivindicação deve vencer");
  assert.equal(results.filter(x => !x.acquired).length, 19);
  assert.equal((await (await call(lock, { action: "complete" })).json()).status, "REGISTRADO");
  assert.equal((await (await call(lock, { action: "claim" })).json()).acquired, false, "token concluído não pode ser reivindicado novamente");

  const other = new SubmissionLock(makeContext());
  assert.equal((await (await call(other, { action: "claim" })).json()).acquired, true, "outro token tem estado independente");
  assert.equal((await (await call(other, { action: "review", reason: "timeout" })).json()).status, "REVISAO_MANUAL");
  assert.equal((await (await call(other, { action: "claim" })).json()).acquired, false);
  process.stdout.write("submission-lock: concorrência e estados aprovados.\n");
})().catch(error => { process.stderr.write(error.stack + "\n"); process.exitCode = 1; });
