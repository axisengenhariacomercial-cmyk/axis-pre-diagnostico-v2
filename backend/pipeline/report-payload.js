"use strict";
const { processSheetRow } = require("./sheets-row-adapter");

const AXES = [
  ["e1", "Eixo 1 — Processo comercial"],
  ["e2", "Eixo 2 — Indicadores e gestão"],
  ["e3", "Eixo 3 — Pessoas e sustentabilidade"]
];

function splitList(value) {
  return String(value || "").split(/,\s*/).map(x => x.trim()).filter(Boolean);
}
function isAttentionClassification(value) {
  return /fragil|frágil|inconclusiv|tens[aã]o|aten[cç][aã]o|desenvolvimento/i.test(String(value || ""));
}
function buildDirections(a) {
  const out = [];
  const followUp = /follow-up/i.test(a.q14 || "") || /não temos um processo estruturado|pontual|sem um padrão/i.test(a.q15 || "");
  const noRoutine = /sem uma rotina|de forma eventual|apenas quando surge/i.test(a.q17 || "");
  const unclearStages = /não conseguimos identificar|não temos dados suficientes|percepção/i.test(a.q18 || "");
  const concentration = /muito concentrado|concentrado, alguns/i.test(a.q21 || "");
  const development = /pontual|não existe um processo estruturado/i.test(a.q22 || "");
  const priority = a.q25 || "a prioridade comercial declarada";
  out.push(followUp
    ? "Mapear o fluxo das oportunidades, com atenção à etapa de follow-up indicada pelo respondente: critérios de avanço, responsáveis, prazos de retomada, motivos de perda e conversão por etapa. Relacionar esse exame à prioridade declarada de " + priority.toLowerCase() + "."
    : "Validar a execução do processo comercial por etapa, incluindo critérios de avanço, responsáveis, prazos, motivos de perda e conversão.");
  out.push(noRoutine || unclearStages
    ? "Verificar a origem e a confiabilidade dos indicadores já acompanhados, estabelecer uma cadência de análise e testar como os dados de oportunidades, vendas e ticket médio apoiam decisões para atingir as metas."
    : "Examinar a consistência dos indicadores, a cadência de gestão e a relação entre os dados do funil e as metas comerciais.");
  out.push(concentration || development
    ? "Investigar a distribuição dos resultados entre vendedores, a transferência de práticas de alto desempenho e a rotina de desenvolvimento da equipe. Tratar a concentração como risco a validar, não como prova isolada de dependência operacional."
    : "Avaliar como o conhecimento comercial é compartilhado, como a equipe evolui e se o desempenho pode ser reproduzido de forma consistente.");
  return out;
}

