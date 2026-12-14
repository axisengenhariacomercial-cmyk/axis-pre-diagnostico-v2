/**
 * AXIS V2 — motor determinístico (primeira implementação).
 * Escopo: classificação dos três eixos e maturidade estrutural.
 * Não usa IA, performance ou faturamento para calcular maturidade.
 * Entradas aceitam os rótulos integrais do questionário Typeform ou códigos normalizados.
 */
(function (root) {
  "use strict";

  const UNKNOWN = "Desconhecido";
  const norm = v => String(v == null ? "" : v).trim().toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ");

  function includesAny(value, terms) {
    const s = norm(value);
    return terms.some(t => s.includes(norm(t)));
  }

  function classifyProcess(v, question) {
    if (!v) return UNKNOWN;
    if (includesAny(v, ["nao sei dizer", "nao sei", "prefiro nao informar"])) return UNKNOWN;
    if (question === "q11") {
      if (includesAny(v, ["nao temos um processo comercial definido"])) return "Fragilidade forte";
      if (includesAny(v, ["sim, totalmente definido e seguido"])) return "Forte";
      if (includesAny(v, ["sim, mas ainda existem algumas inconsistencias"])) return "Atenção";
      if (includesAny(v, ["existe parcialmente", "parcialmente definido"])) return "Fragilidade";
    }
    if (question === "q15") {
      if (includesAny(v, ["nao temos um processo estruturado de acompanhamento"])) return "Fragilidade forte";
      if (includesAny(v, ["processo definido, com proximos contatos e prazos estabelecidos"])) return "Forte";
      if (includesAny(v, ["acompanhamento, mas nao ha um padrao definido"])) return "Atenção";
      if (includesAny(v, ["acompanhamento pontual", "nao ha acompanhamento"])) return "Fragilidade";
    }
    if (question === "q20") {
      if (norm(v) === "nao" || includesAny(v, ["nao existe", "nao temos metodologia"])) return "Fragilidade forte";
      if (includesAny(v, ["sim, e e seguida pela equipe"])) return "Forte";
      if (includesAny(v, ["existe parcialmente", "parcialmente", "sim, mas sua aplicacao e inconsistente"])) return "Atenção";
    }
    return UNKNOWN;
  }

  function classifyE1(a) {
    const c = [classifyProcess(a.q11, "q11"), classifyProcess(a.q15, "q15"), classifyProcess(a.q20, "q20")];
    const counts = x => c.filter(v => v === x).length;
    const strong = counts("Forte"), attention = counts("Atenção");
    const weak = counts("Fragilidade") + counts("Fragilidade forte");
    const severe = counts("Fragilidade forte"), unknown = counts(UNKNOWN);
    const key = c.join("|");
    let result = "Inconclusivo";
    // Regras específicas E1-01 a E1-15 prevalecem sobre agrupamentos gerais.
    if (key === "Forte|Forte|Forte") result = "Consistente";
    else if (strong === 2 && attention === 1) result = "Consistente com atenção";
    else if (severe === 3) result = "Frágil forte";
    else if (weak >= 2) result = "Frágil";
    else if (severe === 1 && strong === 2) result = "Tensão / investigar";
    else if (severe === 1 && strong === 1 && attention === 1) result = "Em desenvolvimento";
    else if (unknown === 3) result = "Inconclusivo";
    else if (unknown >= 2) result = "Inconclusivo";
    else if (unknown === 1 && strong === 2) result = "Consistente (preliminar)";
    else if (unknown === 1 && strong === 1) result = "Inconclusivo";
    else if (weak === 1 && strong === 2) result = "Consistente com atenção";
    // Uma Fragilidade somada a duas Atenções não possui mecanismo Forte de compensação.
    // A matriz não traz combinação nominal; aplicar leitura conservadora coerente com E1-28/29.
    else if (weak === 1 && strong === 0 && attention === 2) result = "Em desenvolvimento";
    else if (strong === 1 && attention === 2) result = "Em desenvolvimento";
    else if (attention === 3) result = "Em desenvolvimento";
    else if (weak === 1 && (strong + attention) === 2) result = "Consistente com atenção";
    else if (knownCount(c) < 2) result = "Inconclusivo";
    else if (strong >= 1 || attention >= 2) result = "Em desenvolvimento";
    return { classificacao: result, respostas: c };
  }

  function knownCount(values) { return values.filter(x => x !== UNKNOWN).length; }

  function classifyE2(a) {
    const q17 = norm(a.q17), q18 = norm(a.q18), q19 = norm(a.q19), q16 = norm(a.q16);
    const unknown = [q17,q18,q19].filter(v => !v || includesAny(v, ["nao sei dizer","nao sei"])).length;
    const centralContradiction = a.centralContradiction === true && (!a.contradictionAxis || a.contradictionAxis === "e2");
    if (centralContradiction) return { classificacao: "Inconclusivo", evidencias: { centralContradiction: true, unknown } };
    const routineStrong = includesAny(q17, ["rotina estruturada e periodica"]);
    const routineReactive = includesAny(q17, ["apenas quando surge algum problema","quando surge algum problema"]);
    const routineFragile = includesAny(q17, ["acompanhados de forma eventual", "sao acompanhados de forma eventual"]);
    const routineAbsent = includesAny(q17, ["nao existe uma rotina"]);
    const visibilityStrong = includesAny(q18, ["sim, com base em dados"]);
    const visibilityPartial = includesAny(q18, ["apenas alguns pontos", "temos essa percepcao, mas nao dados suficientes para confirmar"]);
    const visibilityAccessLimited = includesAny(q18, ["a informacao existe, mas nao tenho acesso", "a informação existe, mas não tenho acesso", "nao tenho acesso aos indicadores", "não tenho acesso aos indicadores", "outra area acompanha", "outra área acompanha"]);
    const visibilityAbsent = includesAny(q18, ["nao conseguimos identificar com clareza"]);
    const trustHigh = includesAny(q19, ["4 - confio","5 - confio","4 — boa","5 — confio totalmente"]) || /^([45])\b/.test(q19);
    const trustLow = includesAny(q19, ["1 - nao confio","2 - confio pouco","nao confio","confio pouco"]) || /^([12])\b/.test(q19);
    const trustMid = includesAny(q19, ["3 - confio","3 — confio","confio parcialmente"]) || /^3\b/.test(q19);
    const noIndicators = includesAny(q16, ["nao acompanhamos indicadores comerciais"]);
    let result = "Inconclusivo";
    if (unknown >= 2) result = "Inconclusivo";
    // Regra específica da Matriz: acompanhamento reativo + visibilidade parcial + confiança parcial.
    // Deve prevalecer sobre a regra genérica de inconclusividade por visibilidade parcial.
    else if ((routineReactive || routineFragile) && visibilityPartial && trustMid) result = "Em desenvolvimento";
    // Sem clareza sobre as etapas eficazes, rotina apenas informal e confiança parcial
    // não sustentam uma classificação positiva de gestão; preservar inconclusividade.
    else if (visibilityAbsent && !routineStrong && trustMid) result = "Inconclusivo";
    else if (routineAbsent && visibilityAbsent && (noIndicators || trustLow)) result = "Frágil";
    else if (visibilityPartial && !routineStrong && !visibilityStrong) result = "Inconclusivo";
    else if (routineStrong && visibilityStrong && trustHigh) result = "Consistente";
    else if (routineStrong && visibilityStrong && trustMid) result = "Consistente com atenção";
    else if (routineStrong && visibilityPartial && trustHigh) result = "Consistente com atenção";
    else if (routineStrong && visibilityPartial && (trustMid || includesAny(q19, ["confio parcialmente"]))) result = "Em desenvolvimento";
    else if (visibilityAccessLimited && (routineStrong || routineFragile || routineReactive) && (trustHigh || trustMid)) result = "Em desenvolvimento";
    else if (routineFragile && visibilityPartial && trustHigh) result = "Em desenvolvimento";
    else if (routineReactive && visibilityPartial && trustMid) result = "Em desenvolvimento";
    else if ((routineAbsent || routineReactive) && visibilityAbsent && trustLow) result = "Frágil";
    else if (routineStrong && visibilityStrong && trustLow) result = "Tensão relevante";
    else if (routineStrong || visibilityStrong || trustHigh) result = "Consistente com atenção";
    else if (routineReactive || visibilityPartial || trustMid) result = "Em desenvolvimento";
    return { classificacao: result, evidencias: { routineStrong, routineReactive, routineFragile, visibilityStrong, visibilityPartial, visibilityAccessLimited, trustHigh, trustMid, trustLow, unknown } };
  }

  function classifyE3(a) {
    const q21 = norm(a.q21), q22 = norm(a.q22);
    const unknown21 = !q21 || includesAny(q21, ["nao sei dizer", "nao sei"]);
    const unknown22 = !q22 || includesAny(q22, ["nao sei dizer", "nao sei"]);
    const concentrationVeryHigh = includesAny(q21, ["muito concentrado"]);
    const concentrationHigh = includesAny(q21, ["concentrado, alguns", "concentrado — alguns", "concentrado - alguns"]) ||
      (q21.includes("concentrado") && !concentrationVeryHigh);
    const distributionGood = includesAny(q21, ["bem distribuido", "relativamente distribuido"]);
    const developmentStrong = includesAny(q22, ["processo continuo de desenvolvimento e acompanhamento"]);
    const developmentAdequate = includesAny(q22, ["treinamentos e acompanhamentos periodicos", "treinamentos e acompanhamentos periódicos"]);
    const developmentFragile = includesAny(q22, ["desenvolvimento acontece de forma pontual", "nao existe um processo estruturado de desenvolvimento", "nao existe processo estruturado"]);
    const developmentSevere = includesAny(q22, ["nao existe um processo estruturado de desenvolvimento"]);
    if (unknown22) return { classificacao: "Inconclusivo", impacto: "Evidência insuficiente", riscoConcentracao: concentrationVeryHigh ? "Alerta de sustentabilidade" : "Indeterminado" };
    if (unknown21) {
      if (developmentStrong) return { classificacao: "Forte com evidência parcial", impacto: "Forte com evidência parcial", riscoConcentracao: "Indeterminado" };
      if (developmentSevere) return { classificacao: "Inconclusivo", impacto: "Evidência parcial — ausência de desenvolvimento estruturado declarada", riscoConcentracao: "Indeterminado" };
      if (developmentAdequate || developmentFragile) return { classificacao: "Em desenvolvimento", impacto: "Evidência parcial", riscoConcentracao: "Indeterminado" };
      return { classificacao: "Inconclusivo", impacto: "Evidência insuficiente", riscoConcentracao: "Indeterminado" };
    }
    if (developmentStrong) return { classificacao: "Consistente", impacto: concentrationVeryHigh ? "Forte com risco relevante" : concentrationHigh ? "Forte com risco" : "Forte", riscoConcentracao: concentrationVeryHigh ? "Alerta de sustentabilidade" : concentrationHigh ? "Atenção" : "Sem alerta elevado identificado" };
    if (developmentAdequate) return { classificacao: concentrationVeryHigh ? "Em desenvolvimento com risco relevante" : concentrationHigh ? "Em desenvolvimento" : "Consistente com atenção", impacto: concentrationVeryHigh ? "Em desenvolvimento com risco relevante" : "Consistente com atenção", riscoConcentracao: concentrationVeryHigh ? "Elevado" : concentrationHigh ? "Atenção" : "Não determinado" };
    if (developmentSevere) {
      if (concentrationVeryHigh || concentrationHigh) return { classificacao: "Fragilidade relevante", impacto: a.e3ImpactConfirmed === true ? "Impacto estrutural comprovado" : "Impacto potencial — requer validação", impactoConfirmado: a.e3ImpactConfirmed === true, riscoConcentracao: "Elevado" };
      return { classificacao: "Frágil", impacto: "Fragilidade", riscoConcentracao: "Sem alerta elevado identificado" };
    }
    if (developmentFragile) {
      if (concentrationVeryHigh) return { classificacao: "Fragilidade relevante", impacto: a.e3ImpactConfirmed === true ? "Impacto estrutural comprovado" : "Impacto potencial — requer validação", impactoConfirmado: a.e3ImpactConfirmed === true, riscoConcentracao: "Elevado" };
      if (concentrationHigh) return { classificacao: "Em desenvolvimento", impacto: "Em desenvolvimento", riscoConcentracao: "Atenção" };
      return { classificacao: "Em desenvolvimento", impacto: "Em desenvolvimento", riscoConcentracao: "Não determinado" };
    }
    return { classificacao: "Inconclusivo", impacto: "Evidência insuficiente", riscoConcentracao: concentrationVeryHigh ? "Alerta de sustentabilidade" : "Indeterminado" };
  }

  function reliability(input, axes) {
    const a = input || {};
    const q17 = norm(a.q17), q18 = norm(a.q18), q19 = norm(a.q19), q22 = norm(a.q22);
    const unknown = v => !v || includesAny(v, ["nao sei dizer", "nao sei"]);
    const centralUnknown = [a.q11,a.q15,a.q20,a.q17,a.q18,a.q19,q22].filter(unknown).length;
    const explicit = norm([a.context,a.tension,a.contradiction].filter(Boolean).join(" "));
    if (a.centralContradiction === true || includesAny(explicit, ["contradicao central","contradicao entre respostas"])) return "Baixa";
    if (axes && axes.e2 === "Inconclusivo") return "Baixa";
    if (a.contradictionAxis === "e2" && a.centralContradiction) return "Baixa";
    const e1Unknown = [a.q11,a.q15,a.q20].filter(unknown).length;
    const e2Unknown = [a.q17,a.q18,a.q19].filter(unknown).length;
    const e3Unknown = [a.q22].filter(unknown).length;
    const q21Unknown = unknown(a.q21);
    if (e1Unknown >= 2 || e2Unknown >= 2 || e3Unknown >= 1 || centralUnknown >= 3) return "Baixa";
    const limited = includesAny(q18, ["temos essa percepcao, mas nao dados suficientes", "apenas alguns pontos", "nao temos dados suficientes", "a informacao existe, mas nao tenho acesso", "nao tenho acesso aos indicadores", "outra area acompanha"]);
    const tension = includesAny(explicit, ["tensao"]);
    if (limited || tension || unknown(q17) || unknown(q19) || q21Unknown || includesAny(q19, ["nao confio","confio pouco"])) return "Média";
    return "Alta";
  }

  function classifyMaturity(axes, reliabilityLevel) {
    const e1 = axes.e1.classificacao, e2 = axes.e2.classificacao, e3 = axes.e3.classificacao;
    const vals = [e1, e2, e3];
    const inconclusive = vals.some(x => ["Inconclusivo", "Desconhecido"].includes(x));

    // Regra de evidência: não atribuir nível quando um eixo central é inconclusivo
    // ou quando a confiabilidade global foi classificada como baixa.
    if (inconclusive || reliabilityLevel === "Baixa") return "Inconclusiva";

    // Ordem e condições reproduzem a regra da aba EXECUÇÃO MOTOR da matriz oficial.
    if (e1 === "Frágil forte" &&
        ["Frágil", "Frágil forte"].includes(e2) &&
        ["Frágil", "Frágil forte", "Em desenvolvimento"].includes(e3)) return "N1";

    const severeCount = vals.filter(x => x === "Frágil forte").length;
    const fragileCount = vals.filter(x => x === "Frágil").length;
    const developingCount = vals.filter(x => x === "Em desenvolvimento").length;
    if (axes.e3.impactoConfirmado === true || severeCount >= 1 || fragileCount + developingCount >= 2 || e2 === "Frágil") return "N2";

    const consistentCount = vals.filter(x =>
      ["Consistente", "Consistente com atenção"].includes(x)
    ).length;
    if (consistentCount === 3) return "N4";

    // Regra específica já aplicada ao REAL-018: fragilidade potencial em E3,
    // sem impacto estrutural comprovado, não rebaixa isoladamente uma base
    // consistente em E1 e E2. Com impacto comprovado, a regra de N2 prevalece.
    if (
      e3 === "Fragilidade relevante" &&
      axes.e3.impactoConfirmado !== true &&
      consistentCount === 2 &&
      e1 !== "Frágil" &&
      e2 !== "Frágil"
    ) return "N3";

    if (
      consistentCount === 2 &&
      fragileCount + developingCount === 1
    ) return "N3";

    return "Inconclusiva";
  }

  function evaluate(input) {
    const a = input || {};
    const axes = {
      e1: classifyE1(a),
      e2: classifyE2(a),
      e3: classifyE3(a)
    };
    const reliabilityLevel = reliability(a, { e2: axes.e2.classificacao });
    const maturity = classifyMaturity(axes, reliabilityLevel);
    return {
      engineVersion: "0.3.1",
      maturity,
      maturityLabel: ({N1:"Estruturação",N2:"Em desenvolvimento",N3:"Estruturada",N4:"Estrutura avançada",Inconclusiva:"Inconclusiva"})[maturity],
      axes,
      reliability: reliabilityLevel,
      safeguards: [
        "Performance, faturamento e atingimento de metas não alteram a maturidade estrutural.",
        "Q21 isolada não reduz maturidade; concentração é analisada em conjunto com Q22.",
        "Fragilidade isolada em E3 só reduz para N2 quando o impacto estrutural estiver comprovado; risco potencial exige validação.",
        "Respostas desconhecidas reduzem a suficiência da evidência; não são convertidas em fragilidade."
      ]
    };
  }

  const api = { evaluate, classifyE1, classifyE2, classifyE3 };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.AXISEngine = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
