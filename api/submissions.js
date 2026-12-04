const { google } = require("googleapis");
const { HEADERS, toSheetRow, validatePayload } = require("./lib/sheets-mapping");

const SPREADSHEET_ID = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
const SHEET_ID = Number(process.env.GOOGLE_SHEETS_GID || "1488469812");

function json(res, status, body) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.status(status).json(body);
}

async function getSheetsClient() {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  if (!raw) throw new Error("GOOGLE_SERVICE_ACCOUNT_JSON não configurada.");
  let credentials;
  try { credentials = JSON.parse(raw); }
  catch { throw new Error("GOOGLE_SERVICE_ACCOUNT_JSON não contém JSON válido."); }
  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"]
  });
  return google.sheets({ version: "v4", auth });
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return json(res, 405, { ok: false, error: "Método não permitido." });
  }
  const validationError = validatePayload(req.body);
  if (validationError) return json(res, 400, { ok: false, error: validationError });
  if (!SPREADSHEET_ID) return json(res, 500, { ok: false, error: "GOOGLE_SHEETS_SPREADSHEET_ID não configurado." });
  if (!Number.isInteger(SHEET_ID)) return json(res, 500, { ok: false, error: "GOOGLE_SHEETS_GID inválido." });

  try {
    const sheets = await getSheetsClient();
    const metadata = await sheets.spreadsheets.get({
      spreadsheetId: SPREADSHEET_ID,
      fields: "sheets.properties(sheetId,title)"
    });
    const tab = (metadata.data.sheets || []).find(s => s.properties?.sheetId === SHEET_ID);
    if (!tab) throw new Error(`A aba com gid ${SHEET_ID} não foi encontrada na planilha configurada.`);
    const title = tab.properties.title.replace(/'/g, "''");
    const headerRange = "'" + title + "'!A1:AE1";
    const headerResult = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: headerRange
    });
    const actualHeaders = headerResult.data.values?.[0] || [];
    if (HEADERS.some((header, i) => actualHeaders[i] !== header)) {
      throw new Error("Os cabeçalhos da aba não correspondem ao mapeamento AXIS V2. Nenhuma resposta foi gravada.");
    }

    const token = req.body.submissionId && /^[a-zA-Z0-9-]{12,80}$/.test(req.body.submissionId)
      ? req.body.submissionId
      : require("crypto").randomUUID();
    const tokenRange = "'" + title + "'!AE2:AE";
    const existingTokens = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: tokenRange
    });
    const alreadySaved = (existingTokens.data.values || []).some(values => values[0] === token);
    if (alreadySaved) return json(res, 200, { ok: true, submissionId: token, duplicate: true });

    const submittedAt = new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" });
    const row = toSheetRow(req.body, { submittedAt, token });
    await sheets.spreadsheets.values.append({
      spreadsheetId: SPREADSHEET_ID,
      range: "'" + title + "'!A:AE",
      valueInputOption: "RAW",
      insertDataOption: "INSERT_ROWS",
      requestBody: { values: [row] }
    });
    return json(res, 200, { ok: true, submissionId: token });
  } catch (error) {
    console.error("AXIS submission error:", error);
    return json(res, 500, { ok: false, error: "Não foi possível registrar suas respostas. Tente novamente mais tarde." });
  }
};