function buildReportPayload(row) {
  const processed = processSheetRow(row);
  const fixed = processed.fixed_results;
  const a = processed.source_answers;
  const maturity = fixed.maturity;
  const axes = AXES.map(([key, label]) => [label, fixed.axes[key]]);
  const attentionAxes = AXES
    .filter(([key]) => isAttentionClassification(fixed.axes[key]))
    .map(([key, label]) => ({ key, label, classification: fixed.axes[key] }));
  const challenges = splitList(a.q24);
  const priority = a.q25;
  const performance = a.q26;
  const ambition = a.q27;
  const executive = [
    "Este pré-diagnóstico apresenta uma leitura preliminar baseada exclusivamente nas respostas declaradas pelo respondente.",
    "O motor AXIS V2 classificou a maturidade da operação como " + maturity + " — " + fixed.maturity_label + ".",
    "Nos três eixos avaliados, as classificações foram: " + axes.map(([label, value]) => label + ": " + value).join("; ") + ".",
    "A confiabilidade das respostas foi classificada como " + fixed.reliability + ".",
    priority ? "A principal prioridade declarada é " + priority.toLowerCase() + "." : "",
    performance ? "Sobre as metas comerciais, o respondente informa: " + performance.toLowerCase() + "." : "",
    ambition ? "A ambição informada para os próximos anos é: " + ambition + "." : "",
    "Esta leitura não representa auditoria, comprovação documental ou validação independente da operação."
  ].filter(Boolean).join(" ");

  const contextSignals = [];
  if (priority) contextSignals.push("A prioridade declarada — " + priority + " — deve orientar o aprofundamento, sem substituir a análise das evidências.");
  if (/abaixo das metas/i.test(performance)) contextSignals.push("O relato de desempenho frequentemente abaixo das metas merece ser confrontado com dados históricos, metas, pipeline e conversão; a resposta, isoladamente, não identifica a causa.");
  if (/boa|muito boa/i.test(a.q13) && /abaixo das metas/i.test(performance)) contextSignals.push("Há uma tensão de percepção a investigar: a capacidade de conversão é avaliada como " + a.q13.toLowerCase() + ", enquanto o desempenho é descrito como frequentemente abaixo das metas. Isso não é necessariamente contraditório, mas exige verificar critérios, qualidade e volume das oportunidades.");
  if (/follow-up/i.test(a.q14 || "")) contextSignals.push("O respondente aponta follow-up como fase em que mais oportunidades são perdidas. Sobre o acompanhamento, declara: " + (a.q15 || "resposta não informada") + ". A relação entre essas duas respostas deve orientar a investigação do fluxo de oportunidades.");
  if (/não temos um processo estruturado/i.test(a.q15 || "")) contextSignals.push("A ausência declarada de acompanhamento estruturado limita a visibilidade sobre responsáveis, próximos contatos e prazos de retomada.");
  if (/sem uma rotina|de forma eventual|apenas quando surge/i.test(a.q17 || "")) contextSignals.push("Os indicadores selecionados são acompanhados sem uma rotina definida, o que pode reduzir a capacidade de identificar desvios em tempo hábil.");
  if (/não conseguimos identificar/i.test(a.q18 || "")) contextSignals.push("O respondente declara não conseguir identificar com clareza as etapas mais e menos eficazes do processo comercial.");
  if (/muito concentrado/i.test(a.q21 || "") && /pontual|não existe um processo estruturado/i.test(a.q22 || "")) contextSignals.push("A concentração de resultados em um ou poucos vendedores, combinada ao desenvolvimento pontual ou não estruturado, representa risco potencial de sustentabilidade que precisa ser validado com dados de desempenho e continuidade.");
  else if (/muito concentrado/i.test(a.q21 || "")) contextSignals.push("A concentração de resultados em um ou poucos vendedores representa um risco potencial de sustentabilidade que precisa ser validado com dados de desempenho e continuidade.");
  const attention = contextSignals.length
    ? contextSignals.join(" ")
    : "O motor sinalizou as seguintes dimensões para atenção ou aprofundamento: " +
      attentionAxes.map(item => item.label + " (" + item.classification + ")").join("; ") +
      ". Essas classificações devem ser lidas em conjunto com as respostas declaradas e não comprovam, isoladamente, causas ou impactos.";

  const directions = buildDirections(a);
  const validation = [
    "As classificações, a maturidade e a confiabilidade são resultados determinísticos do motor AXIS V2 e não podem ser alterados pela camada de tradução executiva.",
    "A prioridade e a ambição registradas refletem a percepção do respondente; devem orientar a investigação, não ser tratadas como evidência de causa.",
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
    profile_context: processed.profile_context,
    strategic_context: {
      challenges, priority, performance, ambition,
      conversion_perception: a.q13 || "",
      loss_stage: a.q14 || "",
      channels: splitList(a.q12),
      opportunity_system: a.q23 || ""
    },
    validation,
    respondent: processed.respondent,
    respondent_email: processed.respondent_email,
    engine_version: fixed.engine_version,
    source_answers: a,
    fixed_results: fixed,
    report_status: "EDITORIAL_TEMPLATE_APPROVED"
  };
}

module.exports = { buildReportPayload, escapeHtml: value => String(value == null ? "" : value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])) };
