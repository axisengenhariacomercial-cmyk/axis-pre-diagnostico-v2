"use strict";
const { TEXT_FIELDS, validateTranslation } = require("./translation-contract");

function buildTranslationSource(report) {
  if (!report || !report.id || !report.company || !report.fixed_results) {
    throw new Error("Payload do relatório incompleto para tradução executiva.");
  }
  // Enviar à IA somente textos determinísticos já preparados pelo motor.
  // Respostas brutas, identificador da submissão e nome da empresa permanecem locais.
  const executive = String(report.executive || "");
  const axisAnalysis = Array.isArray(report.axis_analysis) ? report.axis_analysis : [];
  const operation_analysis = axisAnalysis.map(detail =>
    detail.analysis + "\nPerguntas para aprofundamento: " + detail.questions.join(" ")
  ).join("\n\n");
  const source_text = {
    executive_summary: executive,
    operation_analysis,
    main_attention_point: String(report.attention || ""),
    executive_direction: (Array.isArray(report.directions) ? report.directions : []).join("\n"),
    conclusion: String(report.validation || ""),
    next_step: "A decisão agora é aprofundar estes pontos com a AXIS, confrontando as respostas com dados, registros, rotinas e evidências da operação, ou continuar conduzindo a gestão com base em percepções e informações cuja confiabilidade ainda é parcial. O aprofundamento transforma os pontos cegos identificados em evidências, prioridades e direcionamentos para construir maior previsibilidade. Esta leitura preliminar não antecipa conclusões nem promete resultados antes da investigação."
  };
  for (const field of TEXT_FIELDS) {
    if (!source_text[field].trim()) throw new Error("Texto de origem ausente: " + field);
  }
  return {
    case_id: "AXIS-TRANSLATION",
    company: "Empresa avaliada",
    fixed_results: report.fixed_results,
    source_text
  };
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
