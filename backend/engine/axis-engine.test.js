/**
 * Testes de regressão iniciais — AXIS V2
 * Executar com: node backend/engine/axis-engine.test.js
 *
 * Casos baseados nas respostas reais já registradas na planilha.
 * Estes testes validam o comportamento esperado; não alteram a metodologia.
 */
"use strict";

const assert = require("node:assert/strict");
const { classifyE1, classifyE3 } = require("./axis-engine.js");

const real002 = classifyE3({
  q21: "Concentrado, alguns vendedores respondem por uma parcela relevante do resultado",
  q22: "Não existe um processo estruturado de desenvolvimento"
});

assert.equal(real002.classificacao, "Em desenvolvimento",
  "REAL-002: desenvolvimento inexistente deve ser classificado junto da concentração observada.");
assert.equal(real002.riscoConcentracao, "Atenção",
  "REAL-002: a resposta textual de concentração deve ser reconhecida como concentração relevante.");

const real003 = classifyE3({
  q21: "Relativamente distribuído, existe diferença de performance, mas o resultado é bem distribuído",
  q22: "Existem treinamentos e acompanhamentos periódicos, mas sem uma estrutura contínua"
});

assert.equal(real003.classificacao, "Em desenvolvimento",
  "REAL-003: treinamentos e acompanhamentos periódicos sem estrutura contínua devem permanecer em desenvolvimento.");
assert.equal(real003.riscoConcentracao, "Não determinado",
  "REAL-003: distribuição relativa não deve gerar alerta de concentração.");

const unknownDevelopment = classifyE3({
  q21: "Relativamente distribuído",
  q22: "Não sei dizer"
});

assert.equal(unknownDevelopment.classificacao, "Inconclusivo",
  "Resposta desconhecida em Q22 não pode ser convertida em fragilidade.");

const real004 = classifyE1({
  q11: "",
  q15: "",
  q20: "Não sei dizer"
});

assert.equal(real004.respostas[2], "Desconhecido",
  "REAL-004: Q20 'Não sei dizer' deve permanecer como evidência desconhecida.");
assert.equal(real004.classificacao, "Inconclusivo",
  "REAL-004: sem evidência suficiente no Eixo 1, a classificação deve ser inconclusiva.");


const real019 = require("./axis-engine.js").evaluate({
  q11: "Sim, mas ainda existem algumas inconsistências",
  q15: "O acompanhamento acontece de forma pontual, quando necessário",
  q20: "Sim, mas sua aplicação é inconsistente",
  q16: "Faturamento / vendas, Taxa de conversão",
  q17: "São acompanhados de forma eventual",
  q18: "Temos essa percepção, mas não dados suficientes para confirmar",
  q19: "Confio parcialmente",
  q21: "Muito concentrado, a maior parte do resultado depende de um ou poucos vendedores",
  q22: "O desenvolvimento acontece de forma pontual ou quando surgem problemas de performance"
});

assert.equal(real019.axes.e1.classificacao, "Em desenvolvimento",
  "REAL-019: Eixo 1 deve reproduzir a Matriz de Interpretação.");
assert.equal(real019.axes.e2.classificacao, "Em desenvolvimento",
  "REAL-019: Eixo 2 deve reproduzir a Matriz de Interpretação.");
assert.equal(real019.axes.e3.classificacao, "Frágil",
  "REAL-019: Eixo 3 deve reproduzir a Matriz de Interpretação.");
assert.equal(real019.maturity, "N2",
  "REAL-019: maturidade deve reproduzir a Matriz de Interpretação.");
assert.equal(real019.reliability, "Média",
  "REAL-019: limitação explícita de evidência em Q18 deve manter confiabilidade Média.");

const real018 = require("./axis-engine.js").evaluate({
  q11: "Sim, mas ainda existem algumas inconsistências",
  q15: "Existe um processo definido, com próximos contatos e prazos estabelecidos",
  q20: "Sim, e é seguida pela equipe",
  q16: "Faturamento / vendas, Número de oportunidades, Taxa de conversão, Ticket médio, Ciclo de vendas, Pipeline/negócios em andamento, Atividades comerciais/Reuniões, Churn/cancelamento, CAC/custo de aquisição",
  q17: "São acompanhados regularmente, mas sem uma rotina definida",
  q18: "Sim, com base em dados",
  q19: "Confio totalmente",
  q21: "Muito concentrado, a maior parte do resultado depende de um ou poucos vendedores",
  q22: "Não existe um processo estruturado de desenvolvimento"
});

assert.equal(real018.maturity, "N2",
  "REAL-018: maturidade permanece N2.");
assert.equal(real018.reliability, "Alta",
  "REAL-018: fragilidades operacionais e concentração não reduzem confiabilidade quando as evidências são informativas e coerentes.");

console.log("Testes iniciais do motor AXIS: concluídos.");
