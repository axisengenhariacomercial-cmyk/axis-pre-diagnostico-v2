(()=> {
const steps=window.AXIS_STEPS||[],state={step:0,answers:{},submitting:false,submissionId:null};
const $=id=>document.getElementById(id),fields=$("fields"),err=$("error"),next=$("next");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const digits=value=>String(value||"").replace(/\D/g,"");
function maskCnpj(value){const d=digits(value).slice(0,14);return d.replace(/^(\d{2})(\d)/,"$1.$2").replace(/^(\d{2}\.\d{3})(\d)/,"$1.$2").replace(/^(\d{2}\.\d{3}\.\d{3})(\d)/,"$1/$2").replace(/(\d{4})(\d)/,"$1-$2");}
function maskPhone(value){let d=digits(value);if(d.startsWith("55")&&d.length>11)d=d.slice(2);d=d.slice(0,11);if(d.length<=2)return d?"("+d:d;if(d.length<=6)return "("+d.slice(0,2)+") "+d.slice(2);if(d.length<=10)return "("+d.slice(0,2)+") "+d.slice(2,6)+"-"+d.slice(6);return "("+d.slice(0,2)+") "+d.slice(2,7)+"-"+d.slice(7);}
function validCnpj(value){const d=digits(value);if(d.length!==14||/^(\d)\1{13}$/.test(d))return false;const calc=(base,weights)=>{let sum=0;for(let i=0;i<weights.length;i++)sum+=Number(base[i])*weights[i];const r=sum%11;return r<2?0:11-r;};const first=calc(d.slice(0,12),[5,4,3,2,9,8,7,6,5,4,3,2]);const second=calc(d.slice(0,12)+first,[6,5,4,3,2,9,8,7,6,5,4,3,2]);return Number(d[12])===first&&Number(d[13])===second;}
function render(){
 const s=steps[state.step];
 $("step-label").textContent="ETAPA "+String(state.step+1).padStart(2,"0")+" · "+s.title.toUpperCase();
 $("step-title").textContent=s.title;
 $("count").textContent=(state.step+1)+" de "+steps.length;
 $("progress").style.width=((state.step+1)/steps.length*100)+"%";
 fields.innerHTML="<p>"+esc(s.description)+"</p>"+s.fields.map(f=>{
  const v=state.answers[f.id]??"";
  const label='<label'+(f.type==="checkbox"?'':' for="'+esc(f.id)+'"')+'>'+(f.question?esc(f.question)+" · ":"")+esc(f.label)+(f.required?" *":"")+"</label>";
  if(f.type==="select"){const opts=f.dependsOn==="q24"?(state.answers.q24||[]):f.options;return '<div class="field">'+label+'<select id="'+esc(f.id)+'"><option value="">'+(opts.length?"Selecione":"Selecione primeiro os desafios acima")+'</option>'+opts.map(o=>'<option value="'+esc(o)+'" '+(v===o?"selected":"")+'>'+esc(o)+'</option>').join("")+'</select></div>';}
  if(f.type==="checkbox")return '<fieldset class="field choices">'+label+f.options.map(o=>'<label class="choice"><input type="checkbox" name="'+esc(f.id)+'" value="'+esc(o)+'" '+(Array.isArray(v)&&v.includes(o)?"checked":"")+'><span>'+esc(o)+'</span></label>').join("")+'</fieldset>';
  if(f.type==="textarea")return '<div class="field">'+label+'<textarea id="'+esc(f.id)+'" rows="4" placeholder="Escreva sua resposta">'+esc(v)+'</textarea>'+(f.helper?'<p>'+esc(f.helper)+'</p>':"")+'</div>';
  const inputMode=f.mask==="cnpj"||f.mask==="phone"?'inputmode="numeric"':(f.type==="email"?'inputmode="email"':"");
  const maxLength=f.mask==="cnpj"?'maxlength="18"':(f.mask==="phone"?'maxlength="15"':(f.type==="email"?'maxlength="254"':""));
  const autoComplete=f.id==="email"?'autocomplete="email"':(f.id==="whatsapp"?'autocomplete="tel"':"");
  return '<div class="field">'+label+'<input id="'+esc(f.id)+'" type="'+esc(f.type)+'" value="'+esc(v)+'" placeholder="'+esc(f.placeholder||"")+'" '+inputMode+' '+maxLength+' '+autoComplete+' '+(f.required?'required':"")+'></div>'+(f.helper?'<p class="helper">'+esc(f.helper)+'</p>':"");
 }).join("");
 $("back").style.visibility=state.step?"visible":"hidden";
 next.textContent=state.step===steps.length-1?"Concluir":"Continuar →";
 next.disabled=state.submitting;
 err.classList.add("hidden");
}
function refreshPriorityOptions(){
 const selected=Array.from(fields.querySelectorAll('input[name="q24"]:checked')).map(x=>x.value);
 const select=$("q25");if(!select)return;
 const current=select.value;
 select.innerHTML='<option value="">'+(selected.length?"Selecione":"Selecione primeiro os desafios acima")+'</option>'+selected.map(o=>'<option value="'+esc(o)+'">'+esc(o)+'</option>').join("");
 if(selected.includes(current))select.value=current;else state.answers.q25="";
}
fields.addEventListener("input",event=>{
 const el=event.target;if(!el||!el.id)return;
 const field=steps[state.step].fields.find(item=>item.id===el.id);if(!field)return;
 if(field.mask==="cnpj")el.value=maskCnpj(el.value);
 if(field.mask==="phone")el.value=maskPhone(el.value);
 if(field.type==="email")el.value=el.value.replace(/\s/g,"").toLowerCase();
});
fields.addEventListener("change",event=>{if(event.target&&event.target.name==="q24")refreshPriorityOptions();});
function save(){
 steps[state.step].fields.forEach(f=>{
  if(f.type==="checkbox")state.answers[f.id]=Array.from(fields.querySelectorAll('input[name="'+f.id+'"]:checked')).map(x=>x.value);
  else if(!f.notice&&$(f.id))state.answers[f.id]=$(f.id).value.trim();
 });
}
function valid(){
 for(const f of steps[state.step].fields){
  const v=state.answers[f.id];
  if(f.required&&(!v||(Array.isArray(v)&&!v.length))){err.textContent="Preencha: "+f.label;err.classList.remove("hidden");return false;}
  if(f.type==="email"&&v&&!/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(v)){err.textContent="Informe um e-mail válido, como nome@empresa.com.br.";err.classList.remove("hidden");return false;}
  if(f.mask==="cnpj"&&v&&!validCnpj(v)){err.textContent="CNPJ inválido. Confira os 14 números informados.";err.classList.remove("hidden");return false;}
  if(f.mask==="phone"&&v&&!([10,11].includes(digits(v).length))){err.textContent="WhatsApp inválido. Informe DDD e telefone com 10 ou 11 números.";err.classList.remove("hidden");return false;}
 }
 err.classList.add("hidden");return true;
}
async function submit(){
 state.submitting=true;next.disabled=true;next.textContent="Enviando…";err.classList.add("hidden");
 if(!state.submissionId)state.submissionId=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():"axis-"+Date.now()+"-"+Math.random().toString(36).slice(2);
 try{
  const apiBase=String(window.AXIS_API_URL||"").replace(/\/$/, "");
  if(!apiBase)throw new Error("O formulário ainda não está conectado ao serviço de recebimento. Tente novamente mais tarde.");
  const response=await fetch(apiBase+"/submissions",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({schemaVersion:"2.0",submissionId:state.submissionId,answers:state.answers})});
  const result=await response.json().catch(()=>({}));
  if(!response.ok||!result.ok)throw new Error(result.error||"Não foi possível registrar suas respostas.");
  $("form").classList.add("hidden");$("done").classList.remove("hidden");
 }catch(error){
  err.textContent=error.message||"Falha no envio. Suas respostas continuam preenchidas; tente novamente.";
  err.classList.remove("hidden");
 }finally{
  state.submitting=false;next.disabled=false;next.textContent="Concluir";
 }
}
$("start").onclick=()=>{$("intro").classList.add("hidden");$("form").classList.remove("hidden");render();};
$("back").onclick=()=>{save();state.step--;render();};
$("next").onclick=async()=>{if(state.submitting)return;save();if(!valid())return;if(state.step<steps.length-1){state.step++;render();}else await submit();};
})();
