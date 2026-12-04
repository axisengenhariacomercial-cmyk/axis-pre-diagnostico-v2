# Mapeamento da planilha de respostas brutas — AXIS V2

## Fonte
Export textual da aba de respostas compartilhada pelo responsável do projeto em 04/12/2026. O cabeçalho exportado contém 29 colunas, incluindo duas ocorrências de "Qual é o seu e-mail profissional?" e duas ocorrências de "Entre os desafios que você identificou, qual representa hoje a maior prioridade para sua empresa?".

## Regra de integração
A integração deve preservar a planilha existente. Não renomear, excluir ou reordenar colunas e não sobrescrever respostas históricas.

## Cabeçalhos na ordem recebida
1. Seu nome
2. Nome da Empresa
3. CNPJ
4. Qual é o seu cargo na empresa?
5. Qual é o segmento da sua empresa?
6. Qual é o modelo predominante da sua operação comercial?
7. Qual é o faturamento anual aproximado da sua empresa?
8. Quantas pessoas atuam diretamente na área comercial?
9. Qual é o seu e-mail profissional?
10. WhatsApp
11. A sua empresa tem um processo comercial estruturado, com passos definidos da oportunidade ao fechamento da venda?
12. Quais são hoje os principais canais utilizados pela sua empresa para gerar oportunidades de venda?
13. Como você avalia a capacidade atual da sua empresa de converter oportunidades em vendas?
14. Em que fase da venda você perde mais oportunidades?
15. Como sua equipe acompanha as oportunidades ao longo do processo de venda?
16. Quais indicadores comerciais sua empresa acompanha atualmente?
17. Como funciona a rotina de acompanhamento desses indicadores?
18. Sua empresa consegue identificar facilmente as etapas mais e menos eficazes do processo comercial?
19. O quanto você confia nos dados e informações que sua empresa utiliza para tomar decisões comerciais?
20. A sua empresa usa uma metodologia comercial para qualificar e guiar vendas?
21. Quanto do resultado comercial da sua empresa está concentrado em um ou poucos vendedores?
22. Como sua empresa desenvolve e acompanha a evolução da equipe comercial?
23. Onde sua equipe registra e acompanha as oportunidades de venda em andamento?
24. Quais são hoje os principais desafios da sua operação comercial?
25. Entre os desafios que você identificou, qual representa hoje a maior prioridade para sua empresa?
26. Como você avalia o desempenho atual da sua empresa em relação às metas comerciais?
27. Qual é a principal ambição da sua empresa para os próximos anos?
28. Qual é o seu e-mail profissional? (segunda ocorrência no export)
29. Entre os desafios que você identificou, qual representa hoje a maior prioridade para sua empresa? (segunda ocorrência no export)
30. Submitted At
31. Token

## Observações
- O texto exportado apresenta 31 campos no cabeçalho, embora a primeira linha visual possa aparentar 29 devido à formatação/tabulação.
- Os campos 28 e 29 são duplicidades do export do Typeform. As respostas históricas mostram que a segunda ocorrência do e-mail contém o endereço em vários registros, enquanto a primeira ocorrência aparece vazia; a prioridade também aparece preenchida na segunda ocorrência em registros nos quais a primeira está vazia.
- Antes da implementação da API, conferir a contagem real de colunas da aba diretamente no Google Sheets e identificar o intervalo de destino. O export textual não substitui a leitura da estrutura viva da planilha.
- O payload interno do AXIS V2 deve usar chaves estáveis (por exemplo, respondentName, companyName, email, q11…q27) e um adaptador explícito deve converter essas chaves para a ordem da planilha.
- Não gravar diretamente por posição presumida sem validar o cabeçalho da aba em runtime ou contra um mapeamento versionado.
