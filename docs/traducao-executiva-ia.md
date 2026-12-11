# AXIS — Especificação da Tradução Executiva

## Decisão de produto
A IA é uma camada de tradução linguística, não uma camada de análise. Ela melhora a experiência de leitura do cliente, sem criar ou alterar conteúdo diagnóstico.

## Responsabilidades
- **Motor determinístico:** calcula e mantém classificações dos eixos, maturidade e confiabilidade.
- **Regras AXIS:** definem os limites metodológicos e produzem o conteúdo técnico de origem.
- **IA:** reescreve somente os blocos textuais autorizados, com fidelidade semântica.
- **Gerador de relatório:** combina resultados fixos do motor e textos traduzidos. A IA não controla o layout nem os resultados.

## Conteúdo imutável
Identificação do caso e da empresa; classificação de cada eixo; maturidade e respectivo rótulo; confiabilidade; salvaguardas; quaisquer códigos, níveis ou valores calculados pelo motor.

Esses campos devem ser inseridos diretamente pelo sistema no PDF, nunca copiados da resposta da IA como fonte de verdade.

## Conteúdo passível de tradução
Somente os blocos narrativos previamente produzidos e aprovados pelo método AXIS: leitura executiva, análise da operação, principal ponto de atenção, direcionamento executivo, conclusão e próximo passo. O sistema pode omitir um bloco que não exista na origem; a IA não pode criá-lo.

## Regras de fidelidade
1. Cada afirmação na saída deve estar apoiada pelo texto de origem.
2. Preservar integralmente sentido, escopo, condições e grau de certeza.
3. Preservar ressalvas, lacunas e limitações.
4. Não inferir causas, impactos, riscos, hipóteses ou recomendações.
5. Não transformar percepção em evidência ou possibilidade em fato.
6. Não aumentar nem reduzir a gravidade de uma constatação.
7. Não alterar nem reclassificar resultados do motor.
8. Melhorar apenas clareza, fluidez, concisão linguística e acessibilidade.

## Validação
- Validar JSON e esquema de saída.
- Conferir identidade do caso e empresa.
- Comparar resultados fixos com a entrada; qualquer divergência reprova a saída.
- Exigir todos os blocos previstos no contrato, sem campos adicionais.
- Se houver erro estrutural, resposta inválida ou falha de geração, não publicar o relatório automaticamente. Usar texto técnico original ou encaminhar para revisão humana.
- A validação estrutural não prova equivalência semântica. A homologação semântica deve comparar texto original e tradução, por bloco, nos cinco casos reais antes de liberar produção.

## Fora do escopo desta etapa
Esta especificação e o contrato estrutural não conectam ainda a API OpenAI, o fluxo de geração de PDF ou o envio de e-mail. A integração ponta a ponta será uma etapa posterior.
