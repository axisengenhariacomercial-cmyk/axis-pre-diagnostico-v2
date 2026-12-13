"use strict";
const crypto = require("node:crypto");

function base64url(value) {
  return Buffer.from(value).toString("base64").replace(/=/g, "").split("+").join("-").split("/").join("_");
}

function createGoogleSheetsClient({ serviceAccountJson, spreadsheetId, gid, fetchImpl = globalThis.fetch }) {
  if (!serviceAccountJson || !spreadsheetId || gid == null) {
    throw new Error("Credenciais e identificadores do Google Sheets são obrigatórios.");
  }
  const account = typeof serviceAccountJson === "string" ? JSON.parse(serviceAccountJson) : serviceAccountJson;
  if (!account.client_email || !account.private_key) throw new Error("Service Account Google inválida.");
  if (typeof fetchImpl !== "function") throw new Error("Implementação fetch indisponível.");
  let cachedToken = null;
  let tokenExpiresAt = 0;

  async function accessToken() {
    if (cachedToken && Date.now() < tokenExpiresAt - 60000) return cachedToken;
    const now = Math.floor(Date.now() / 1000);
    const header = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
    const claims = base64url(JSON.stringify({
      iss: account.client_email,
      scope: "https://www.googleapis.com/auth/spreadsheets.readonly",
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600
    }));
    const unsigned = header + "." + claims;
    const signature = crypto.createSign("RSA-SHA256").update(unsigned).sign(account.private_key);
    const assertion = unsigned + "." + base64url(signature);
    const response = await fetchImpl("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion
      })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.access_token) throw new Error("Falha na autenticação Google Sheets.");
    cachedToken = data.access_token;
    tokenExpiresAt = Date.now() + Number(data.expires_in || 3600) * 1000;
    return cachedToken;
  }

  async function googleGet(url) {
    const token = await accessToken();
    const response = await fetchImpl(url, { headers: { Authorization: "Bearer " + token } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error("Google Sheets API retornou HTTP " + response.status + ".");
    return data;
  }

  async function readSubmissionRows() {
    const base = "https://sheets.googleapis.com/v4/spreadsheets/" + encodeURIComponent(spreadsheetId);
    const metadata = await googleGet(base + "?fields=sheets.properties(sheetId,title)");
    const sheet = (metadata.sheets || []).find(item => Number(item.properties?.sheetId) === Number(gid));
    if (!sheet) throw new Error("Aba configurada não encontrada na planilha.");
    const range = "'" + String(sheet.properties.title).replace(/'/g, "''") + "'!A2:AE";
    const values = await googleGet(base + "/values/" + encodeURIComponent(range));
    return (values.values || []).filter(row => Array.isArray(row) && row.some(cell => String(cell || "").trim()));
  }

  return Object.freeze({ readSubmissionRows });
}

module.exports = { createGoogleSheetsClient };
