// Filtro preventivo conservador para señales de urgencia expresadas como situación actual.
const URGENT_PATTERNS = [
 /\b(no respira|dejo de respirar|ha dejado de respirar)\b/i,
 /\b(le cuesta respirar|dificultad para respirar|respira con mucha dificultad|se esta ahogando|se ahoga)\b/i,
 /\b(esta inconsciente|no despierta|no responde|perdio el conocimiento|ha perdido el conocimiento)\b/i,
 /\b(esta convulsionando|convulsiona|tuvo una convulsion|presenta convulsiones|se convulsiono)\b/i,
 /\b(labios (azules|morados)|se puso (azul|morado))\b/i,
 /\b(sangrado (abundante|que no para|incontrolable))\b/i,
 /\b(ingirio|se trago|tomo por accidente).{0,45}\b(veneno|quimico|medicamento|pila|bateria)\b/i,
];
export function detectUrgency(message) {
 const text=String(message??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
 return URGENT_PATTERNS.some(pattern=>pattern.test(text));
}
export const URGENT_REPLY = "Por lo que describes, puede tratarse de una urgencia. Busca atención médica de inmediato o llama al servicio local de emergencias. No esperes una respuesta del bot ni intentes resolverlo por este chat. Este asistente no puede valorar el estado del niño.";
