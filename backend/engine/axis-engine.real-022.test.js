"use strict";
const assert = require("node:assert/strict");
const { evaluate } = require("./axis-engine");

const result = evaluate({
  q11: "Existe parcialmente, mas não é seguido de forma consistente",
  q15: "Não temos um processo estruturado de acompanhamento",
  q20: "Existe parcialmente",
  q16: "Faturamento / vendas, Número de oportunidades, Ticket médio",
  q17: "São acompanhados regularmente, mas sem uma rotina definida",
  q18: "Não conseguimos identificar com clareza",
  q19: "Confio parcialmente",
  q21: "Muito concentrado, a maior parte do resultado depende de um ou poucos vendedores",
  q22: "O desenvolvimento acontece de forma pontual ou quando surgem problemas de performance"
});

assert.equal(result.axes.e1.classificacao, "Frágil");
assert.equal(result.axes.e2.classificacao, "Inconclusivo");
assert.equal(result.axes.e3.classificacao, "Fragilidade relevante");
assert.equal(result.axes.e3.impactoConfirmado, undefined);
assert.equal(result.reliability, "Baixa");
assert.equal(result.maturity, "Inconclusiva");
console.log("REAL-022 — caso de homologação AXIS V2: aprovado.");
