const C="https://ciba1000dias-lab.github.io/ciba2.0/data/catalogo.json",S="https://ciba1000dias-lab.github.io/ciba2.0/";
const M=[[{text:"Crianza"},{text:"Informática"}],[{text:"Bienestar"},{text:"Acompañamiento"}],[{text:"Dudas"},{text:"Multimedia"}]];
const cache={data:null,at:0,pages:new Map()};
const types=[["Podcasts y audios","podcast"],["Infografías e imágenes","imagen"],["Videos educativos","video"],["Interactivos","interactivo"],["Guías y documentos","documento"]];
const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const esc=s=>String(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const kb=()=>({keyboard:M,resize_keyboard:true,is_persistent:true});
async function tg(e,m,p){const r=await fetch("https://api.telegram.org/bot"+e.TELEGRAM_BOT_TOKEN+"/"+m,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(p)});const d=await r.json();if(!d.ok)throw Error(d.description||"Telegram error");return d;}
async function say(e,id,t,x={}){return tg(e,"sendMessage",{chat_id:id,text:t,parse_mode:"HTML",disable_web_page_preview:true,...x});}
async function cat(){if(cache.data&&Date.now()-cache.at<180000)return cache.data;const r=await fetch(C,{cf:{cacheTtl:180,cacheEverything:true}});if(!r.ok)throw Error("catalog");const d=await r.json();if(!Array.isArray(d.paginas))throw Error("catalog schema");cache.data=d;cache.at=Date.now();return d;}
const pub=p=>p&&p.estado==="publicado"&&typeof p.ruta_publica==="string";
const url=p=>S+p.ruta_publica.replace(/^\/+|\/+$/g,"")+"/";
function clean(h){return String(h||"").replace(/<(script|style|noscript|svg|iframe)[^>]*>[\s\S]*?<\/\1\s*>/gi," ").replace(/<!--[\s\S]*?-->/g," ").replace(/<(br|\/p|\/div|\/h[1-6]|\/li|\/section|\/article)\b[^>]*>/gi,"\n").replace(/<[^>]+>/g," ").replace(/&nbsp;|&#160;/gi," ").replace(/&amp;/gi,"&").replace(/&lt;/gi,"<").replace(/&gt;/gi,">").replace(/&quot;/gi,'"').replace(/&#39;|&apos;/gi,"'").split("\n").map(x=>x.replace(/\s+/g," ").trim()).filter(Boolean).join("\n").trim();}
async function body(p){let c=cache.pages.get(p.ruta_publica);if(c&&Date.now()-c.at<600000)return c.text;try{const r=await fetch(url(p),{cf:{cacheTtl:600,cacheEverything:true}});if(!r.ok)return "";const t=clean(await r.text()).slice(0,18000);cache.pages.set(p.ruta_publica,{text:t,at:Date.now()});return t;}catch{return "";}}
function columnCode(value){const v=norm(value).replace(/[^a-z]/g,"");return ({c:"C",crianza:"C",i:"I",informatica:"I",b:"B",bienestar:"B",a:"A",acompanamiento:"A"})[v]||null;}
async function search(q,col){
    const d=await cat(),terms=norm(q).split(/\s+/).filter(x=>x.length>1);
    if(!terms.length)return [];
    const code=columnCode(col);
    const candidates=d.paginas.filter(p=>pub(p)&&(!code||columnCode(p.columna)===code));
    const rank=p=>{
      const title=norm(p.titulo||"");
      const meta=norm([p.titulo,p.descripcion,p.id,p.columna,p.area,p.subseccion,p.palabras_clave||[],p.temas||[],p.etiquetas||[]].flat().join(" "));
      let score=0;
      for(const t of terms){
        if(title.includes(t))score+=10;
        else if(meta.includes(t))score+=4;
      }
      if(terms.length>1&&terms.every(t=>meta.includes(t)))score+=6;
      return score;
    };
    let found=candidates.map(p=>({p,n:rank(p)})).filter(x=>x.n>0).sort((a,b)=>b.n-a.n);
    if(!found.length&&code){
      return search(q,null);
    }
    return found.slice(0,8).map(x=>x.p);
  }
  function validUrl(v){try{const u=new URL(String(v||""));return /^https?:$/.test(u.protocol)?u.href:null;}catch{return null;}}
function resources(p){const out=[],m=p.media||{};(m.fotos||[]).forEach(x=>{if(x&&typeof x.ruta==="string")out.push({type:"imagen",title:x.alt||p.titulo,url:url(p)+x.ruta.replace(/^\/+/, "")});});(m.videos||[]).forEach(x=>{if(!x||typeof x.id!=="string")return;const pr=norm(x.proveedor);let u=pr.includes("youtube")?"https://www.youtube.com/watch?v="+encodeURIComponent(x.id):pr.includes("vimeo")?"https://vimeo.com/"+encodeURIComponent(x.id):null;if(u)out.push({type:"video",title:x.titulo||p.titulo,url:u});});(p.enlaces_externos||[]).forEach(x=>{if(!x||!validUrl(x.url))return;const z=norm([x.tipo,x.titulo].join(" "));let type=/podcast|audio|mp3|episodio/.test(z)?"podcast":/infografia|imagen|poster|lamina/.test(z)?"imagen":/video|youtube|vimeo/.test(z)?"video":/interactivo|juego|quiz|cuestionario|calculadora|herramienta/.test(z)?"interactivo":/pdf|guia|documento|folleto|manual/.test(z)||/\.pdf(?:$|[?#])/i.test(x.url)?"documento":"enlace";out.push({type,title:x.titulo||p.titulo,url:x.url});});return out;}
async function allResources(type,q=""){const d=await cat(),terms=norm(q).split(/\s+/).filter(x=>x.length>2),out=[];for(const p of d.paginas.filter(pub)){for(const r of resources(p)){if(type!=="todos"&&!String(type).split(",").includes(r.type))continue;const h=norm([p.titulo,p.descripcion,p.palabras_clave||[],r.title].flat().join(" ")),score=terms.length?terms.reduce((n,t)=>n+(h.includes(t)?1:0),0):1;if(score)out.push({r,p,score});}}return out.sort((a,b)=>b.score-a.score).slice(0,50);}
async function showResources(e,id,type,q="",offset=0){
const rows=await allResources(type,q),seen=new Set(),unique=rows.filter(x=>{if(seen.has(x.r.url))return false;seen.add(x.r.url);return true;});
if(!unique.length)return say(e,id,"No encuentro recursos publicados de ese tipo"+(q?" sobre ese tema.":" en el catálogo.")+" Puedes buscar artículos relacionados.",{reply_markup:kb()});
const page=unique.slice(offset,offset+3);if(!page.length)return say(e,id,"No hay más recursos en esta búsqueda.",{reply_markup:kb()});
const lines=["<b>"+(type==="todos"?"Recursos relacionados":"Recursos CIBA")+"</b>","Te muestro "+(offset+1)+"–"+(offset+page.length)+" de "+unique.length+"."],buttons=[];
for(let i=0;i<page.length;i++){const x=page[i],u=validUrl(x.r.url),article=validUrl(url(x.p));lines.push("","<b>"+(offset+i+1)+". "+esc(x.r.title||"Recurso CIBA")+"</b>","Relacionado con: "+esc(x.p.titulo||"Contenido CIBA"));const row=[];if(u)row.push({text:"Abrir recurso "+(offset+i+1),url:u});if(article)row.push({text:"Artículo relacionado",url:article});if(row.length)buttons.push(row);}
if(offset+3<unique.length)buttons.push([{text:"Ver los siguientes 3",callback_data:"more|"+type+"|"+(offset+3)}]);
await say(e,id,lines.join("\n"),{reply_markup:{inline_keyboard:buttons}});
}async function showAnswer(e,id,q){
const ps=(await search(q)).slice(0,4),terms=norm(q).split(/\s+/).filter(x=>x.length>2);
if(!ps.length)return say(e,id,"No encuentro información publicada suficiente para responder esa duda. Prueba con otras palabras o consulta las categorías de CIBA. No voy a inventar una respuesta.",{reply_markup:kb()});
const candidates=[];
for(const p of ps){const t=await body(p),parts=t.split(/\n+/).map(x=>x.trim()).filter(x=>x.length>45);for(const part of parts){const n=norm(part),score=terms.reduce((v,w)=>v+(n.includes(w)?1:0),0);if(score)candidates.push({p,text:part,score});}}
candidates.sort((a,b)=>b.score-a.score);
const chosen=[],seen=new Set();
for(const x of candidates){if(seen.has(x.p.ruta_publica))continue;seen.add(x.p.ruta_publica);chosen.push(x);if(chosen.length===2)break;}
if(!chosen.length)return say(e,id,"Encontré contenidos relacionados, pero no pude localizar un fragmento suficientemente pertinente para responder con seguridad. Puedes explorar los artículos de esta temática.",{reply_markup:kb()});
const lines=["<b>Respuesta basada en contenidos publicados de CIBA</b>"],buttons=[];
for(let i=0;i<chosen.length;i++){const x=chosen[i],excerpt=x.text.length>650?x.text.slice(0,647)+"…":x.text;lines.push("",esc(excerpt),"<b>Fuente:</b> "+esc(x.p.titulo||"Artículo CIBA"));const u=validUrl(url(x.p));if(u)buttons.push([{text:"Consultar fuente "+(i+1),url:u}]);}
lines.push("","Si la duda requiere valorar un caso particular, consulta a un profesional. Este asistente no diagnostica ni prescribe.");
return say(e,id,lines.join("\n"),{reply_markup:buttons.length?{inline_keyboard:buttons}:kb()});
}
async function showArticles(e,id,q,col){
const ps=(await search(q,col)).slice(0,3);
if(!ps.length)return say(e,id,"No encontré un artículo publicado que responda con suficiente precisión. Prueba con otros términos o elige una categoría.",{reply_markup:kb()});
const lines=["<b>Artículos relacionados</b>","Encontré "+ps.length+" resultados relevantes."],buttons=[];
for(let i=0;i<ps.length;i++){const p=ps[i],t=await body(p),snip=t?t.slice(0,420)+(t.length>420?"…":""):String(p.descripcion||"");lines.push("","<b>"+(i+1)+". "+esc(p.titulo||p.id||"Artículo CIBA")+"</b>",esc(snip));const u=validUrl(url(p));if(u)buttons.push([{text:"Leer artículo "+(i+1),url:u}]);}
lines.push("","Contenido educativo general. No sustituye la valoración individual.");
await say(e,id,lines.join("\n"),{reply_markup:{inline_keyboard:buttons}});
}
async function showMediaMenu(e,id){return say(e,id,"<b>Multimedia CIBA</b>\n¿Qué formato deseas explorar?",{reply_markup:{inline_keyboard:[[{text:"Podcasts y audios",callback_data:"media|podcast"}],[{text:"Videos",callback_data:"media|video"}],[{text:"Infografías e imágenes",callback_data:"media|imagen"}],[{text:"Guías e interactivos",callback_data:"media|otros"}]]}});}
const safety="<b>Orientación y seguridad</b>\n\nEste asistente ofrece educación general. No realiza diagnósticos ni prescribe tratamientos. No sustituye la valoración de profesionales de salud.\n\nNo envíes nombres, fotos, teléfonos, direcciones ni datos que identifiquen a un menor.\n\nAnte dificultad respiratoria, convulsiones, pérdida de conciencia, coloración azulada, sangrado importante o deterioro marcado, busca atención médica urgente. No esperes una respuesta del bot.";
async function handle(e,m){const id=m.chat&&m.chat.id,t=String(m.text||"").trim();if(!id||!t)return;if(m.reply_to_message&&/Escribe el tema que deseas consultar/.test(m.reply_to_message.text||"")){const heading=String(m.reply_to_message.text||"").split("\n")[0].replace(/<[^>]+>/g,"").trim(),col=columnCode(heading);return showArticles(e,id,t,col);}if(/^\/(start|menu)\b/i.test(t)||/^menu$/i.test(t))return say(e,id,"<b>CIBA | Crecemos acompañándonos</b>\n\nSoy el asistente educativo de CIBA. Puedo ayudarte a encontrar artículos, podcasts, audios, infografías, videos, guías e interactivos sobre los primeros 1000 días.\n\nElige un recurso o escribe tu pregunta con palabras sencillas.",{reply_markup:kb()});if(/^(dudas)$/i.test(t))return say(e,id,"<b>¿Qué duda tienes?</b>\nEscribe tu pregunta con tus propias palabras. Buscaré primero en los contenidos publicados de CIBA.",{reply_markup:kb()});if(/^multimedia$/i.test(t))return showMediaMenu(e,id);if(/^(orientación y seguridad|seguridad)$/i.test(t))return say(e,id,safety,{reply_markup:kb()});const col=[["CRIANZA","C"],["INFORMÁTICA","I"],["BIENESTAR","B"],["ACOMPAÑAMIENTO","A"]].find(x=>norm(x[0])===norm(t));if(col)return say(e,id,"<b>"+col[0]+"</b>\nEscribe el tema que deseas consultar. Buscaré artículos de esta columna.",{reply_markup:{force_reply:true,selective:true}});const rt=types.find(x=>norm(x[0])===norm(t));if(rt)return showResources(e,id,rt[1]);if(/^buscar artículos$/i.test(t))return say(e,id,"Escribe el tema o pregunta. Buscaré entre los artículos publicados y su contenido completo.",{reply_markup:kb()});if(/^\/buscar\s+/i.test(t))return showArticles(e,id,t.replace(/^\/buscar\s+/i,""));if(/^(podcast|audio|infografia|infografias|video|videos|interactivo|interactivos|guia|guias)$/i.test(t)){const n=norm(t),type=/podcast|audio/.test(n)?"podcast":/infografia/.test(n)?"imagen":/video/.test(n)?"video":/interactivo/.test(n)?"interactivo":"documento";return showResources(e,id,type);}try{const ps=await search(t);if(ps.length)return showAnswer(e,id,t);const rs=await allResources("todos",t);if(rs.length)return showResources(e,id,"todos",t);return say(e,id,"No encontré un contenido publicado que responda con suficiente precisión. No voy a improvisar. Prueba con otros términos o elige una categoría. No incluyas datos personales de niños.",{reply_markup:kb()});}catch{return say(e,id,"Ahora mismo no puedo consultar el catálogo de CIBA. Inténtalo más tarde.",{reply_markup:kb()});}}
export default {async fetch(request,env){const u=new URL(request.url);if(u.pathname==="/health")return Response.json({ok:true,service:"ciba-asistente-telegram",tokenConfigured:!!env.TELEGRAM_BOT_TOKEN,features:["catalog-search","full-article-text","photos","podcasts","videos","interactive-links","documents","three-at-a-time","pagination"]});if(u.pathname==="/webhook-status"&&request.method==="GET"){try{const x=await tg(env,"getWebhookInfo",{});const w=x.result||{};return Response.json({ok:true,url:w.url||"",pending_update_count:w.pending_update_count??null,last_error_date:w.last_error_date??null,last_error_message:w.last_error_message??null,allowed_updates:w.allowed_updates||[]});}catch(err){return Response.json({ok:false,error:String(err)},{status:502});}}if(u.pathname==="/setup"&&request.method==="GET"){if(!env.TELEGRAM_BOT_TOKEN)return Response.json({ok:false,error:"Falta TELEGRAM_BOT_TOKEN"},{status:503});try{const x=await tg(env,"setWebhook",{url:u.origin+"/",allowed_updates:["message","edited_message","callback_query"],drop_pending_updates:false});return Response.json({ok:true,webhook:x.result});}catch(err){return Response.json({ok:false,error:String(err)},{status:502});}}if(request.method!=="POST")return new Response("CIBA Telegram assistant");if(!env.TELEGRAM_BOT_TOKEN)return new Response("Telegram token secret is not configured",{status:503});let update;try{update=await request.json();}catch{return new Response("Bad JSON",{status:400});}try{if(update.callback_query){const cq=update.callback_query;await tg(env,"answerCallbackQuery",{callback_query_id:cq.id});const bits=String(cq.data||"").split("|");if(bits[0]==="more"&&bits.length===3){const type=bits[1],offset=Math.max(0,Math.min(500,Number(bits[2])||0));await showResources(env,cq.message.chat.id,type,"",offset);}else if(bits[0]==="media"){const type=bits[1];await showResources(env,cq.message.chat.id,type==="otros"?"documento,interactivo":type);}}if(update.message)await handle(env,update.message);if(update.edited_message)await handle(env,update.edited_message);return new Response("ok");}catch(err){console.error("UPDATE_HANDLER_ERROR",String(err));return new Response("ok");}}};
