"use strict";
const assert = require("node:assert/strict");
const { evaluate } = require("./axis-engine");

// REAL-020 — submissão técnica de integração, 11/12/2026.
// Valores transcritos das respostas compartilhadas na homologação.
// O teste valida somente a saída determinística do motor; não autoriza envio ao cliente.
const result = evaluate({
  q11: "Existe parcialmente, mas não é seguido de forma consistente",
  q15: "O acompanhamento acontece de forma pontual, quando necessário",
  q20: "Não",
  q16: "Faturamento / vendas, Número de oportunidades, Atividades comerciais / Reuniões",
  q17: "São analisados apenas quando surge algum problema ou necessidade",
  q18: "Não conseguimos identificar com clareza",
  q19: "Confio pouco",
  q21: "Relativamente distribuído, existe diferença de performance, mas o resultado é bem distribuído",
  q22: "O desenvolvimento acontece de forma pontual ou quando surgem problemas de performance"
});

assert.equal(result.axes.e1.classificacao, "Frágil");
assert.equal(result.axes.e2.classificacao, "Frágil");
assert.equal(result.axes.e3.classificacao, "Em desenvolvimento");
assert.equal(result.reliability, "Média");
assert.equal(result.maturity, "N1"); // DM-06: dois eixos frágeis e nenhum eixo consistente.

console.log("REAL-020 — homologação do motor AXIS V2: aprovada.");
