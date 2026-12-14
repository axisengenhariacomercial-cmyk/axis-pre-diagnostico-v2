"use strict";
const assert = require("node:assert/strict");
const { TEXT_FIELDS } = require("./translation-contract");
const { buildTranslationSource, applyValidatedTranslation } = require("./translation-adapter");
const report = {
  id: "case-123456789012", company: "Empresa Exemplo",
  executive: "Leitura preliminar baseada nas respostas declaradas.",
  attention: "Aprofundar indicadores.",
  directions: ["Validar processo.", "Examinar indicadores.", "Investigar equipe."],
  axis_analysis: [{ key: "e1", analysis: "O follow-up foi apontado como ponto de perda.", questions: ["Quem retoma a oportunidade?", "Em quanto tempo?"], confidence_note: "Leitura baseada nas respostas declaradas." }],
  validation: "Resultados fixos não podem ser alterados.",
  source_answers: { q11: "Processo parcial", q16: "Acompanha vendas" },
  fixed_results: { maturity: "N2", reliability: "Média", axes: { e1: "Em desenvolvimento" } }
};
const source = buildTranslationSource(report);
assert.equal(source.case_id, "AXIS-TRANSLATION");
assert.equal(source.company, "Empresa avaliada");
assert.deepEqual(source.fixed_results, report.fixed_results);
assert.deepEqual(Object.keys(source.source_text).sort(), [...TEXT_FIELDS].sort());
assert.match(source.source_text.operation_analysis, /O follow-up foi apontado como ponto de perda/);
assert.match(source.source_text.operation_analysis, /Quem retoma a oportunidade/);
assert.doesNotMatch(source.source_text.operation_analysis, /Eixo 1|Fragilidade|Em desenvolvimento|Leitura baseada nas respostas declaradas/);
assert.match(source.source_text.next_step, /não antecipa conclusões nem promete resultados/);
assert.equal(JSON.stringify(source).includes(report.id), false);
assert.equal(JSON.stringify(source).includes(report.company), false);
assert.equal(JSON.stringify(source).includes("Processo parcial"), false);
const translated = {
  case_id: source.case_id, company: source.company, fixed_results: source.fixed_results,
  translated_text: Object.fromEntries(TEXT_FIELDS.map(field => [field, field === "executive_direction" ? "Validar processo.\nExaminar indicadores.\nInvestigar equipe." : "Texto revisado fielmente: " + field]))
};
const applied = applyValidatedTranslation(report, translated);
assert.equal(applied.translation_status, "VALIDATED");
assert.equal(applied.fixed_results, report.fixed_results);
assert.equal(applied.translated_text.executive_summary, "Texto revisado fielmente: executive_summary");
const tampered = { ...translated, fixed_results: { ...source.fixed_results, maturity: "N4" } };
assert.throws(() => applyValidatedTranslation(report, tampered), /Tradução executiva rejeitada/);
assert.equal(report.translated_text, undefined);
console.log("Adaptador AXIS: dados minimizados e tradução validada sem alterar resultados fixos.");
