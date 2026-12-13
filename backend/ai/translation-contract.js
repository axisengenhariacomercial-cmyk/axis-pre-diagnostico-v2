/**
 * AXIS — contrato estrutural da Tradução Executiva.
 * A IA só pode devolver texto para os blocos autorizados.
 * Resultados do motor são mantidos fora da área editável pela IA.
 */
"use strict";

const TEXT_FIELDS = [
  "executive_summary",
  "operation_analysis",
  "main_attention_point",
  "executive_direction",
  "conclusion",
  "next_step"
];

function stableStringify(value) {
  if (Array.isArray(value)) return "[" + value.map(stableStringify).join(",") + "]";
  if (value && typeof value === "object") {
    return "{" + Object.keys(value).sort().map(key => JSON.stringify(key) + ":" + stableStringify(value[key])).join(",") + "}";
  }
  return JSON.stringify(value);
}

function validateTranslation(source, translated) {
  const errors = [];
  if (!source || !translated) return { valid: false, errors: ["Entrada ou tradução ausente."] };

  if (translated.case_id !== source.case_id) errors.push("case_id foi alterado.");
  if (translated.company !== source.company) errors.push("company foi alterado.");
  if (stableStringify(translated.fixed_results) !== stableStringify(source.fixed_results)) {
    errors.push("Resultados fixos do motor foram alterados.");
  }

  const expectedKeys = [...TEXT_FIELDS].sort();
  const actualKeys = Object.keys(translated.translated_text || {}).sort();
  if (JSON.stringify(actualKeys) !== JSON.stringify(expectedKeys)) {
    errors.push("A estrutura dos blocos traduzidos diverge do contrato.");
  }

  for (const field of TEXT_FIELDS) {
    const value = translated.translated_text && translated.translated_text[field];
    if (typeof value !== "string" || !value.trim()) errors.push("Bloco inválido: " + field);
  }

  const direction = translated.translated_text && translated.translated_text.executive_direction;
  if (typeof direction === "string" && direction.split(/\\r?\\n/).filter(line => line.trim()).length !== 3) {
    errors.push("O direcionamento executivo deve preservar exatamente três itens, um por linha.");
  }

  return { valid: errors.length === 0, errors };
}

module.exports = { TEXT_FIELDS, validateTranslation, stableStringify };
