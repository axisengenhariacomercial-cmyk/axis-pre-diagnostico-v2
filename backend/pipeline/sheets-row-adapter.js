"use strict";
const { evaluate } = require("../engine/axis-engine");

const COL = Object.freeze({
  respondentName: 0, company: 1, role: 3, segment: 4, businessModel: 5, revenueRange: 6, teamSize: 7, email: 27, q11: 10, q12: 11, q13: 12, q14: 13, q15: 14,
  q16: 15, q17: 16, q18: 17, q19: 18, q20: 19,
  q21: 20, q22: 21, q23: 22, q24: 23, q25: 28, q26: 25, q27: 26, submittedAt: 29, token: 30
});

function cell(row, index) {
  return row[index] == null ? "" : String(row[index]).trim();
}

function rowToEngineInput(row) {
  if (!Array.isArray(row) || row.length < 31) {
    throw new Error("Linha da planilha inválida: esperado mínimo de 31 colunas (A:AE).");
  }
  return {
    q11: cell(row, COL.q11),
    q12: cell(row, COL.q12),
    q13: cell(row, COL.q13),
    q14: cell(row, COL.q14),
    q15: cell(row, COL.q15),
    q16: cell(row, COL.q16),
    q17: cell(row, COL.q17),
    q18: cell(row, COL.q18),
    q19: cell(row, COL.q19),
    q20: cell(row, COL.q20),
    q21: cell(row, COL.q21),
    q22: cell(row, COL.q22),
    q23: cell(row, COL.q23),
    q24: cell(row, COL.q24),
    q25: cell(row, COL.q25),
    q26: cell(row, COL.q26),
    q27: cell(row, COL.q27)
  };
}

function processSheetRow(row) {
  const input = rowToEngineInput(row);
  const result = evaluate(input);
  return {
    submission_id: cell(row, COL.token),
    company: cell(row, COL.company),
    respondent: cell(row, COL.respondentName),
    respondent_email: cell(row, COL.email),
    profile_context: {
      role: cell(row, COL.role),
      segment: cell(row, COL.segment),
      business_model: cell(row, COL.businessModel),
      revenue_range: cell(row, COL.revenueRange),
      team_size: cell(row, COL.teamSize)
    },
    submitted_at: cell(row, COL.submittedAt),
    source_answers: input,
    fixed_results: {
      engine_version: result.engineVersion,
      maturity: result.maturity,
      maturity_label: result.maturityLabel,
      reliability: result.reliability,
      axes: {
        e1: result.axes.e1.classificacao,
        e2: result.axes.e2.classificacao,
        e3: result.axes.e3.classificacao
      },
      safeguards: result.safeguards
    }
  };
}

module.exports = { COL, rowToEngineInput, processSheetRow };
