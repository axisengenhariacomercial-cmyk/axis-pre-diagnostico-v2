const HEADERS = [
  "Seu nome",
  "Nome da Empresa",
  "CNPJ",
  "Qual é o seu cargo na empresa?",
  "Qual é o segmento da sua empresa?",
  "Qual é o modelo predominante da sua operação comercial?",
  "Qual é o faturamento anual aproximado da sua empresa?",
  "Quantas pessoas atuam diretamente na área comercial?",
  "Qual é o seu e-mail profissional?",
  "WhatsApp",
  "A sua empresa tem um processo comercial estruturado, com passos definidos da oportunidade ao fechamento da venda?",
  "Quais são hoje os principais canais utilizados pela sua empresa para gerar oportunidades de venda?",
  "Como você avalia a capacidade atual da sua empresa de converter oportunidades em vendas?",
  "Em que fase da venda você perde mais oportunidades?",
  "Como sua equipe acompanha as oportunidades ao longo do processo de venda?",
  "Quais indicadores comerciais sua empresa acompanha atualmente?",
  "Como funciona a rotina de acompanhamento desses indicadores?",
  "Sua empresa consegue identificar facilmente as etapas mais e menos eficazes do processo comercial?",
  "O quanto você confia nos dados e informações que sua empresa utiliza para tomar decisões comerciais?",
  "A sua empresa usa uma metodologia comercial para qualificar e guiar vendas?",
  "Quanto do resultado comercial da sua empresa está concentrado em um ou poucos vendedores?",
  "Como sua empresa desenvolve e acompanha a evolução da equipe comercial?",
  "Onde sua equipe registra e acompanha as oportunidades de venda em andamento?",
  "Quais são hoje os principais desafios da sua operação comercial?",
  "Entre os desafios que você identificou, qual representa hoje a maior prioridade para sua empresa?",
  "Como você avalia o desempenho atual da sua empresa em relação às metas comerciais?",
  "Qual é a principal ambição da sua empresa para os próximos anos?",
  "Qual é o seu e-mail profissional?",
  "Entre os desafios que você identificou, qual representa hoje a maior prioridade para sua empresa?",
  "Submitted At",
  "Token"
];

function text(value) {
  return value == null ? "" : String(value).trim();
}
function list(value) {
  return Array.isArray(value) ? value.map(text).filter(Boolean).join(", ") : text(value);
}
function digits(value) { return String(value || "").replace(/\D/g, ""); }
function isValidCnpj(value) {
  const d = digits(value);
  if (d.length !== 14 || /^(\d)\1{13}$/.test(d)) return false;
  const check = (base, weights) => { const sum = weights.reduce((total, weight, i) => total + Number(base[i]) * weight, 0); const r = sum % 11; return r < 2 ? 0 : 11 - r; };
  const first = check(d.slice(0, 12), [5,4,3,2,9,8,7,6,5,4,3,2]);
  const second = check(d.slice(0, 12) + first, [6,5,4,3,2,9,8,7,6,5,4,3,2]);
  return Number(d[12]) === first && Number(d[13]) === second;
}
function isValidBrazilianPhone(value) {
  let d = digits(value); if (d.startsWith("55") && d.length > 11) d = d.slice(2);
  return (d.length === 10 || d.length === 11) && /^[1-9][0-9]$/.test(d.slice(0,2)) && !/^([0-9])\1+$/.test(d.slice(2));
}

function toSheetRow(payload, { submittedAt, token }) {
  const a = payload?.answers || {};
  return [
    text(a.respondentName),             // 1 Seu nome
    text(a.companyName),                // 2 Nome da Empresa
    text(a.cnpj),                       // 3 CNPJ
    text(a.role),                       // 4 Cargo
    text(a.segment),                    // 5 Segmento
    text(a.businessModel),              // 6 Modelo
    text(a.revenueRange),               // 7 Faturamento
    text(a.teamSize),                   // 8 Tamanho da equipe
    "",                                 // 9 E-mail duplicado: histórico Typeform deixa esta ocorrência vazia
    text(a.whatsapp),                   // 10 WhatsApp
    text(a.q11),                        // 11 Q11
    list(a.q12),                        // 12 Q12
    text(a.q13),                        // 13 Q13
    text(a.q14),                        // 14 Q14
    text(a.q15),                        // 15 Q15
    list(a.q16),                        // 16 Q16
    text(a.q17),                        // 17 Q17
    text(a.q18),                        // 18 Q18
    text(a.q19),                        // 19 Q19
    text(a.q20),                        // 20 Q20
    text(a.q21),                        // 21 Q21
    text(a.q22),                        // 22 Q22
    text(a.q23),                        // 23 Q23
    list(a.q24),                        // 24 Q24
    "",                                 // 25 Prioridade duplicada: histórico Typeform deixa esta ocorrência vazia
    text(a.q26),                        // 26 Q26
    text(a.q27),                        // 27 Q27
  if (!/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(text(a.email))) return "E-mail inválido. Informe um endereço como nome@empresa.com.br.";
  if (text(a.cnpj) && !isValidCnpj(a.cnpj)) return "CNPJ inválido. Informe os 14 dígitos com verificadores válidos.";
  if (!isValidBrazilianPhone(a.whatsapp)) return "WhatsApp inválido. Informe DDD e telefone brasileiro com 10 ou 11 dígitos.";
    text(a.q25),                        // 29 Prioridade (ocorrência preenchida no histórico)
    text(submittedAt),                  // 30 Submitted At
    text(token)                         // 31 Token
  ];
}

function validatePayload(payload) {
  const a = payload?.answers;
  if (!a || typeof a !== "object" || Array.isArray(a)) {
    return "Respostas ausentes ou inválidas.";
  }
  const required = [
    ["respondentName", "Seu nome"], ["companyName", "Nome da Empresa"],
    ["role", "Cargo"], ["segment", "Segmento"], ["businessModel", "Modelo comercial"],
    ["revenueRange", "Faturamento"], ["teamSize", "Tamanho da equipe"],
    ["email", "E-mail"], ["whatsapp", "WhatsApp"],
    ["q11", "Q11"], ["q12", "Q12"], ["q13", "Q13"], ["q14", "Q14"],
    ["q15", "Q15"], ["q16", "Q16"], ["q17", "Q17"], ["q18", "Q18"],
    ["q19", "Q19"], ["q20", "Q20"], ["q21", "Q21"], ["q22", "Q22"],
    ["q23", "Q23"], ["q24", "Q24"], ["q25", "Q25"], ["q26", "Q26"]
  ];
  for (const [key, label] of required) {
    const value = a[key];
    if (Array.isArray(value) ? value.length === 0 : !text(value)) return `Campo obrigatório ausente: ${label}.`;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text(a.email))) return "E-mail inválido.";
  if (!Array.isArray(a.q24) || !a.q24.includes(text(a.q25))) return "A prioridade Q25 deve corresponder a um dos desafios selecionados na Q24.";
  return null;
}

module.exports = { HEADERS, toSheetRow, validatePayload };
