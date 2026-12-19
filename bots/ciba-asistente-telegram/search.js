// Motor de búsqueda determinista de CIBA Acompaña. Sin dependencias externas.
const ALIASES = {
  lactancia: ["amamantar", "amamantamiento", "pecho", "leche materna"],
  amamantar: ["lactancia", "amamantamiento", "pecho"],
  pecho: ["lactancia", "amamantar", "leche"],
  lactar: ["lactancia", "amamantar"],
  desarrolla: ["desarrollo", "hitos", "lenguaje"],
  desarrollo: ["desarrolla", "hitos", "lenguaje infantil"],
  lenguaje: ["desarrollo infantil", "hitos del desarrollo"],
  devuelve: ["regurgitacion", "reflujo", "vomitos"],
  devolver: ["regurgitacion", "reflujo", "vomitos"],
  fotos: ["fotografias", "privacidad", "datos"],
  foto: ["fotografias", "privacidad", "datos"],
  proteger: ["privacidad", "datos personales"],
  datos: ["privacidad", "datos personales"],
  sustituir: ["evaluacion clinica", "valoracion profesional"],
  consulta: ["valoracion profesional", "atencion profesional"],
  pediatrica: ["pediatria", "infantil"],
  verificar: ["comprobar", "comprobacion"],
  confiable: ["confianza", "fiable"],
  consejo: ["informacion sanitaria"],
  gemelos: ["lactancia gemelar", "mellizos", "multiples"],
  alimentos: ["seguridad alimentaria", "alimentacion", "conservacion"],
  prende: ["prenderse", "agarre", "lactancia"],
  prenderse: ["prende", "agarre", "lactancia"],
  agarre: ["prenderse", "pecho", "amamantar"],
  rechaza: ["rechazo", "alimentario", "selectividad", "dificultades"],
  rechazo: ["rechaza", "alimentario", "selectividad"],
  llora: ["llanto", "persistente", "excesivo", "colico"],
  llanto: ["llora", "persistente", "excesivo", "colico"],
  calma: ["llanto", "persistente"],
  pida: ["pide", "demanda", "lactancia", "pecho"],
  pide: ["demanda", "lactancia", "pecho"],
  atragante: ["atragantamiento", "texturas", "cortes", "seguros"],
  atragantamiento: ["atragante", "texturas", "cortes", "seguros"],
  trozos: ["texturas", "cortes", "seguros"],
  conservar: ["conservacion", "seguridad", "alimentaria"],
  conservacion: ["conservar", "seguridad", "alimentaria"],
  segura: ["seguridad"],
  comida: ["alimentacion", "alimentos"],
  "leche materna": ["lactancia", "amamantar"],
  bebe: ["bebe", "recien nacido", "lactante", "infante"],
  recien: ["recien nacido", "neonato"],
  sueno: ["dormir", "descanso", "habito de sueno"],
  dormir: ["sueno", "descanso"],
  fiebre: ["temperatura", "febril"],
  diarrea: ["deposiciones liquidas", "evacuaciones", "gastroenteritis"],
  alimentacion: ["nutricion", "alimentar", "complementaria"],
  "alimentacion complementaria": ["ablactacion", "complementaria", "solidos"],
  embarazo: ["gestacion", "prenatal"],
  vacunas: ["vacunacion", "inmunizacion"],
  desarrollo: ["neurodesarrollo", "crecimiento", "hitos", "desarrolla", "lenguaje infantil"],
};
const STOP = new Set(["de","la","el","los","las","un","una","unos","unas","y","o","en","a","por","para","con","del","al","que","como","mi","su","me","es","se","hay","sobre","dar","cada","vez","hijo","mucho","puedo","durante","segun","desde","hasta"]);
export function normalize(value) {
  return String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}
export function columnCode(value) {
  const v=normalize(value).replace(/\s/g,"");
  return ({c:"C",crianza:"C",i:"I",informatica:"I",b:"B",bienestar:"B",a:"A",acompanamiento:"A"})[v] || null;
}
function termsFor(query) {
  const raw=normalize(query).split(/\s+/).filter(t=>t.length>1&&!STOP.has(t));
  const expanded=new Set(raw);
  for(const t of raw) for(const alias of (ALIASES[t]||[])) {
    for(const part of normalize(alias).split(/\s+/)) if(part.length>2) expanded.add(part);
  }
  return {raw,expanded:[...expanded]};
}
export function searchTerms(query) { return termsFor(query).expanded; }
function metadata(page) {
  return normalize([
    page.titulo,page.descripcion,page.id,page.columna,page.area,page.subseccion,
    ...(Array.isArray(page.palabras_clave)?page.palabras_clave:[])
  ].join(" "));
}
export function scorePage(page, query) {
  const {raw,expanded}=termsFor(query);
  if(!raw.length) return 0;
  const title=normalize(page.titulo);
  const meta=metadata(page);
  let score=0;
  for(const term of raw) {
    if(title.includes(term)) score+=12;
    else if(meta.includes(term)) score+=5;
  }
  for(const term of expanded) {
    if(raw.includes(term)) continue;
    if(title.includes(term)) score+=3;
    else if(meta.includes(term)) score+=1;
  }
  if(raw.length>1 && raw.every(t=>meta.includes(t))) score+=8;
  const phrase=normalize(query);
  if(phrase.length>3 && title.includes(phrase)) score+=12;
  return score;
}
export function searchPages(pages, query, column=null, limit=8) {
  if(!Array.isArray(pages)) return [];
  const {raw,expanded}=termsFor(query);
  if(!raw.length) return [];
  const code=columnCode(column);
  const published=pages.filter(p=>p && p.estado==="publicado" && typeof p.ruta_publica==="string");
  const rank=list=>list.map((page,index)=>({page,index,score:scorePage(page,query),matched:expanded.filter(term=>metadata(page).includes(term)).length}))
    .filter(x=>x.score>0 && x.matched >= (raw.length>1 ? 2 : 1))
    .sort((a,b)=>b.score-a.score || a.index-b.index)
    .slice(0,Math.max(1,Math.min(20,Number(limit)||8)))
    .map(x=>x.page);
  const scoped=rank(published.filter(p=>!code || columnCode(p.columna)===code));
  return scoped.length || !code ? scoped : rank(published);
}
