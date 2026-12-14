"use strict";
const assert = require("node:assert/strict");
const { processSheetRow } = require("./sheets-row-adapter");

// REAL-020 — linha A:AE transcrita da submissão técnica da homologação.
// O resultado esperado abaixo é o cálculo efetivo do motor 0.3.1,
// não a classificação histórica/legada que aparece em outras colunas da planilha.
const row = [
  "AXIS TESTE DE INTEGRAÇÃO", "AXIS TESTE DE INTEGRAÇÃO", "", "", "", "", "", "", "",
  "", "Existe parcialmente, mas não é seguido de forma consistente", "", "", "",
  "O acompanhamento acontece de forma pontual, quando necessário",
  "Faturamento / vendas, Número de oportunidades, Atividades comerciais / Reuniões",
  "São analisados apenas quando surge algum problema ou necessidade",
  "Não conseguimos identificar com clareza", "Confio pouco", "Não",
  "Relativamente distribuído, existe diferença de performance, mas o resultado é bem distribuído",
  "O desenvolvimento acontece de forma pontual ou quando surgem problemas de performance",
  "CRM / ERP", "Gerar mais oportunidades de venda, Aumentar previsibilidade", "", "Estamos frequentemente abaixo das metas", "Ter uma operação previsível", "teste@example.com", "Aumentar previsibilidade", "11/12/2026, 17:05:11",
  "8205ebf1-5aa2-4ce6-a702-e4074f04790d"
];
const result = processSheetRow(row);
assert.equal(result.submission_id, "8205ebf1-5aa2-4ce6-a702-e4074f04790d");
assert.equal(result.company, "AXIS TESTE DE INTEGRAÇÃO");
assert.equal(result.fixed_results.axes.e1, "Frágil");
assert.equal(result.fixed_results.axes.e2, "Frágil");
assert.equal(result.fixed_results.axes.e3, "Em desenvolvimento");
assert.equal(result.fixed_results.reliability, "Média");
assert.equal(result.fixed_results.maturity, "N2");
assert.equal(result.source_answers.q24, "Gerar mais oportunidades de venda, Aumentar previsibilidade");
assert.equal(result.source_answers.q25, "Aumentar previsibilidade");
assert.equal(result.source_answers.q26, "Estamos frequentemente abaixo das metas");
assert.throws(() => processSheetRow(["curta"]), /31 colunas/);
console.log("Adaptador Sheets → motor AXIS: REAL-020 processado; maturidade N2 conforme Matriz AXIS.");
