"use strict";
const { TEXT_FIELDS, validateTranslation } = require("./translation-contract");

function buildTranslationSource(report) {
  if (!report || !report.id || !report.company || !report.fixed_results) {
    throw new Error("Payload do relatório incompleto para tradução executiva.");
  }
  // Enviar à IA somente textos determinísticos já preparados pelo motor.
  // Respostas brutas, identificador da submissão e nome da empresa permanecem locais.
  const executive = String(report.executive || "");
  const axisLabels = {
    e1: "Eixo 1 — Processo comercial",
    e2: "Eixo 2 — Indicadores e gestão",
    e3: "Eixo 3 — Pessoas e sustentabilidade"
  };
  const operationAxes = Array.isArray(report.axes)
    ? report.axes
    : Object.entries(report.fixed_results.axes || {}).map(([key, value]) => [axisLabels[key] || key, value]);
  const axisAnalysis = Array.isArray(report.axis_analysis) ? report.axis_analysis : [];
  const analysisByKey = new Map(axisAnalysis.map(item => [item.key, item]));
  const operation_analysis = operationAxes.map(([label, classification], index) => {
    const key = ["e1", "e2", "e3"][index];
    const detail = analysisByKey.get(key);
    return label + ": " + classification + (detail ? "\nLeitura das respostas: " + detail.analysis + "\nPerguntas para aprofundamento: " + detail.questions.join(" ") + "\n" + detail.confidence_note : "");
  }).join("\n");
  const source_text = {
    executive_summary: executive,
    operation_analysis,
    main_attention_point: String(report.attention || ""),
    executive_direction: (Array.isArray(report.directions) ? report.directions : []).join("\n"),
    conclusion: String(report.validation || ""),
    next_step: "Aprofundar esta leitura preliminar em conversa estruturada, confrontando as respostas declaradas com dados, registros, rotinas e evidências da operação. As questões levantadas são pontos de investigação, não conclusões ou recomendações definitivas."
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
