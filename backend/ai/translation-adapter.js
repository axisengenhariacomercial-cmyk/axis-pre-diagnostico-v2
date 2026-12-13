"use strict";
const { TEXT_FIELDS, validateTranslation } = require("./translation-contract");

function buildTranslationSource(report) {
  if (!report || !report.id || !report.company || !report.fixed_results) {
    throw new Error("Payload do relatório incompleto para tradução executiva.");
  }
  const source_text = {
    executive_summary: String(report.executive || ""),
    operation_analysis: String((report.source_answers && Object.entries(report.source_answers)
      .map(([key, value]) => key + ": " + value).join("; ")) || ""),
    main_attention_point: String(report.attention || ""),
    executive_direction: (Array.isArray(report.directions) ? report.directions : []).join("\n"),
    conclusion: String(report.validation || ""),
    next_step: "Aprofundar a análise por meio de auditoria comercial, confrontando as respostas declaradas com dados, registros, rotinas e evidências de execução."
  };
  for (const field of TEXT_FIELDS) {
    if (!source_text[field].trim()) throw new Error("Texto de origem ausente: " + field);
  }
  return { case_id: String(report.id), company: String(report.company), fixed_results: report.fixed_results, source_text };
}

function applyValidatedTranslation(report, translated) {
  const source = buildTranslationSource(report);
  const result = validateTranslation(source, translated);
  if (!result.valid) {
    const error = new Error("Tradução executiva rejeitada: " + result.errors.join(" "));
    error.validationErrors = result.errors;
    throw error;
  }
  return { ...report, translated_text: Object.fromEntries(TEXT_FIELDS.map(field => [field, translated.translated_text[field]])), translation_status: "VALIDATED" };
}
module.exports = { buildTranslationSource, applyValidatedTranslation };
