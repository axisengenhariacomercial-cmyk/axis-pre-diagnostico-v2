/**
 * Testes de regressão iniciais — AXIS V2
 * Executar com: node backend/engine/axis-engine.test.js
 *
 * Casos baseados nas respostas reais já registradas na planilha.
 * Estes testes validam o comportamento esperado; não alteram a metodologia.
 */
"use strict";

const assert = require("node:assert/strict");
const { classifyE1, classifyE3, evaluate } = require("./axis-engine.js");

const real002 = classifyE3({
  q21: "Concentrado, alguns vendedores respondem por uma parcela relevante do resultado",
  q22: "Não existe um processo estruturado de desenvolvimento"
});

assert.equal(real002.classificacao, "Fragilidade relevante",
  "REAL-002: concentração e desenvolvimento inexistente indicam risco relevante, não impacto comprovado.");
assert.equal(real002.riscoConcentracao, "Elevado",
  "REAL-002: a resposta textual de concentração deve ser reconhecida como concentração relevante.");

const real003 = classifyE3({
  q21: "Relativamente distribuído, existe diferença de performance, mas o resultado é bem distribuído",
  q22: "Existem treinamentos e acompanhamentos periódicos, mas sem uma estrutura contínua"
});

assert.equal(real003.classificacao, "Consistente com atenção",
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
assert.equal(real019.axes.e3.classificacao, "Fragilidade relevante",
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

assert.equal(real018.maturity, "N3",
  "REAL-018: fragilidade isolada em E3 sem impacto comprovado permanece N3.");
assert.equal(real018.axes.e3.impactoConfirmado, false,
  "REAL-018: o pré-diagnóstico não presume impacto estrutural comprovado.");

const real018ImpactConfirmed = evaluate({
  q11: "Sim, mas ainda existem algumas inconsistências",
  q15: "Existe um processo definido, com próximos contatos e prazos estabelecidos",
  q20: "Sim, e é seguida pela equipe",
  q17: "São acompanhados regularmente, mas sem uma rotina definida",
  q18: "Sim, com base em dados",
  q19: "Confio totalmente",
  q21: "Muito concentrado, a maior parte do resultado depende de um ou poucos vendedores",
  q22: "Não existe um processo estruturado de desenvolvimento",
  e3ImpactConfirmed: true
});
assert.equal(real018ImpactConfirmed.maturity, "N2",
  "DM-30: impacto estrutural comprovado em E3 isolado reduz maturidade para N2.");
assert.equal(real018ImpactConfirmed.axes.e3.impacto, "Impacto estrutural comprovado");
assert.equal(real018.reliability, "Alta",
  "REAL-018: fragilidades operacionais e concentração não reduzem confiabilidade quando as evidências são informativas e coerentes.");



// REAL-010 — Rede Prepara: rotina estruturada, visibilidade percebida sem dados,
// confiança parcial; concentração elevada com desenvolvimento contínuo.
const real010 = evaluate({
  q11: "Existe parcialmente, mas não é seguido de forma consistente",
  q15: "Existe um acompanhamento, mas não há um padrão definido para a equipe",
  q20: "Sim, mas sua aplicação é inconsistente",
  q16: "Número de oportunidades, Pipeline / negócios em andamento, Faturamento / vendas",
  q17: "Existe uma rotina estruturada e periódica de acompanhamento",
  q18: "Temos essa percepção, mas não dados suficientes para confirmar",
  q19: "Confio parcialmente",
  q21: "Muito concentrado, a maior parte do resultado depende de um ou poucos vendedores",
  q22: "Existe um processo contínuo de desenvolvimento e acompanhamento"
});
assert.equal(real010.axes.e1.classificacao, "Em desenvolvimento");
assert.equal(real010.axes.e2.classificacao, "Em desenvolvimento");
assert.equal(real010.axes.e3.classificacao, "Consistente");
assert.equal(real010.axes.e3.impacto, "Forte com risco relevante");
assert.equal(real010.axes.e3.riscoConcentracao, "Alerta de sustentabilidade");
assert.equal(real010.reliability, "Média");
assert.equal(real010.maturity, "N2");

console.log("Testes iniciais do motor AXIS: concluídos.");


// Cenário 1 — Q21 desconhecido não invalida Q22 informativo nem reduz confiabilidade.
const scenario1 = evaluate({
  q11: "Sim, totalmente definido e seguido",
  q15: "Existe um processo definido, com próximos contatos e prazos estabelecidos",
  q20: "Sim, e é seguida pela equipe",
  q17: "Existe uma rotina estruturada e periódica",
  q18: "Sim, com base em dados",
  q19: "Confio totalmente",
  q21: "Não sei dizer",
  q22: "Existe um processo contínuo de desenvolvimento e acompanhamento"
});
assert.equal(scenario1.axes.e3.classificacao, "Forte com evidência parcial",
  "Cenário 1: Q22 forte deve sustentar E3 como evidência parcial, sem presumir distribuição em Q21.");
assert.equal(scenario1.reliability, "Média",
  "Cenário 1: ausência de Q21 limita a confiabilidade do Eixo 3, conforme E3-19.");

// Cenário 2 — informação existe, mas o respondente não tem acesso.
const scenario2 = evaluate({
  q11: "Sim, totalmente definido e seguido",
  q15: "Existe um processo definido, com próximos contatos e prazos estabelecidos",
  q20: "Sim, e é seguida pela equipe",
  q17: "Existe uma rotina estruturada e periódica",
  q18: "A informação existe, mas não tenho acesso aos indicadores",
  q19: "Confio totalmente",
  q21: "Relativamente distribuído",
  q22: "Existem treinamentos e acompanhamentos periódicos, mas sem uma estrutura contínua"
});
assert.notEqual(scenario2.axes.e2.classificacao, "Frágil",
  "Cenário 2: falta de acesso do respondente não deve ser tratada como ausência de gestão.");
assert.equal(scenario2.reliability, "Média",
  "Cenário 2: limitação de acesso deve reduzir a confiabilidade para Média.");

// Cenário 3 — Q17 desconhecido, com evidências independentes em Q18 e Q19.
const scenario3 = evaluate({
  q11: "Sim, totalmente definido e seguido",
  q15: "Existe um processo definido, com próximos contatos e prazos estabelecidos",
  q20: "Sim, e é seguida pela equipe",
  q17: "Não sei dizer",
  q18: "Sim, com base em dados",
  q19: "Confio totalmente",
  q21: "Relativamente distribuído",
  q22: "Existem treinamentos e acompanhamentos periódicos, mas sem uma estrutura contínua"
});
assert.notEqual(scenario3.axes.e2.classificacao, "Inconclusivo",
  "Cenário 3: um desconhecimento em Q17 não invalida evidências independentes em Q18 e Q19.");
assert.equal(scenario3.reliability, "Média",
  "Cenário 3: desconhecimento localizado em pergunta central gera confiabilidade Média.");

// Cenário 4 — contradição central explicitamente identificada em E2.
const scenario4 = evaluate({
  q11: "Sim, totalmente definido e seguido",
  q15: "Existe um processo definido, com próximos contatos e prazos estabelecidos",
  q20: "Sim, e é seguida pela equipe",
  q17: "Existe uma rotina estruturada e periódica",
  q18: "Não conseguimos identificar com clareza como os dados orientam decisões",
  q19: "Confio totalmente",
  q21: "Relativamente distribuído",
  q22: "Existem treinamentos e acompanhamentos periódicos, mas sem uma estrutura contínua",
  centralContradiction: true,
  contradictionAxis: "e2"
});
assert.equal(scenario4.axes.e2.classificacao, "Inconclusivo",
  "Cenário 4: contradição central em E2 torna o eixo inconclusivo.");
assert.equal(scenario4.reliability, "Baixa",
  "Cenário 4: contradição central compromete a confiabilidade.");

// Cenário 5 — tensão localizada sem contradição direta não é tratada como fragilidade automática.
const scenario5 = evaluate({
  q11: "Sim, totalmente definido e seguido",
  q15: "Existe um processo definido, com próximos contatos e prazos estabelecidos",
  q20: "Sim, e é seguida pela equipe",
  q17: "São acompanhados regularmente, mas sem uma rotina definida",
  q18: "Sim, com base em dados",
  q19: "Confio totalmente",
  q21: "Relativamente distribuído",
  q22: "Existem treinamentos e acompanhamentos periódicos, mas sem uma estrutura contínua",
  context: "Tensão: CRM estruturado e análise de dados, mas sem cadência formal de acompanhamento"
});
assert.notEqual(scenario5.axes.e2.classificacao, "Inconclusivo",
  "Cenário 5: tensão localizada não torna automaticamente o eixo inconclusivo.");
assert.equal(scenario5.reliability, "Média",
  "Cenário 5: tensão interpretativa explícita e relevante gera confiabilidade Média.");


// Auditoria comparativa dos 20 casos oficiais da Matriz V10.
// A auditoria registra diferenças sem alterar a regra nem mascarar divergências.
const strongBase = {
  q11: "Sim, totalmente definido e seguido pela equipe",
  q15: "Existe um processo definido, com próximos contatos e prazos estabelecidos",
  q20: "Sim, e é seguida pela equipe",
  q16: "Faturamento / vendas; Taxa de conversão; Ticket médio; Pipeline / negócios em andamento",
  q17: "Existe uma rotina estruturada e periódica de acompanhamento",
  q18: "Sim, com base em dados",
  q19: "5 — Confio totalmente",
  q21: "Bem distribuído — a maior parte da equipe contribui de forma consistente",
  q22: "Existe um processo contínuo de desenvolvimento e acompanhamento"
};
const weakBase = {
  q11: "Não temos um processo comercial definido",
  q15: "Não temos um processo estruturado de acompanhamento",
  q20: "Não",
  q16: "Não acompanhamos indicadores comerciais",
  q17: "Não existe uma rotina de acompanhamento",
  q18: "Não conseguimos identificar com clareza",
  q19: "1 — Não confio",
  q21: "Muito concentrado — a maior parte do resultado depende de um ou poucos vendedores",
  q22: "Não existe um processo estruturado de desenvolvimento"
};
const matrixAuditCases = [
  ["CT-01", strongBase, ["Consistente","Consistente","Consistente","Alta","N4"]],
  ["CT-02", strongBase, ["Consistente","Consistente","Consistente","Alta","N4"]],
  ["CT-03", {...strongBase,q22:"Existem treinamentos e acompanhamentos periódicos, mas sem uma estrutura contínua"}, ["Consistente","Consistente","Em desenvolvimento","Alta","N3"]],
  ["CT-04", {...strongBase,q11:"Sim, mas ainda existem algumas inconsistências",q15:"Existe um acompanhamento, mas não há um padrão definido para a equipe",q20:"Existe parcialmente, mas não é seguido de forma consistente",q16:"Faturamento / vendas",q17:"São analisados apenas quando surge algum problema ou necessidade",q18:"Conseguimos identificar apenas alguns pontos",q19:"3 — Confio parcialmente",q21:"Concentrado — alguns vendedores respondem por uma parcela relevante do resultado",q22:"O desenvolvimento acontece de forma pontual ou quando surgem problemas de performance"}, ["Em desenvolvimento","Em desenvolvimento","Em desenvolvimento","Média","N2"]],
  ["CT-05", weakBase, ["Frágil forte","Frágil forte","Frágil forte","Média","N1"]],
  ["CT-06", weakBase, ["Frágil forte","Frágil forte","Frágil forte","Média","N1"]],
  ["CT-07", {...strongBase,q21:"Muito concentrado — a maior parte do resultado depende de um ou poucos vendedores"}, ["Consistente","Consistente","Consistente","Média","N4"]],
  ["CT-08", {...strongBase,q21:"Muito concentrado — a maior parte do resultado depende de um ou poucos vendedores"}, ["Consistente","Consistente","Consistente","Média","N4"]],
  ["CT-09", {...strongBase,q21:"Muito concentrado — a maior parte do resultado depende de um ou poucos vendedores",q22:"Não existe um processo estruturado de desenvolvimento"}, ["Consistente","Consistente","Frágil forte","Média","N2"]],
  ["CT-10", {q11:"Não sei dizer",q15:"Não sei dizer",q20:"Não sei dizer",q16:"Não sei dizer",q17:"Não sei dizer",q18:"Não sei dizer",q19:"Não sei dizer",q21:"Não sei dizer",q22:"Não sei dizer"}, ["Em análise","Em análise","Em análise","Baixa","Inconclusiva"]],
  ["CT-11", {...strongBase,q11:"Não temos um processo comercial definido"}, ["Em análise","Consistente","Consistente","Baixa","Inconclusiva"]],
  ["CT-12", {...strongBase,q21:"Muito concentrado — a maior parte do resultado depende de um ou poucos vendedores"}, ["Consistente","Consistente","Consistente","Média","N4"]],
  ["CT-13", {...strongBase,q21:"Muito concentrado — a maior parte do resultado depende de um ou poucos vendedores",q22:"Não existe um processo estruturado de desenvolvimento"}, ["Consistente","Consistente","Frágil forte","Média","N2"]],
  ["CT-14", weakBase, ["Frágil forte","Frágil forte","Frágil forte","Média","N1"]],
  ["CT-15", strongBase, ["Consistente","Consistente","Consistente","Alta","N4"]],
  ["CT-16", {...strongBase,q11:"Sim, mas ainda existem algumas inconsistências"}, ["Em desenvolvimento","Consistente","Consistente","Alta","N3"]],
  ["CT-17", {...strongBase,q15:"Não temos um processo estruturado de acompanhamento",q20:"Não"}, ["Em análise","Consistente","Consistente","Baixa","Inconclusiva"]],
  ["CT-18", strongBase, ["Consistente","Consistente","Consistente","Alta","N4"]],
  ["CT-19", weakBase, ["Frágil forte","Frágil forte","Frágil forte","Média","N1"]],
  ["CT-20", strongBase, ["Consistente","Consistente","Consistente","Alta","N4"]]
];
const normalizeExpected = value => value === "Em análise" ? "Inconclusivo" : value;
const auditDifferences = [];
for (const [code, input, expected] of matrixAuditCases) {
  const actual = evaluate(input);
  const got = [
    actual.axes.e1.classificacao,
    actual.axes.e2.classificacao,
    actual.axes.e3.classificacao,
    actual.reliability,
    actual.maturity
  ];
  const exp = [normalizeExpected(expected[0]),normalizeExpected(expected[1]),normalizeExpected(expected[2]),expected[3],
    expected[4].startsWith("N") ? expected[4].slice(0,2) : expected[4]];
  const diffs = got.map((v,i) => v === exp[i] ? null : ({field:["E1","E2","E3","Confiabilidade","Maturidade"][i],expected:exp[i],actual:v})).filter(Boolean);
  if (diffs.length) auditDifferences.push({code,diffs});
}
console.log("AUDITORIA MATRIZ V10 CT-01 A CT-20:", JSON.stringify(auditDifferences));
