"use strict";
const { evaluate } = require("../engine/axis-engine");
const { rowToEngineInput, processSheetRow, COL } = require("./sheets-row-adapter");

const AXES = [
  ["e1", "Eixo 1 — Processo comercial"],
  ["e2", "Eixo 2 — Indicadores e gestão"],
  ["e3", "Eixo 3 — Pessoas e sustentabilidade"]
];

function escapeHtml(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildReportPayload(row) {
  const processed = processSheetRow(row);
  const maturity = processed.fixed_results.maturity;
  const axes = AXES.map(([key, label]) => [label, processed.fixed_results.axes[key]]);
  const executive = [
    "Este pré-diagnóstico apresenta uma leitura preliminar baseada exclusivamente nas respostas declaradas pelo respondente.",
    "A classificação geral calculada pelo motor AXIS V2 é " + maturity + " — " + processed.fixed_results.maturity_label + ".",
    "A leitura não representa auditoria, comprovação documental ou validação independente da operação."
  ].join(" ");
  const attention = "Os pontos de atenção devem ser interpretados em conjunto com as classificações dos três eixos e com as respostas originais. Este relatório não presume causas ou impactos que não tenham sido demonstrados pelas informações declaradas.";
  const directions = [
    "Validar, por amostragem, como o processo comercial é executado na prática, incluindo critérios, etapas, responsáveis e acompanhamento.",
    "Examinar a origem, consistência e utilização dos indicadores comerciais nas decisões de gestão.",
    "Investigar a distribuição de conhecimento, desempenho e responsabilidades, sem presumir dependência estrutural apenas por sinais de concentração."
  ];
  const validation = "As classificações refletem a interpretação determinística das respostas fornecidas. Causas, impactos operacionais e prioridades definitivas dependem de investigação, evidências e validação na auditoria comercial completa.";
  return {
    id: processed.submission_id,
    company: processed.company || "Empresa não informada",
    date: processed.submitted_at || "",
    maturity: maturity + " — " + processed.fixed_results.maturity_label,
    reliability: processed.fixed_results.reliability,
    axes,
    executive,
    attention,
    directions,
    validation,
    respondent: processed.respondent,
    respondent_email: processed.respondent_email,
    engine_version: processed.fixed_results.engine_version,
    source_answers: processed.source_answers,
    fixed_results: processed.fixed_results,
    report_status: "DRAFT_REQUIRES_EDITORIAL_REVIEW"
  };
}

module.exports = { buildReportPayload, escapeHtml };
