"use strict";
const assert = require("node:assert/strict");
const { TEXT_FIELDS } = require("./translation-contract");
const { buildTranslationSource, applyValidatedTranslation } = require("./translation-adapter");
const report = {
  id: "case-123456789012", company: "Empresa Exemplo",
  executive: "Leitura preliminar baseada nas respostas declaradas.",
  attention: "Aprofundar indicadores.",
  directions: ["Validar processo.", "Examinar indicadores.", "Investigar equipe."],
  validation: "Resultados fixos não podem ser alterados.",
  source_answers: { q11: "Processo parcial", q16: "Acompanha vendas" },
  fixed_results: { maturity: "N2", reliability: "Média", axes: { e1: "Em desenvolvimento" } }
};
const source = buildTranslationSource(report);
assert.equal(source.case_id, report.id);
assert.deepEqual(source.fixed_results, report.fixed_results);
assert.deepEqual(Object.keys(source.source_text).sort(), [...TEXT_FIELDS].sort());
const translated = {
  case_id: source.case_id, company: source.company, fixed_results: source.fixed_results,
  translated_text: Object.fromEntries(TEXT_FIELDS.map(field => [field, "Texto revisado fielmente: " + field]))
};
const applied = applyValidatedTranslation(report, translated);
assert.equal(applied.translation_status, "VALIDATED");
assert.equal(applied.fixed_results, report.fixed_results);
assert.equal(applied.translated_text.executive_summary, "Texto revisado fielmente: executive_summary");
const tampered = { ...translated, fixed_results: { ...source.fixed_results, maturity: "N4" } };
assert.throws(() => applyValidatedTranslation(report, tampered), /Tradução executiva rejeitada/);
assert.equal(report.translated_text, undefined);
console.log("Adaptador AXIS: payload convertido e tradução validada sem alterar resultados fixos.");
