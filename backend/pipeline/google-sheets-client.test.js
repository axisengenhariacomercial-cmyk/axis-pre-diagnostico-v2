"use strict";
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const { createGoogleSheetsClient } = require("./google-sheets-client");

(async () => {
  const { privateKey } = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });
  const account = {
    client_email: "axis-test@example.iam.gserviceaccount.com",
    private_key: privateKey.export({ type: "pkcs8", format: "pem" })
  };
  const calls = [];
  const fetchImpl = async (url, init = {}) => {
    calls.push({ url, init });
    if (url === "https://oauth2.googleapis.com/token") {
      return new Response(JSON.stringify({ access_token: "test-access-token", expires_in: 3600 }), { status: 200 });
    }
    if (url.includes("?fields=sheets.properties")) {
      assert.equal(init.headers.Authorization, "Bearer test-access-token");
      return new Response(JSON.stringify({ sheets: [{ properties: { sheetId: 123, title: "Respostas AXIS" } }] }), { status: 200 });
    }
    if (url.includes("/values/")) {
      return new Response(JSON.stringify({ values: [["nome", "empresa"], ["", ""]] }), { status: 200 });
    }
    throw new Error("URL inesperada: " + url);
  };
  const client = createGoogleSheetsClient({
    serviceAccountJson: account,
    spreadsheetId: "sheet-test-id",
    gid: "123",
    fetchImpl
  });
  const rows = await client.readSubmissionRows();
  assert.deepEqual(rows, [["nome", "empresa"]]);
  assert.equal(calls.length, 3);
  assert.ok(calls[1].url.includes("sheet-test-id"));
  assert.ok(decodeURIComponent(calls[2].url).includes("'Respostas AXIS'!A2:AE"));
  const assertion = new URLSearchParams(calls[0].init.body.toString()).get("assertion");
  const claims = JSON.parse(Buffer.from(assertion.split(".")[1], "base64url").toString("utf8"));
  assert.equal(claims.scope, "https://www.googleapis.com/auth/spreadsheets.readonly");
  process.stdout.write("google-sheets-client: autenticação somente leitura e leitura por GID aprovadas.\n");
})().catch(error => { process.stderr.write(error.stack + "\n"); process.exitCode = 1; });
