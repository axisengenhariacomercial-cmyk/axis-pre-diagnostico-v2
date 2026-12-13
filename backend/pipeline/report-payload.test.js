"use strict";
const assert = require("node:assert/strict");
const { buildReportPayload } = require("./report-payload");
const row = [
  "AXIS TESTE DE INTEGRAÇÃO", "AXIS TESTE DE INTEGRAÇÃO", "", "", "", "", "", "", "",
  "", "Existe parcialmente, mas não é seguido de forma consistente", "", "", "",
  "O acompanhamento acontece de forma pontual, quando necessário",
  "Faturamento / vendas, Número de oportunidades, Atividades comerciais / Reuniões",
  "São analisados apenas quando surge algum problema ou necessidade",
  "Não conseguimos identificar com clareza", "Confio pouco", "Não",
  "Relativamente distribuído, existe diferença de performance, mas o resultado é bem distribuído",
  "O desenvolvimento acontece de forma pontual ou quando surgem problemas de performance",
  "", "", "", "", "", "teste@example.com", "", "11/12/2026, 17:05:11",
  "8205ebf1-5aa2-4ce6-a702-e4074f04790d"
];
const report = buildReportPayload(row);
assert.equal(report.id, "8205ebf1-5aa2-4ce6-a702-e4074f04790d");
assert.equal(report.maturity, "N2 — Em desenvolvimento");
assert.equal(report.reliability, "Média");
assert.equal(report.axes.length, 3);
assert.deepEqual(report.attention_axes.map(item => item.key), ["e1", "e2", "e3"]);
assert.equal(report.directions.length, 3);
assert.match(report.executive, /exclusivamente nas respostas declaradas/);
assert.match(report.executive, /N2 — Em desenvolvimento/);
assert.match(report.attention, /Eixo 2 — Indicadores e gestão/);
assert.equal(report.report_status, "EDITORIAL_TEMPLATE_APPROVED");
assert.equal(report.source_answers.q20, "Não");
console.log("Payload de relatório AXIS: REAL-020 estruturado; modelo editorial aprovado e pronto para tradução.");
