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
    const c = [
      classifyProcess(a.q11, "q11"),
      classifyProcess(a.q15, "q15"),
      classifyProcess(a.q20, "q20")
    ];
    const known = c.filter(x => x !== UNKNOWN);
    const strong = c.filter(x => x === "Forte").length;
    const attention = c.filter(x => x === "Atenção").length;
    const weak = c.filter(x => x === "Fragilidade" || x === "Fragilidade forte").length;
    const severe = c.filter(x => x === "Fragilidade forte").length;
    let result;
    if (known.length < 2) result = "Inconclusivo";
    else if (severe >= 2 || (severe === 1 && attention >= 2) || weak >= 2) result = "Frágil";
    else if (strong === 3) result = "Consistente";
    else if (strong === 2 && attention === 1) result = "Consistente com atenção";
    else if (strong >= 1 && weak === 1 && attention === 0) result = "Consistente com atenção";
    else if (strong >= 1 || attention >= 2) result = "Em desenvolvimento";
    else result = "Inconclusivo";
    if (known.length === 2 && strong === 2) result = "Consistente (preliminar)";
    return { classificacao: result, respostas: c };
  }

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
    const trustLow = includesAny(q19, ["1 - nao confio","2 - confio pouco"]) || /^([12])\b/.test(q19);
    const trustMid = includesAny(q19, ["3 - confio","3 — confio"]) || /^3\b/.test(q19);
    const noIndicators = includesAny(q16, ["nao acompanhamos indicadores comerciais"]);
    let result = "Inconclusivo";
    if (unknown >= 2) result = "Inconclusivo";
    else if (routineAbsent && visibilityAbsent && (noIndicators || trustLow)) result = "Frágil";
    else if (routineStrong && visibilityStrong && trustHigh) result = "Consistente";
    else if (routineStrong && visibilityStrong && trustMid) result = "Consistente com atenção";
    else if (routineStrong && visibilityPartial && trustHigh) result = "Consistente com atenção";
    else if (visibilityAccessLimited && (routineStrong || routineFragile || routineReactive) && (trustHigh || trustMid)) result = "Em desenvolvimento";
    else if (routineFragile && visibilityPartial && trustHigh) result = "Em desenvolvimento";
    else if (routineReactive && visibilityPartial && trustMid) result = "Em desenvolvimento";
    else if ((routineAbsent || routineReactive) && (visibilityAbsent || visibilityPartial) && trustLow) result = "Frágil";
    else if (routineStrong && visibilityStrong && trustLow) result = "Tensão relevante";
    else if (routineStrong || visibilityStrong || trustHigh) result = "Consistente com atenção";
    else if (routineReactive || visibilityPartial || trustMid) result = "Em desenvolvimento";
    return { classificacao: result, evidencias: { routineStrong, routineReactive, routineFragile, visibilityStrong, visibilityPartial, visibilityAccessLimited, trustHigh, trustMid, trustLow, unknown } };
  }

  function classifyE3(a) {
    const q21 = norm(a.q21), q22 = norm(a.q22);
    if (!q22 || includesAny(q22, ["nao sei dizer","nao sei"])) return { classificacao: "Inconclusivo", riscoConcentracao: "Indeterminado" };
    const developmentStrong = includesAny(q22, ["processo continuo de desenvolvimento e acompanhamento"]);
    const developmentFragile = includesAny(q22, ["nao existe um processo estruturado","nao existe processo estruturado","nao existe um processo", "desenvolvimento acontece de forma pontual"]);
    const developmentNone = includesAny(q22, ["nao existe um processo estruturado de desenvolvimento"]);
    const concentrationVeryHigh = includesAny(q21, ["muito concentrado"]);
    const concentrationHigh = q21.includes("concentrado") && q21.includes("vendedores");
    if (developmentStrong) return { classificacao: "Consistente", riscoConcentracao: concentrationVeryHigh ? "Alerta de dependência" : "Sem alerta elevado identificado" };
    if (developmentNone && concentrationVeryHigh) return { classificacao: "Frágil forte", riscoConcentracao: "Elevado" };
    if (developmentFragile && concentrationVeryHigh) return { classificacao: "Frágil", riscoConcentracao: "Elevado" };
    if (developmentFragile) return { classificacao: "Em desenvolvimento", riscoConcentracao: concentrationHigh ? "Atenção" : "Não determinado" };
    if (includesAny(q22, ["treinamentos e acompanhamentos periodicos"])) return { classificacao: "Em desenvolvimento", riscoConcentracao: concentrationVeryHigh ? "Alerta de dependência" : "Não determinado" };
    return { classificacao: "Inconclusivo", riscoConcentracao: concentrationVeryHigh ? "Alerta de dependência" : "Indeterminado" };
  }

  function reliability(input, axes) {
    const a = input || {};
    const q17 = norm(a.q17), q18 = norm(a.q18), q19 = norm(a.q19);
    const e2Unknown = [q17, q18, q19].filter(v =>
      !v || includesAny(v, ["nao sei dizer", "nao sei"])
    ).length;
    const explicitContext = norm(a.context || a.tension || a.contradiction);

    // Contradição central compromete a interpretação; não escolher uma resposta arbitrariamente.
    if (a.centralContradiction === true ||
        includesAny(explicitContext, ["contradicao central", "contradicao entre respostas"])) {
      return "Baixa";
    }

    // Inconclusão em eixo central ou múltiplas lacunas relevantes pode inviabilizar a leitura.
    if (Object.values(axes).some(x => x === "Inconclusivo") || e2Unknown >= 2) {
      return "Baixa";
    }

    const limitedVisibility = includesAny(q18, [
      "temos essa percepcao, mas nao dados suficientes para confirmar",
      "apenas alguns pontos",
      "nao temos dados suficientes"
    ]);
    const accessLimited = includesAny(q18, [
      "a informacao existe, mas nao tenho acesso",
      "nao tenho acesso aos indicadores",
      "outra area acompanha"
    ]);
    const q17Unknown = !q17 || includesAny(q17, ["nao sei dizer", "nao sei"]);
    const relevantTension = includesAny(explicitContext, ["tensao"]);

    // Limitações localizadas de evidência, acesso ou tensão interpretativa: média.
    if (relevantTension || limitedVisibility || accessLimited || q17Unknown) return "Média";

    // Fragilidade operacional, concentração ou ausência de rotina formal, isoladamente,
    // não reduzem a confiabilidade quando as evidências são informativas e coerentes.
    return "Alta";
  }

  function classifyMaturity(axes, e3) {
    const vals = [axes.e1.classificacao, axes.e2.classificacao, axes.e3.classificacao];
    if (axes.e2.classificacao === "Inconclusivo" || vals.filter(x => x === "Inconclusivo").length >= 2) return "Inconclusiva";
    const fragile = vals.filter(x => ["Frágil","Frágil forte"].includes(x)).length;
    const developing = vals.filter(x => ["Em desenvolvimento","Consistente com atenção","Tensão relevante"].includes(x)).length;
    if (fragile >= 2 && vals.every(x => x !== "Inconclusivo")) return "N1";
    if (fragile === 1 || developing >= 2) return "N2";
    if (developing === 1 || vals.includes("Consistente (preliminar)")) return "N3";
    if (vals.every(x => ["Consistente","Consistente com atenção"].includes(x)) &&
        axes.e2.classificacao === "Consistente" &&
        !["Frágil","Frágil forte"].includes(axes.e3.classificacao)) return "N4";
    return "N2";
  }

  function evaluate(input) {
    const a = input || {};
    const axes = {
      e1: classifyE1(a),
      e2: classifyE2(a),
      e3: classifyE3(a)
    };
    const maturity = classifyMaturity(axes, axes.e3);
    return {
      engineVersion: "0.1.0",
      maturity,
      maturityLabel: ({N1:"Estruturação",N2:"Em desenvolvimento",N3:"Estruturada",N4:"Estrutura avançada",Inconclusiva:"Inconclusiva"})[maturity],
      axes,
      reliability: reliability(a, {e1:axes.e1.classificacao,e2:axes.e2.classificacao,e3:axes.e3.classificacao}),
      safeguards: [
        "Performance, faturamento e atingimento de metas não alteram a maturidade estrutural.",
        "Q21 isolada não reduz maturidade; concentração é analisada em conjunto com Q22.",
        "Respostas desconhecidas reduzem a suficiência da evidência; não são convertidas em fragilidade."
      ]
    };
  }

  const api = { evaluate, classifyE1, classifyE2, classifyE3 };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.AXISEngine = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
