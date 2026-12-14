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
  const hasPerceptionTension = /boa|muito boa/i.test(a.q13 || "") && /abaixo das metas/i.test(performance || "");
  const hasFollowUpGap = /follow-up/i.test(a.q14 || "") && /não temos um processo estruturado|pontual|sem um padrão/i.test(a.q15 || "");
  const hasVisibilityGap = /sem uma rotina|de forma eventual|apenas quando surge/i.test(a.q17 || "") ||
    /não conseguimos identificar|não temos dados suficientes/i.test(a.q18 || "");
  const hasPeopleRisk = /muito concentrado/i.test(a.q21 || "") &&
    /pontual|não existe um processo estruturado/i.test(a.q22 || "");
  const executive = [
    "Este pré-diagnóstico oferece uma leitura preliminar, construída exclusivamente a partir das respostas declaradas. O motor AXIS V2 classificou a maturidade como " + maturity + " — " + fixed.maturity_label + ", com confiabilidade " + fixed.reliability + ".",
    "A prioridade informada é " + (priority ? priority.toLowerCase() : "não informada") + (performance ? ". Sobre o atingimento das metas, o respondente relata que está " + performance.toLowerCase() : "") + ".",
    hasPerceptionTension
      ? "Um ponto que merece atenção é a coexistência de duas percepções: a conversão é avaliada como " + a.q13.toLowerCase() + ", enquanto o desempenho é descrito como frequentemente abaixo das metas. As respostas não explicam essa diferença; será necessário verificar volume e qualidade das oportunidades, critérios usados para avaliar conversão e resultados por etapa."
      : "",
    hasFollowUpGap
      ? "O follow-up foi apontado como a etapa de maior perda, e o acompanhamento das oportunidades foi descrito como não estruturado ou irregular. Em conjunto, essas respostas indicam uma frente objetiva de investigação: entender como cada oportunidade recebe responsável, próximo passo e prazo de retomada."
      : "",
    hasVisibilityGap
      ? "A leitura gerencial também merece aprofundamento: embora alguns indicadores sejam acompanhados, a ausência de uma rotina definida e a dificuldade declarada para identificar etapas eficazes limitam, nesta etapa, a visibilidade sobre o que impulsiona ou compromete os resultados."
      : "",
    hasPeopleRisk
      ? "Por fim, a concentração do resultado em poucos vendedores, combinada ao desenvolvimento pontual da equipe, sinaliza um risco potencial de sustentabilidade. As respostas não comprovam dependência operacional; isso precisa ser testado com a distribuição de resultados e a capacidade de replicar práticas."
      : "",
    ambition ? "A ambição informada para os próximos anos é: " + ambition + "." : "",
    "As respostas apontam onde aprofundar a análise, mas não permitem afirmar causas ou impactos. Esta leitura não representa auditoria nem validação independente da operação."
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
  const attention = [
    hasPerceptionTension
      ? "A principal tensão a esclarecer está entre a conversão percebida como " + a.q13.toLowerCase() + " e o relato de desempenho frequentemente abaixo das metas. Não é possível concluir, apenas com essas respostas, se a diferença está no volume, na qualidade das oportunidades, no ticket, no ciclo de venda ou em outro fator."
      : "",
    hasFollowUpGap
      ? "O follow-up aparece como etapa de maior perda, enquanto o acompanhamento não possui estrutura declarada. A combinação torna prioritário reconstruir o percurso das oportunidades e verificar se existem responsáveis, próximos passos e prazos consistentes."
      : "",
    hasVisibilityGap
      ? "A dificuldade para identificar etapas eficazes, somada à ausência de rotina de análise, reduz a capacidade de localizar em que ponto o processo perde eficiência. A confiabilidade dos registros e a forma como os indicadores são utilizados precisam ser verificadas."
      : "",
    hasPeopleRisk
      ? "A concentração de resultados em um ou poucos vendedores, junto ao desenvolvimento pontual, pode limitar a continuidade e a replicabilidade do desempenho. Trata-se de risco a validar, não de dependência operacional comprovada."
      : "",
    !hasPerceptionTension && !hasFollowUpGap && !hasVisibilityGap && !hasPeopleRisk
      ? contextSignals.join(" ") || ("O motor sinalizou dimensões para aprofundamento: " + attentionAxes.map(item => item.label + " (" + item.classification + ")").join("; ") + ". As classificações não comprovam, isoladamente, causas ou impactos.")
      : ""
  ].filter(Boolean).join(" ");

  const directions = [
    hasFollowUpGap
      ? "Reconstruir a jornada das oportunidades desde a entrada até o ganho ou a perda: identificar origem e canal, responsável, tempo até o primeiro contato, frequência e prazo das retomadas, critérios de avanço e motivo de encerramento. Confrontar a etapa de follow-up com os resultados por etapa para verificar onde a conversão se interrompe."
      : buildDirections(a)[0],
    hasVisibilityGap
      ? "Auditar a base de gestão: conferir quais indicadores são registrados no " + (a.q23 || "sistema utilizado") + ", suas definições, origem, atualização e consistência histórica. Em seguida, verificar se existe uma cadência de análise que permita comparar oportunidades, conversão e metas e identificar desvios por canal e etapa."
      : buildDirections(a)[1],
    hasPeopleRisk
      ? "Analisar a distribuição de vendas e oportunidades por vendedor e verificar quanto do resultado está concentrado nos principais contribuidores. Investigar como abordagens eficazes são documentadas, compartilhadas e desenvolvidas na equipe; testar cenários de ausência sem presumir dependência antes da análise."
      : buildDirections(a)[2]
  ];
  const validation = [
    "As classificações, a maturidade e a confiabilidade são resultados determinísticos do motor AXIS V2 e não podem ser alterados pela camada de tradução executiva.",
    "A prioridade e a ambição registradas refletem a percepção do respondente; devem orientar a investigação, não ser tratadas como evidência de causa.",
    "Causas, impactos operacionais e prioridades definitivas dependem de investigação, evidências e validação na auditoria comercial completa.",
    "Respostas desconhecidas ou insuficientes não devem ser convertidas automaticamente em fragilidade."
  ].join(" ");

  const tensions = [];
  if (hasPerceptionTension) tensions.push({title:"Conversão percebida versus resultado",analysis:"A conversão é avaliada positivamente, enquanto o desempenho é relatado abaixo das metas. É necessário verificar volume, qualidade das oportunidades e conversão por etapa antes de atribuir a diferença a uma causa."});
  if (hasFollowUpGap) tensions.push({title:"Perda no follow-up versus acompanhamento sem estrutura",analysis:"O follow-up é apontado como principal etapa de perda, mas o acompanhamento foi declarado como não estruturado ou irregular. Investigar responsáveis, próximos passos, prazos de retomada e registro dos motivos de perda."});
  if (hasVisibilityGap) tensions.push({title:"Indicadores disponíveis versus baixa visibilidade gerencial",analysis:"Há indicadores ou sistemas declarados, mas a rotina de análise e a identificação das etapas eficazes são limitadas. Validar definições, qualidade dos registros, atualização e uso dos dados nas decisões."});
  if (hasPeopleRisk) tensions.push({title:"Concentração de resultados versus capacidade de reprodução",analysis:"A concentração em poucos vendedores e o desenvolvimento pontual podem representar risco de continuidade. Verificar a distribuição histórica dos resultados e se práticas eficazes são documentadas e reproduzidas; não presumir dependência operacional."});
  const evidenceInterpretations = contextSignals.slice(0, 4);
  const investigationQuestions = [
    "Como oportunidades, conversão e perdas se distribuem por canal e etapa nos últimos meses?",
    "Quem é responsável por cada oportunidade, qual é o próximo passo acordado e como a retomada é acompanhada?",
    "Quais indicadores são analisados em uma cadência definida e que decisões recentes foram tomadas a partir deles?",
    "Quanto do resultado está concentrado nos principais vendedores e quais práticas de desempenho são compartilhadas com a equipe?"
  ];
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
    tensions,
    evidence_interpretations: evidenceInterpretations,
    investigation_questions: investigationQuestions,
    management_decision: "Decidir se a operação deve aprofundar a análise com a AXIS, confrontando os pontos levantados com dados, registros, rotinas e evidências, ou se seguirá gerindo com base nas percepções disponíveis.",
    respondent: processed.respondent,
    respondent_email: processed.respondent_email,
    engine_version: fixed.engine_version,
    source_answers: a,
    fixed_results: fixed,
    report_status: "EDITORIAL_TEMPLATE_APPROVED"
  };
}

module.exports = { buildReportPayload, escapeHtml: value => String(value == null ? "" : value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])) };
