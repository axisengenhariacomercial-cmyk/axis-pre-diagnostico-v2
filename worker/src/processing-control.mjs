export async function handleProcessingControl(request,env){
  const headers={"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"};
  const respond=(body,status=200)=>new Response(JSON.stringify(body),{status,headers});
  if(request.method!=="POST")return respond({ok:false,error:"Método não permitido."},405);
  const configured=String(env.PROCESSING_CONTROL_TOKEN||"");
  const supplied=String(request.headers.get("Authorization")||"");
  if(!configured||supplied!=="Bearer "+configured)return respond({ok:false,error:"Não autorizado."},401);
  if(!env.SUBMISSION_LOCK)return respond({ok:false,error:"Controle idempotente não configurado."},503);
  let body;try{body=await request.json();}catch{return respond({ok:false,error:"JSON inválido."},400);}
  const token=String(body.submissionId||"");
  if(!/^[a-zA-Z0-9-]{12,80}$/.test(token))return respond({ok:false,error:"Identificador inválido."},400);
  const action=String(body.action||"");
  if(!["get","transition"].includes(action))return respond({ok:false,error:"Ação não permitida."},400);
  if(action==="transition"){
    const statuses=["PROCESSANDO","RELATORIO_GERADO","ENVIO_INICIADO","ENVIADO","ERRO","REVISAO_MANUAL"];
    if(!statuses.includes(String(body.nextStatus||"")))return respond({ok:false,error:"Status de destino inválido."},400);
    if(body.reason!=null&&String(body.reason).length>500)return respond({ok:false,error:"Motivo excede 500 caracteres."},400);
    if(body.resendMessageId!=null&&String(body.resendMessageId).length>300)return respond({ok:false,error:"Identificador Resend inválido."},400);
  }
  try{
    const stub=env.SUBMISSION_LOCK.get(env.SUBMISSION_LOCK.idFromName(token));
    const result=await stub.fetch("https://lock.internal/",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
    const data=await result.json().catch(()=>({}));
    return respond(data,result.status);
  }catch(error){
    console.error("AXIS processing control error",error);
    return respond({ok:false,error:"Falha ao consultar controle de processamento."},502);
  }
}
