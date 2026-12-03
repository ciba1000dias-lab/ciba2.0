// Reconocimiento literal local del recetario CIBA. No usa red ni IA.
function normalizar(texto) {
  return String(texto || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');
}

const IGNORAR = new Set([
  'a','al','algo','algunos','con','como','casa','cocina','de','del','el','en','es','esta','este',
  'hay','la','las','lo','los','para','pero','por','que','quiero','tengo','tiene','un','una','unos','unas',
  'y','e','poquito','poco','poca','pedacito','pedazo','trozo','taza','cucharada','cucharadas',
  'gramos','gramo','kilo','kilos','medio','media','mitad','dos','tres','cuatro','cinco','seis',
  'siete','ocho','nueve','diez','cucharadita','cucharaditas','unidad','unidades','libra','libras'
]);

export function reconocerIngredientesLocal(texto, alimentos = []) {
  const original = normalizar(texto);
  if (!original) return { recognizedFoods: [], unknownTerms: [], clarification: 'Escribe los ingredientes que tienes.', requiresConfirmation: true, source: 'local' };

  let restante = ' ' + original + ' ';
  const recognizedFoods = [];
  const reconocidos = new Set();
  for (const alimento of alimentos) {
    if (!alimento || typeof alimento.id !== 'string' || typeof alimento.nombre !== 'string') continue;
    const aliases = [alimento.nombre, ...(Array.isArray(alimento.nombres_alternativos) ? alimento.nombres_alternativos : [])]
      .map(normalizar).filter(Boolean).sort((a, b) => b.length - a.length);
    let coincide = false;
    for (const alias of aliases) {
      const patron = ' ' + alias + ' ';
      if (restante.includes(patron)) {
        coincide = true;
        restante = restante.split(patron).join(' ');
      }
    }
    if (coincide && !reconocidos.has(alimento.id)) {
      reconocidos.add(alimento.id);
      recognizedFoods.push({ id: alimento.id, name: alimento.nombre });
    }
  }

  const unknownTerms = [...new Set(restante.split(/\s+/)
    .map(term => term.trim()).filter(term => term.length >= 3 && !IGNORAR.has(term)))].slice(0, 10);
  return {
    recognizedFoods,
    unknownTerms,
    clarification: 'Reconocimiento local: no dependimos de la inteligencia artificial. Comprueba los alimentos identificados y aclara cualquier término pendiente.',
    requiresConfirmation: true,
    source: 'local'
  };
}
