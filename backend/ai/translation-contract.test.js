"use strict";
const assert = require("node:assert/strict");
const { validateTranslation, TEXT_FIELDS } = require("./translation-contract");

const source = {
  case_id: "REAL-014",
  company: "Jotajá",
  fixed_results: { maturity: "N2", reliability: "Média", axes: { e1: "Em desenvolvimento", e2: "Frágil", e3: "Fragilidade relevante" } },
  source_text: {}
};
const translatedText = Object.fromEntries(TEXT_FIELDS.map(k => [k, k === "executive_direction" ? "Direção 1.\\nDireção 2.\\nDireção 3." : "Texto reescrito fielmente."]));
const good = { case_id: source.case_id, company: source.company, fixed_results: source.fixed_results, translated_text: translatedText };
assert.equal(validateTranslation(source, good).valid, true);

const reordered = { ...good, fixed_results: { reliability: "Média", axes: { e3: "Fragilidade relevante", e2: "Frágil", e1: "Em desenvolvimento" }, maturity: "N2" } };
assert.equal(validateTranslation(source, reordered).valid, true);

const changed = { ...good, fixed_results: { ...source.fixed_results, maturity: "N3" } };
assert.equal(validateTranslation(source, changed).valid, false);

const added = { ...good, translated_text: { ...translatedText, new_recommendation: "Contratar mais vendedores." } };
assert.equal(validateTranslation(source, added).valid, false);

const empty = { ...good, translated_text: { ...translatedText, conclusion: " " } };
assert.equal(validateTranslation(source, empty).valid, false);

const wrongCase = { ...good, case_id: "REAL-999" };
assert.equal(validateTranslation(source, wrongCase).valid, false);

console.log("Contrato estrutural da Tradução Executiva AXIS: aprovado.");

const badDirection = { ...good, translated_text: { ...translatedText, executive_direction: "Direção única." } };
assert.equal(validateTranslation(source, badDirection).valid, false);
