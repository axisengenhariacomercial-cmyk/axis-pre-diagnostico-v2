const assert = require("node:assert/strict");
const { HEADERS, toSheetRow, validatePayload } = require("./sheets-mapping");

const payload = {
  answers: {
    respondentName: "Teste AXIS",
    companyName: "Empresa Teste",
    role: "CEO / Diretor",
    segment: "Tecnologia / SaaS",
    businessModel: "B2B",
    revenueRange: "R$ 1 milhão a R$ 5 milhões",
    teamSize: "2 a 5",
    cnpj: "11.222.333/0001-81",
    email: "teste@axis.com.br",
    whatsapp: "+5521987654321",
    q11: "Sim",
    q12: ["Indicação de clientes", "Parceiros / Canais"],
    q13: "Boa",
    q14: "Follow-up",
    q15: "Existe acompanhamento",
    q16: ["Faturamento / vendas", "Taxa de conversão"],
    q17: "Regular",
    q18: "Parcial",
    q19: "Confio parcialmente",
    q20: "Existe parcialmente",
    q21: "Concentrado",
    q22: "Treinamentos periódicos",
    q23: "CRM / ERP",
    q24: ["Aumentar conversão", "Gerar oportunidades"],
    q25: "Aumentar conversão",
    q26: "Atingimos metas com oscilações",
    q27: "Crescer"
  }
};

assert.equal(validatePayload(payload), null);
const row = toSheetRow(payload, { submittedAt: "04/12/2026 17:00:00", token: "token-teste-123456" });
assert.equal(HEADERS.length, 31);
assert.equal(row.length, 31);
assert.equal(row[0], "Teste AXIS");
assert.equal(row[8], "");
assert.equal(row[11], "Indicação de clientes, Parceiros / Canais");
assert.equal(row[15], "Faturamento / vendas, Taxa de conversão");
assert.equal(row[23], "Aumentar conversão, Gerar oportunidades");
assert.equal(row[24], "");
assert.equal(row[27], "teste@axis.com.br");
assert.equal(row[28], "Aumentar conversão");
assert.equal(row[29], "04/12/2026 17:00:00");
assert.equal(row[30], "token-teste-123456");
assert.match(validatePayload({answers:{}}), /Campo obrigatório ausente/);
const invalidPriority = structuredClone(payload);
invalidPriority.answers.q25 = "Aumentar ticket médio";
assert.match(validatePayload(invalidPriority), /Q25 deve corresponder/);
const invalidCnpj = structuredClone(payload); invalidCnpj.answers.cnpj = "11.222.333/0001-80";
assert.match(validatePayload(invalidCnpj), /CNPJ inválido/);
const invalidPhone = structuredClone(payload); invalidPhone.answers.whatsapp = "123";
assert.match(validatePayload(invalidPhone), /WhatsApp inválido/);
const invalidEmail = structuredClone(payload); invalidEmail.answers.email = "rafael@";
assert.match(validatePayload(invalidEmail), /E-mail inválido/);
const noCnpj = structuredClone(payload); delete noCnpj.answers.cnpj;
assert.equal(validatePayload(noCnpj), null);
console.log("Sheets mapping tests passed.");
