"use strict";
const assert = require("node:assert/strict");
const { buildReportPayload } = require("./report-payload");
const row = [
  "AXIS TESTE DE INTEGRAÇÃO", "AXIS TESTE DE INTEGRAÇÃO", "", "Sócio / Proprietário", "Consultoria", "B2B", "Acima de R$ 10 milhões até R$ 25 milhões", "4 a 5 pessoas", "",
  "", "Existe parcialmente, mas não é seguido de forma consistente", "", "Boa", "Follow-up",
  "O acompanhamento acontece de forma pontual, quando necessário",
  "Faturamento / vendas, Número de oportunidades, Atividades comerciais / Reuniões",
  "São analisados apenas quando surge algum problema ou necessidade",
  "Não conseguimos identificar com clareza", "Confio pouco", "Não",
  "Relativamente distribuído, existe diferença de performance, mas o resultado é bem distribuído",
  "O desenvolvimento acontece de forma pontual ou quando surgem problemas de performance",
  "CRM / ERP", "Gerar mais oportunidades de venda, Aumentar o ticket médio, Estruturar ou padronizar o processo comercial, Aumentar a previsibilidade das vendas, Melhorar a gestão comercial", "", "Estamos frequentemente abaixo das metas", "TER UMA OPERACAO PREVISIVEL", "teste@example.com", "Aumentar a previsibilidade das vendas", "11/12/2026, 17:05:11",
  "8205ebf1-5aa2-4ce6-a702-e4074f04790d"
];
const report = buildReportPayload(row);
assert.equal(report.id, "8205ebf1-5aa2-4ce6-a702-e4074f04790d");
assert.equal(report.maturity, "N2 — Em desenvolvimento");
assert.equal(report.reliability, "Média");
assert.equal(report.axes.length, 3);
assert.equal(report.axis_analysis.length, 3);
assert.match(report.axis_analysis[0].analysis, /follow-up/i);
assert.match(report.axis_analysis[1].analysis, /não mencionam conversão por etapa/i);
assert.match(report.axis_analysis[2].analysis, /desenvolvimento/i);
assert.equal(report.axis_analysis[0].questions.length, 2);

assert.deepEqual(report.attention_axes.map(item => item.key), ["e1", "e2", "e3"]);
assert.equal(report.directions.length, 3);
assert.match(report.executive, /exclusivamente a partir das respostas declaradas/);
assert.doesNotMatch(report.executive, /motor AXIS|N2|Em desenvolvimento|confiabilidade/i);
assert.match(report.attention, /ausência de rotina/);
assert.equal(report.report_status, "EDITORIAL_TEMPLATE_APPROVED");
assert.equal(report.source_answers.q20, "Não");
assert.equal(report.strategic_context.priority, "Aumentar a previsibilidade das vendas");
assert.match(report.executive, /frequentemente abaixo das metas/);
assert.match(report.attention, /follow-up/i);
assert.match(report.attention, /diferença entre eficiência percebida e desempenho|A conversão é percebida/);
assert.match(report.directions[0], /follow-up/i);
assert.match(report.directions[1], /arquitetura de gestão dos dados|indicadores/);
assert.match(report.directions[2], /concentração|distribuição dos resultados/);
const real022 = Array(31).fill("");
real022[0] = "RAFAEL TESTE";
real022[1] = "RAFA TESTE";
real022[3] = "Sócio / Proprietário";
real022[4] = "Consultoria";
real022[5] = "B2B";
real022[6] = "Acima de R$ 10 milhões até R$ 25 milhões";
real022[7] = "4 a 5 pessoas";
real022[10] = "Existe parcialmente, mas não é seguido de forma consistente";
real022[11] = "Indicação de clientes, Parceiros / Canais, Base de clientes";
real022[12] = "Boa";
real022[13] = "Follow-up";
real022[14] = "Não temos um processo estruturado de acompanhamento";
real022[15] = "Faturamento / vendas, Número de oportunidades, Ticket médio";
real022[16] = "São acompanhados regularmente, mas sem uma rotina definida";
real022[17] = "Não conseguimos identificar com clareza";
real022[18] = "Confio parcialmente";
real022[19] = "Existe parcialmente";
real022[20] = "Muito concentrado, a maior parte do resultado depende de um ou poucos vendedores";
real022[21] = "O desenvolvimento acontece de forma pontual ou quando surgem problemas de performance";
real022[22] = "CRM / ERP";
real022[23] = "Gerar mais oportunidades de venda, Aumentar o ticket médio, Estruturar ou padronizar o processo comercial, Aumentar a previsibilidade das vendas, Melhorar a gestão comercial";
real022[25] = "Estamos frequentemente abaixo das metas";
real022[26] = "TER UMA OPERACAO PREVISIVEL";
real022[27] = "rafaelgraca@icloud.com";
real022[28] = "Aumentar a previsibilidade das vendas";
real022[29] = "13/12/2026, 21:22:59";
real022[30] = "f60c1fae-ca82-4e63-b4bc-67611cb1add7";
const report022 = buildReportPayload(real022);
assert.equal(report022.maturity, "Inconclusiva — Inconclusiva");
assert.equal(report022.reliability, "Baixa");
assert.equal(report022.axis_analysis.length, 3);
assert.match(report022.axis_analysis[0].confidence_note, /confiabilidade foi classificada como baixa/i);
assert.match(report022.axis_analysis[0].analysis, /respondente aponta o follow-up/i);
assert.match(report022.axis_analysis[1].analysis, /não mencionam conversão por etapa/i);
assert.match(report022.axis_analysis[1].analysis, /Essa percepção não equivale, por si só, a uma taxa de conversão medida/i);
assert.match(report022.axis_analysis[2].analysis, /processo comercial é seguido apenas parcialmente/i);
assert.match(report022.axis_analysis[2].analysis, /práticas individuais dos principais vendedores/i);
assert.ok(report022.axis_analysis.every(axis => axis.questions.length === 2));

