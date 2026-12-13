"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { createResendEmailClient, buildEmail } = require("./resend-email-client");

(async () => {
  const email = buildEmail({ recipient: "cliente@example.com", companyName: "<Empresa & Cia>" });
  assert.equal(email.to, "cliente@example.com");
  assert.match(email.html, /&lt;Empresa &amp; Cia&gt;/);
  assert.match(email.text, /https:\/\/wa\.me\/5521989831710/);
  assert.throws(() => buildEmail({ recipient: "email-invalido" }), /inválido/);

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "axis-resend-test-"));
  const pdfPath = path.join(dir, "report.pdf");
  fs.writeFileSync(pdfPath, Buffer.from("%PDF-1.4\nAXIS TEST\n"));
  let request;
  const client = createResendEmailClient({
    apiKey: "test-secret",
    fetch: async (url, init) => {
      request = { url, init, body: JSON.parse(init.body) };
      return { ok: true, json: async () => ({ id: "resend-test-id" }) };
    }
  });
  try {
    const sent = await client.sendReport({ recipient: "cliente@example.com", companyName: "Empresa Teste", pdfPath });
    assert.equal(sent.id, "resend-test-id");
    assert.equal(request.url, "https://api.resend.com/emails");
    assert.deepEqual(request.body.to, ["cliente@example.com"]);
    assert.deepEqual(request.body.cc, ["axisengenhariacomercial@gmail.com"]);
    assert.equal(request.body.reply_to, "axisengenhariacomercial@gmail.com");
    assert.equal(request.body.attachments[0].content, fs.readFileSync(pdfPath).toString("base64"));
    assert.match(request.body.html, /wa\.me\/5521989831710/);
    assert.equal(request.init.headers.Authorization, "Bearer test-secret");
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  process.stdout.write("resend-email-client: validação, cópia, reply-to e anexo aprovados.\n");
})().catch(error => { process.stderr.write(error.stack + "\n"); process.exitCode = 1; });
