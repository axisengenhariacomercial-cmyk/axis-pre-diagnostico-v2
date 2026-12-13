"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { buildTranslationSource, applyValidatedTranslation } = require("./translation-adapter");

const PROMPT_PATH = path.join(__dirname, "executive-translation-prompt.md");

function extractOutputText(data) {
  if (typeof data?.output_text === "string" && data.output_text.trim()) return data.output_text;
  const chunks = [];
  for (const item of data?.output || []) {
    for (const part of item?.content || []) {
      if (part?.type === "output_text" && typeof part.text === "string") chunks.push(part.text);
    }
  }
  if (!chunks.length) throw new Error("A API de IA não retornou texto de saída.");
  return chunks.join("\n");
}

async function translateReport(report, options = {}) {
  const apiKey = options.apiKey || process.env.OPENAI_API_KEY;
  const model = options.model || process.env.OPENAI_MODEL;
  if (!apiKey) throw new Error("OPENAI_API_KEY não configurada.");
  if (!model) throw new Error("OPENAI_MODEL não configurado.");
  const fetchImpl = options.fetch || globalThis.fetch;
  if (typeof fetchImpl !== "function") throw new Error("Recurso fetch indisponível.");
  const prompt = options.prompt || fs.readFileSync(PROMPT_PATH, "utf8");
  const source = buildTranslationSource(report);
  const response = await fetchImpl("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Authorization": "Bearer " + apiKey,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model,
      instructions: prompt,
      input: JSON.stringify(source),
      text: { format: { type: "json_object" } }
    })
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error("Falha na API de Tradução Executiva (" + response.status + "): " + detail.slice(0, 300));
  }
  const data = await response.json();
  let translated;
  try {
    translated = JSON.parse(extractOutputText(data));
  } catch (error) {
    throw new Error("A API retornou uma tradução fora do formato JSON esperado: " + error.message);
  }
  return applyValidatedTranslation(report, translated);
}

module.exports = { translateReport, extractOutputText };
