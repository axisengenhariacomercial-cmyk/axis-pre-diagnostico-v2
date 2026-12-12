"use strict";
const { processSheetRow } = require("./sheets-row-adapter");

const AXES = [
  ["e1", "Eixo 1 — Processo comercial"],
  ["e2", "Eixo 2 — Indicadores e gestão"],
  ["e3", "Eixo 3 — Pessoas e sustentabilidade"]
];

const DIRECTIONS = {
  e1: "Validar, por amostragem, como o processo comercial é executado na prática, incluindo critérios, etapas, responsáveis e acompanhamento.",
  e2: "Examinar a origem, consistência e utilização dos indicadores comerciais nas decisões de gestão.",
  e3: "Investigar como o conhecimento, o desempenho e as responsabilidades são distribuídos e como ocorre o desenvolvimento da equipe."
};

function escapeHtml(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isAttentionClassification(value) {
  return /fragil|frágil|inconclusiv|tens[aã]o|aten[cç][aã]o|desenvolvimento/i.test(String(value || ""));
}

function buildReportPayload(row) {
  const processed = processSheetRow(row);
  const fixed = processed.fixed_results;
  const maturity = fixed.maturity;
  const axes = AXES.map(([key, label]) => [label, fixed.axes[key]]);
  const attentionAxes = AXES
    .filter(([key]) => isAttentionClassification(fixed.axes[key]))
    .map(([key, label]) => ({ key, label, classification: fixed.axes[key] }));

  const executive = [
    "Este pré-diagnóstico apresenta uma leitura preliminar baseada exclusivamente nas respostas declaradas pelo respondente.",
    "O motor AXIS V2 classificou a maturidade da operação como " + maturity + " — " + fixed.maturity_label + ".",
    "Nos três eixos avaliados, as classificações foram: " + axes.map(([label, value]) => label + ": " + value).join("; ") + ".",
    "A confiabilidade das respostas foi classificada como " + fixed.reliability + ".",
    "Esta leitura não representa auditoria, comprovação documental ou validação independente da operação."
  ].join(" ");

  const attention = attentionAxes.length
    ? "O motor sinalizou as seguintes dimensões para atenção ou aprofundamento: " +
      attentionAxes.map(item => item.label + " (" + item.classification + ")").join("; ") +
      ". Essas classificações devem ser lidas em conjunto com as respostas declaradas e não comprovam, isoladamente, causas ou impactos."
    : "Nas classificações dos eixos, o motor não identificou dimensões classificadas como fragilidade, inconclusivas, tensão ou atenção. A leitura permanece preliminar e depende da validação das respostas e evidências da operação.";

  const directions = attentionAxes.length
    ? attentionAxes.map(item => DIRECTIONS[item.key])
    : Object.values(DIRECTIONS);

  const validation = [
    "As classificações, a maturidade e a confiabilidade são resultados determinísticos do motor AXIS V2 e não podem ser alterados pela camada de tradução executiva.",
    "Causas, impactos operacionais e prioridades definitivas dependem de investigação, evidências e validação na auditoria comercial completa.",
    "Respostas desconhecidas ou insuficientes não devem ser convertidas automaticamente em fragilidade."
  ].join(" ");

  return {
    id: processed.submission_id,
    company: processed.company || "Empresa não informada",
    date: processed.submitted_at || "",
    maturity: maturity + " — " + fixed.maturity_label,
    reliability: fixed.reliability,
    axes,
    attention_axes: attentionAxes,
    executive,
    attention,
    directions,
    validation,
    respondent: processed.respondent,
    respondent_email: processed.respondent_email,
    engine_version: fixed.engine_version,
    source_answers: processed.source_answers,
    fixed_results: fixed,
    report_status: "DRAFT_REQUIRES_EDITORIAL_REVIEW"
  };
}

module.exports = { buildReportPayload, escapeHtml };
