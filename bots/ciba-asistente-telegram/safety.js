// Filtro preventivo inicial. No es un sistema de triaje ni sustituye la evaluación clínica.
const URGENT_PATTERNS = [
 /\b(no respira|dejo de respirar|ha dejado de respirar|no puede respirar|no logra respirar)\b/,
 /\b(le cuesta respirar|dificultad para respirar|respira con mucha dificultad|se esta ahogando|se ahoga|se le hunden las costillas|hundimiento de costillas)\b/,
 /\b(esta inconsciente|no despierta|no responde|perdio el conocimiento|ha perdido el conocimiento)\b/,
 /\b(esta convulsionando|convulsiona ahora|convulsion en curso|convulsiones en curso|se convulsiono)\b/,
 /\b(labios (azules|morados)|se puso (azul|morado)|coloracion azulada)\b/,
 /\b(sangrado abundante|sangrado que no para|sangrado incontrolable)\b/,
 /\b(ingirio|se trago|tomo por accidente).{0,45}\b(veneno|quimico|medicamento|pila|bateria)\b/,
 /\b(atragantado|no puede toser ni respirar)\b/,
];
function isExplicitlyNegated(text, index) {
 const prefix=text.slice(Math.max(0,index-42),index);
 return /\bno\s+(?:esta|tiene|presenta|hay|se observa|se aprecia|se encuentra|refiere|ha)\s*$/.test(prefix)
   || /\bsin\s*$/.test(prefix);
}
export function detectUrgency(message) {
 const text=String(message??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
 return URGENT_PATTERNS.some(pattern=>{
  const match=pattern.exec(text);
  return Boolean(match && !isExplicitlyNegated(text,match.index));
 });
}
export const URGENT_REPLY = "Por lo que describes, puede tratarse de una urgencia. Busca atención médica de inmediato o llama al servicio local de emergencias. No esperes una respuesta del bot ni intentes resolverlo por este chat. Este asistente no puede valorar el estado del niño.";
