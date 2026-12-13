# Mapeamento da planilha de respostas brutas — AXIS V2

## Fonte e estrutura confirmadas
A aba de respostas do Google Sheets foi conferida no ambiente real. O intervalo de integração é A:AE, com 31 colunas; a coluna AE contém o Token. O pipeline lê esse intervalo em modo somente leitura e o Worker grava novas respostas.

## Regra de integração
Preservar a planilha existente. Não renomear, excluir ou reordenar colunas e não sobrescrever respostas históricas. A integração valida os 31 cabeçalhos esperados antes de operar.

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
O export do Typeform contém duplicidades dos campos de e-mail e prioridade. O mapeamento e a lógica do adaptador devem preservar a ordem efetiva da planilha e tratar as duas ocorrências conforme os dados recebidos, sem presumir que a primeira ocorrência esteja sempre preenchida.