assert.equal(report022.strategic_context.priority, "Aumentar a previsibilidade das vendas");
assert.equal(report022.profile_context.segment, "Consultoria");
assert.deepEqual(report022.strategic_context.channels, ["Indicação de clientes", "Parceiros / Canais", "Base de clientes"]);
assert.match(report022.attention, /A conversão é percebida|ponto cego/);
assert.match(report022.attention, /follow-up/i);
assert.match(report022.directions[0], /oportunidades por origem e etapa/i);
assert.match(report022.directions[1], /definições, origem, atualização e confiabilidade/i);
assert.match(report022.directions[2], /concentração de vendas e oportunidades por vendedor/i);
assert.match(report022.executive, /diferença entre eficiência percebida e desempenho/);
assert.match(report022.executive, /capacidade de reproduzir o desempenho ainda precisa ser demonstrada/);
assert.match(report022.executive, /não comprovam isoladamente causas ou impactos/);
assert.match(report022.directions[0], /responsáveis, próximo passo, prazo de retomada/i);
assert.match(report022.directions[1], /leituras gerenciais hoje faltam/);
assert.match(report022.directions[2], /difíceis de escalar/);
assert.match(report022.axis_analysis[0].analysis, /cada origem recebe um fluxo de atendimento e retomada/i);
assert.match(report022.axis_analysis[1].analysis, /percepção não equivale, por si só, a uma taxa de conversão medida/i);
assert.match(report022.axis_analysis[2].questions[0], /se ausentar/i);
assert.match(report022.axis_analysis[1].questions[0], /conversão por etapa, canal/i);
assert.doesNotMatch(report022.executive + report022.attention + report022.validation, /motor AXIS|classificou a maturidade|confiabilidade baixa|Eixo 1|Eixo 2|Eixo 3/i);
assert.doesNotMatch(report022.attention, /fragilidade relevante|inconclusiva/i);
assert.match(report022.executive, /diferença entre eficiência percebida e desempenho/i);
assert.match(report022.executive, /ponto cego/i);
assert.match(report022.executive, /Cinco frentes de desafio|5 frentes de desafio/i);
assert.match(report022.attention, /não demonstra controle sobre a continuidade das oportunidades/i);
assert.match(report022.attention, /há sistema e informação/i);
assert.match(report022.directions[2], /processo coletivo|desempenhos individuais/i);


console.log("Payload de relatório AXIS: REAL-020 e REAL-022 estruturados; leitura editorial sem classificações internas.");
