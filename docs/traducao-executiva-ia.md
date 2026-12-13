# AXIS — Especificação da Tradução Executiva

## Decisão de produto
A IA é uma camada de tradução linguística, não uma camada de análise. Ela melhora a leitura do cliente sem criar ou alterar conteúdo diagnóstico.

## Responsabilidades
- **Motor determinístico:** calcula classificações dos eixos, maturidade e confiabilidade.
- **Regras AXIS:** definem limites metodológicos e produzem o conteúdo técnico de origem.
- **IA:** reescreve somente blocos textuais autorizados, com fidelidade semântica.
- **Pipeline de relatório:** combina resultados fixos do motor, textos traduzidos e PDF.

## Conteúdo imutável
Identificação do caso e da empresa; classificação de cada eixo; maturidade e rótulo; confiabilidade; salvaguardas; códigos, níveis e valores calculados pelo motor. Esses campos são inseridos pelo sistema no PDF, nunca aceitos da resposta da IA como fonte de verdade.

## Conteúdo passível de tradução
Somente blocos narrativos produzidos pelo método AXIS e previstos no contrato do pipeline, como leitura executiva, análise da operação, ponto de atenção, direcionamento, conclusão e próximo passo. Blocos ausentes na origem não podem ser inventados pela IA.

## Regras de fidelidade
1. Cada afirmação deve estar apoiada no texto de origem.
2. Preservar sentido, escopo, condições e grau de certeza.
3. Preservar ressalvas, lacunas e limitações.
4. Não inferir causas, impactos, riscos, hipóteses ou recomendações.
5. Não transformar percepção em evidência ou possibilidade em fato.
6. Não alterar gravidade nem reclassificar resultados do motor.
7. Melhorar apenas clareza, fluidez, concisão e acessibilidade.

## Validação e homologação
O pipeline valida o contrato e o status de tradução antes da geração do relatório. A validação estrutural não prova equivalência semântica; a homologação deve revisar conteúdo traduzido por bloco nos casos de teste aprovados antes de liberar produção. Falha estrutural ou tradução não validada impede o envio automático.

## Escopo operacional
A tradução executiva está integrada ao pipeline de geração e envio de relatórios. A liberação operacional depende da homologação ponta a ponta descrita no runbook; não presumir aprovação editorial apenas porque o pipeline está implementado.
