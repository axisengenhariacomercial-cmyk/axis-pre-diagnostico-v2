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

function buildAxisAnalysis(a, fixed) {
  const lowReliability = fixed.reliability === "Baixa" || /inconclusiv/i.test(String(fixed.maturity || ""));
  const confidenceNote = lowReliability
    ? "Como a confiabilidade foi classificada como baixa e a maturidade como inconclusiva, estas respostas permitem levantar perguntas, mas não sustentar conclusões sobre a operação."
    : "Esta leitura organiza relações entre respostas declaradas; não comprova causas nem impactos e precisa ser confrontada com evidências da operação.";
  const e1 = /follow-up/i.test(a.q14 || "") && /não temos um processo estruturado|pontual|sem um padrão/i.test(a.q15 || "")
    ? "O respondente aponta o follow-up como etapa em que mais oportunidades são perdidas e declara que o acompanhamento não tem estrutura. Como as oportunidades chegam por indicação, parceiros e base de clientes, vale investigar se cada origem recebe um fluxo de atendimento e retomada compatível — ou se todas são tratadas da mesma forma. A questão central é verificar onde a continuidade se rompe entre a entrada da oportunidade e o próximo contato."
    : "As respostas sobre processo e acompanhamento devem ser lidas em conjunto para verificar se as etapas comerciais têm critérios, responsáveis e continuidade reconhecíveis.";
  const tracksStageConversion = /convers[aã]o.*etapa|etapa.*convers[aã]o/i.test(a.q16 || "");
  let e2 = /sem uma rotina|de forma eventual|apenas quando surge/i.test(a.q17 || "") || /não conseguimos identificar|não temos dados suficientes/i.test(a.q18 || "")
    ? "Os indicadores declarados incluem " + (a.q16 || "itens não especificados").toLowerCase() + (tracksStageConversion ? ", incluindo conversão por etapa." : ", mas não mencionam conversão por etapa.") + " Ao mesmo tempo, o respondente relata ausência de rotina definida e dificuldade para identificar quais etapas são mais eficazes. O ponto central não parece ser apenas acompanhar números, mas conectar volume de oportunidades, avanço no funil e resultado para localizar onde a operação ganha ou perde tração."
    : "As respostas sobre indicadores, cadência e leitura das etapas devem ser aprofundadas para entender como os dados são usados nas decisões comerciais.";
  if (/abaixo das metas/i.test(a.q26 || "") && /boa|muito boa/i.test(a.q13 || "")) e2 += " Há uma tensão entre a percepção de conversão (" + a.q13.toLowerCase() + ") e o relato de desempenho frequentemente abaixo das metas. Essa percepção não equivale, por si só, a uma taxa de conversão medida. Para explicar a distância em relação às metas, será necessário cruzar volume e origem das oportunidades, conversão real por etapa, ticket médio e resultado por vendedor.";
  const e3 = /muito concentrado/i.test(a.q21 || "") && /pontual|não existe um processo estruturado/i.test(a.q22 || "")
    ? "O respondente declara concentração dos resultados em poucos vendedores e desenvolvimento da equipe de forma pontual. Também relata que o processo comercial é seguido apenas parcialmente e que a metodologia existe parcialmente. Em conjunto, essas respostas levantam uma questão mais profunda: o desempenho está apoiado em uma forma de vender compartilhada pela equipe ou em práticas individuais dos principais vendedores? É necessário verificar quais etapas, critérios e abordagens são de fato reproduzidos pelo time."
    : "As respostas sobre distribuição dos resultados e desenvolvimento da equipe merecem ser relacionadas para entender como o conhecimento comercial é compartilhado e como o desempenho pode ser reproduzido.";
  return [
    { key: "e1", label: "Eixo 1 — Processo comercial", analysis: e1, questions: ["As oportunidades de indicação, parceiros e base de clientes seguem o mesmo fluxo? O que muda no atendimento e na retomada conforme a origem?", "Quem assume cada oportunidade, qual é o próximo passo combinado e como se identifica que o follow-up deixou de acontecer?"] },
    { key: "e2", label: "Eixo 2 — Indicadores e gestão", analysis: e2, questions: ["Os indicadores atuais permitem ligar volume de oportunidades a conversão por etapa, canal e vendedor? Como faturamento, ticket médio e avanço no funil explicam o desempenho frente às metas?", "Os indicadores são analisados em uma rotina que permite identificar desvios e agir antes do fechamento do período? Que decisão recente foi tomada a partir deles?"] },
    { key: "e3", label: "Eixo 3 — Pessoas e sustentabilidade", analysis: e3, questions: ["Se um dos vendedores que mais contribuem para o resultado se ausentar, quais oportunidades, relacionamentos e práticas ficam vulneráveis?", "Quais etapas, critérios e abordagens dos vendedores de melhor desempenho estão documentados e são reproduzidos pelo restante da equipe — e quais ainda dependem de cada profissional?"] }
  ].map(item => ({ ...item, confidence_note: confidenceNote }));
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
    "Este pré-diagnóstico oferece uma leitura preliminar da operação comercial, construída exclusivamente a partir das respostas declaradas. Ele organiza os principais sinais identificados e indica questões que merecem investigação antes de qualquer conclusão definitiva.",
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
      ? contextSignals.join(" ") || "As respostas destacam temas que merecem aprofundamento. A análise deve considerar o contexto da operação e ser confrontada com registros e evidências antes de estabelecer prioridades definitivas."
      : ""
  ].filter(Boolean).join(" ");

  const directions = [
    hasFollowUpGap
      ? "Priorizar o fluxo de acompanhamento das oportunidades: mapear como cada contato recebido por indicação, parceiros ou base de clientes ganha responsável, próximo passo e prazo de retomada. Confrontar esse percurso com os motivos de perda e a conversão por etapa para verificar se o follow-up está contribuindo para a perda de oportunidades — sem presumir que seja a única causa."
      : buildDirections(a)[0],
    hasVisibilityGap
      ? "Examinar a base de gestão: conferir quais indicadores são registrados no " + (a.q23 || "sistema utilizado") + ", suas definições, origem, atualização e consistência histórica. Em seguida, verificar se existe uma cadência de análise que permita comparar oportunidades, conversão e metas e identificar desvios por canal e etapa."
      : buildDirections(a)[1],
    hasPeopleRisk
      ? "Analisar a distribuição de vendas e oportunidades por vendedor e verificar quanto do resultado está concentrado nos principais contribuidores. Investigar como abordagens eficazes são documentadas, compartilhadas e desenvolvidas na equipe; testar cenários de ausência sem presumir dependência antes da análise."
      : buildDirections(a)[2]
  ];
  const validation = [
    "Esta leitura é preliminar e foi construída a partir das respostas declaradas pelo respondente.",
    "A prioridade e a ambição registradas refletem a percepção do respondente; devem orientar a investigação, não ser tratadas como evidência de causa.",
    "Causas e impactos operacionais ou financeiros não são estabelecidos apenas pelas respostas do formulário; dependem de investigação e validação com evidências da operação.",
    "Respostas desconhecidas ou insuficientes não devem ser convertidas automaticamente em fragilidade."
  ].join(" ");

  return {
    id: processed.submission_id,
    company: processed.company || "Empresa não informada",
    date: processed.submitted_at || "",
    maturity: maturity + " — " + fixed.maturity_label,
    reliability: fixed.reliability,
    axes,
    axis_analysis: buildAxisAnalysis(a, fixed),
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
