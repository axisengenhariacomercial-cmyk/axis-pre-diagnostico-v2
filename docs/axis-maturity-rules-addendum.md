# Adendo metodológico — DM-29 e DM-30

## Princípio

A maturidade comercial não deve ser reduzida pela simples existência de uma fragilidade. O rebaixamento depende da relevância e do impacto que essa fragilidade exerce sobre a capacidade da operação de executar, gerir e sustentar resultados.

## DM-29 — Fragilidade isolada com impacto a validar

Aplicar quando:
- um único eixo apresenta fragilidade relevante ou risco potencial;
- os demais eixos preservam consistência estrutural ou consistência com atenção;
- há sinal de risco, mas não evidência suficiente de comprometimento efetivo da execução, continuidade ou sustentabilidade dos resultados.

Tratamento:
- manter N3, desde que nenhuma outra regra de rebaixamento se aplique;
- registrar a fragilidade como risco relevante;
- indicar que o impacto precisa ser validado na auditoria completa.

No pré-diagnóstico, respostas sobre concentração de resultados e ausência de desenvolvimento estruturado demonstram risco de sustentabilidade, mas não comprovam, isoladamente, que a operação já perdeu capacidade de executar ou sustentar resultados.

## DM-30 — Fragilidade isolada com impacto estrutural comprovado

Aplicar quando:
- um único eixo apresenta fragilidade relevante;
- existem evidências concretas de que ela compromete execução, continuidade ou capacidade de sustentar resultados;
- a consequência operacional é identificável e há relação causal defensável entre a fragilidade e o comprometimento.

Tratamento:
- classificar a maturidade como N2, mesmo que os outros dois eixos estejam consistentes;
- registrar a consequência operacional, a evidência e a relação causal.

Exemplos de evidências a validar na auditoria:
- a operação perde capacidade de vender quando um vendedor-chave está ausente;
- a equipe não consegue reproduzir os resultados dos melhores vendedores;
- a saída de um profissional-chave provoca instabilidade material no resultado;
- a concentração impede previsibilidade ou continuidade do pipeline.

Esses exemplos são critérios de validação, não fatos presumidos sobre qualquer respondente.

## Aplicação no Pré-Diagnóstico

O pré-diagnóstico é baseado na percepção do respondente. Portanto, na ausência de um campo explícito e validado de comprovação de impacto, o motor deve tratar a fragilidade isolada de E3 como impacto potencial a validar, não como impacto estrutural comprovado.

A confirmação de impacto deve ocorrer na auditoria completa ou por evidência adicional formalmente coletada. O motor aceita o sinal interno `e3ImpactConfirmed: true` apenas quando essa confirmação estiver fundamentada; o formulário público não deve preenchê-lo automaticamente.

## Casos de homologação

1. E3 frágil isolado, impacto não comprovado, E1/E2 consistentes ou consistentes com atenção: N3.
2. E3 frágil isolado, impacto estrutural comprovado: N2.
3. Dois ou mais eixos com limitações relevantes: aplicar as regras gerais de N2.
4. Concentração elevada com desenvolvimento contínuo: não rebaixar automaticamente.
5. Evidência insuficiente sobre impacto: não presumir impacto comprovado.
