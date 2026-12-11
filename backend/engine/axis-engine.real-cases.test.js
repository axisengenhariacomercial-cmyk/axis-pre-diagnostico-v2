/**
 * Homologação focada — cinco casos reais AXIS V2.
 * Executar com: node backend/engine/axis-engine.real-cases.test.js
 * Base: exportação Typeform de 09/12/2026.
 */
"use strict";
const assert = require("node:assert/strict");
const { evaluate } = require("./axis-engine.js");

const cases = [
  {
    id: "REAL-014 Jotajá",
    input: {
      q11: "Existe parcialmente, mas não é seguido de forma consistente",
      q15: "Existe um acompanhamento, mas não há um padrão definido para a equipe",
      q20: "Sim, mas sua aplicação é inconsistente",
      q16: "Número de oportunidades, Taxa de conversão, Faturamento / vendas",
      q17: "São analisados apenas quando surge algum problema ou necessidade",
      q18: "Não conseguimos identificar com clareza",
      q19: "Confio pouco",
      q21: "Muito concentrado, a maior parte do resultado depende de um ou poucos vendedores",
      q22: "O desenvolvimento acontece de forma pontual ou quando surgem problemas de performance"
    },
    expected: ["Em desenvolvimento", "Frágil", "Fragilidade relevante", "N2", "Média"]
  },
  {
    id: "REAL-015 Sommerfeld",
    input: {
      q11: "Existe parcialmente, mas não é seguido de forma consistente",
      q15: "Existe um acompanhamento, mas não há um padrão definido para a equipe",
      q20: "Sim, mas sua aplicação é inconsistente",
      q16: "Faturamento / vendas, Número de oportunidades, Pipeline / negócios em andamento",
      q17: "São acompanhados regularmente, mas sem uma rotina definida",
      q18: "Temos essa percepção, mas não dados suficientes para confirmar",
      q19: "Confio pouco",
      q21: "Muito concentrado, a maior parte do resultado depende de um ou poucos vendedores",
      q22: "Não existe um processo estruturado de desenvolvimento"
    },
    expected: ["Em desenvolvimento", "Inconclusivo", "Fragilidade relevante", "Inconclusiva", "Baixa"]
  },
  {
    id: "REAL-016 Saco para Delivery",
    input: {
      q11: "Existe parcialmente, mas não é seguido de forma consistente",
      q15: "Existe um acompanhamento, mas não há um padrão definido para a equipe",
      q20: "Sim, mas sua aplicação é inconsistente",
      q16: "Faturamento / vendas, Ticket médio, Ciclo de vendas, Pipeline / negócios em andamento",
      q17: "São acompanhados regularmente, mas sem uma rotina definida",
      q18: "Temos essa percepção, mas não dados suficientes para confirmar",
      q19: "Confio bastante",
      q21: "Concentrado, alguns vendedores respondem por uma parcela relevante do resultado",
      q22: "O desenvolvimento acontece de forma pontual ou quando surgem problemas de performance"
    },
    expected: ["Em desenvolvimento", "Inconclusivo", "Em desenvolvimento", "Inconclusiva", "Baixa"]
  },
  {
    id: "REAL-017 Essenti Company",
    input: {
      q11: "Existe parcialmente, mas não é seguido de forma consistente",
      q15: "Não temos um processo estruturado de acompanhamento",
      q20: "Existe parcialmente",
      q16: "Faturamento / vendas",
      q17: "Não existe uma rotina de acompanhamento",
      q18: "Temos essa percepção, mas não dados suficientes para confirmar",
      q19: "Confio pouco",
      q21: "Não sei dizer",
      q22: "Não existe um processo estruturado de desenvolvimento"
    },
    expected: ["Frágil", "Inconclusivo", "Inconclusivo", "Inconclusiva", "Baixa"]
  },
  {
    id: "REAL-018 Waybit Software",
    input: {
      q11: "Sim, mas ainda existem algumas inconsistências",
      q15: "Existe um processo definido, com próximos contatos e prazos estabelecidos",
      q20: "Sim, e é seguida pela equipe",
      q16: "Faturamento / vendas, Número de oportunidades, Taxa de conversão, Ticket médio, Ciclo de vendas, Pipeline / negócios em andamento, Atividades comerciais / Reuniões, Churn / cancelamento, CAC / custo de aquisição",
      q17: "São acompanhados regularmente, mas sem uma rotina definida",
      q18: "Sim, com base em dados",
      q19: "Confio totalmente",
      q21: "Muito concentrado, a maior parte do resultado depende de um ou poucos vendedores",
      q22: "Não existe um processo estruturado de desenvolvimento"
    },
    expected: ["Consistente com atenção", "Consistente com atenção", "Fragilidade relevante", "N3", "Alta"]
  }
];

for (const item of cases) {
  const result = evaluate(item.input);
  const actual = [
    result.axes.e1.classificacao,
    result.axes.e2.classificacao,
    result.axes.e3.classificacao,
    result.maturity,
    result.reliability
  ];
  assert.deepEqual(actual, item.expected, item.id + ": classificação divergente");
}
console.log("Homologação dos cinco casos reais AXIS: aprovada.");
