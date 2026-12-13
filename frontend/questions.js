/* Estrutura temporária. Perguntas oficiais e opções serão migradas da V1/matriz sem alteração semântica. */
window.AXIS_STEPS=[
{id:"company",title:"Sobre a empresa",description:"Identificação e contexto inicial.",fields:[
{id:"respondentName",label:"Seu nome",type:"text",required:true},
{id:"companyName",label:"Empresa",type:"text",required:true},
{id:"email",label:"E-mail profissional",type:"email",required:true},
{id:"role",label:"Cargo ou função",type:"text",required:true},
{id:"segment",label:"Segmento de atuação",type:"text",required:true}]},
{id:"context",title:"Contexto da operação",description:"Informações para contextualizar a leitura.",fields:[
{id:"businessModel",label:"Modelo de negócio",type:"select",required:true,options:["B2B","B2C","B2B e B2C","Outro"]},
{id:"revenueRange",label:"Faixa de faturamento anual",type:"select",required:true,options:["Até R$ 250 mil","Acima de R$ 250 mil até R$ 500 mil","Acima de R$ 500 mil até R$ 1 milhão","Acima de R$ 1 milhão até R$ 3 milhões","Acima de R$ 3 milhões até R$ 5 milhões","Acima de R$ 5 milhões até R$ 10 milhões","Acima de R$ 10 milhões até R$ 25 milhões","Acima de R$ 25 milhões até R$ 50 milhões","Acima de R$ 50 milhões até R$ 100 milhões","Acima de R$ 100 milhões","Prefiro não informar"]},
{id:"teamSize",label:"Q8 · Quantas pessoas atuam diretamente na área comercial?",type:"select",required:true,options:["1 pessoa","2 a 3 pessoas","4 a 5 pessoas","6 a 10 pessoas","11 a 20 pessoas","21 a 50 pessoas","51 a 100 pessoas","Acima de 100 pessoas"]}]},
{id:"diagnostic",title:"Estrutura comercial",description:"As perguntas oficiais da V1 serão incorporadas nesta etapa.",fields:[{notice:"Perguntas diagnósticas pendentes de migração e conferência com a matriz AXIS."}]},
{id:"goals",title:"Objetivos e prioridades",description:"Objetivos e contexto de desempenho.",fields:[{notice:"Perguntas oficiais de prioridade, desempenho e ambição serão migradas da V1."}]}
];