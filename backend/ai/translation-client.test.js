"use strict";
const assert = require("node:assert/strict");
const { translateReport } = require("./translation-client");

const report = {
  id: "case-1", company: "Empresa Teste", executive: "Resumo original",
  attention: "Ponto de atenção original", directions: ["Direção 1", "Direção 2", "Direção 3"],
  validation: "Limites originais", source_answers: { q1: "Resposta declarada" },
  fixed_results: { maturity: "Em desenvolvimento", reliability: "Alta", axes: { e1: "Atenção" } }
};
const translated = {
  case_id: "case-1", company: "Empresa Teste",
  fixed_results: report.fixed_results,
  translated_text: {
    executive_summary: "Resumo claro", operation_analysis: "Análise clara",
    main_attention_point: "Atenção clara", executive_direction: "Direções claras",
    conclusion: "Limites claros", next_step: "Próximo passo claro"
  }
};

async function run() {
  let request;
  const result = await translateReport(report, {
    apiKey: "test-key", model: "test-model", prompt: "Siga o contrato.",
    fetch: async (url, options) => {
      request = { url, options };
      return { ok: true, json: async () => ({ output_text: JSON.stringify(translated) }) };
    }
  });
  assert.equal(request.url, "https://api.openai.com/v1/responses");
  assert.equal(request.options.headers.Authorization, "Bearer test-key");
  assert.equal(result.translation_status, "VALIDATED");
  assert.equal(result.fixed_results, report.fixed_results);
  assert.equal(result.translated_text.executive_summary, "Resumo claro");

  await assert.rejects(() => translateReport(report, { model: "m", prompt: "p", fetch: async () => ({ ok: true, json: async () => ({ output_text: JSON.stringify({ ...translated, fixed_results: { maturity: "alterada" } }) }) }) }), /OPENAI_API_KEY/);
  await assert.rejects(() => translateReport(report, { apiKey: "k", model: "m", prompt: "p", fetch: async () => ({ ok: false, status: 401, text: async () => "unauthorized" }) }), /401/);
  process.stdout.write("translation-client.test.js: OK\n");
}
run().catch(error => { process.stderr.write(error.stack + "\n"); process.exitCode = 1; });
