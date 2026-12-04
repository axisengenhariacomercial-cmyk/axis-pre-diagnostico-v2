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
{id:"revenueRange",label:"Faixa de faturamento anual",type:"select",required:true,options:["Até R$ 1 milhão","R$ 1 a 5 milhões","R$ 5 a 20 milhões","R$ 20 a 50 milhões","Acima de R$ 50 milhões","Prefiro não informar"]},
{id:"teamSize",label:"Pessoas na equipe comercial",type:"number",required:true}]},
{id:"diagnostic",title:"Estrutura comercial",description:"As perguntas oficiais da V1 serão incorporadas nesta etapa.",fields:[{notice:"Perguntas diagnósticas pendentes de migração e conferência com a matriz AXIS."}]},
{id:"goals",title:"Objetivos e prioridades",description:"Objetivos e contexto de desempenho.",fields:[{notice:"Perguntas oficiais de prioridade, desempenho e ambição serão migradas da V1."}]}
];