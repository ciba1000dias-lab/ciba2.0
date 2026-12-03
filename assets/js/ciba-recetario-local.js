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
  'siete','ocho','nueve','diez','cucharadita','cucharaditas','unidad','unidades','libra','libras',
  'cocido','cocida','cocidos','cocidas','crudo','cruda','crudos','crudas','hervido','hervida',
  'rallado','rallada','picado','picada','troceado','troceada','pelado','pelada','fresco','fresca',
  'frescos','frescas','maduro','madura','verde','pequeno','pequena','pequenos','pequenas',
  'grande','grandes','mediano','mediana','medianos','medianas','lavado','lavada','cortado','cortada'
]);

function variantesAlias(nombre) {
  const base = normalizar(nombre);
  if (!base) return [];
  const variantes = new Set([base]);
  const parentesis = base.match(/^(.*?)\s*\(([^()]*)\)\s*$/);
  if (parentesis) {
    if (parentesis[1]) variantes.add(parentesis[1].trim());
    if (parentesis[2]) variantes.add(parentesis[2].trim());
  }
  for (const alias of [...variantes]) {
    const partes = alias.split(' ');
    const ultima = partes.pop();
    if (!ultima) continue;
    let plural;
    if (ultima.endsWith('z')) plural = ultima.slice(0, -1) + 'ces';
    else if (/[aeiou]$/.test(ultima)) plural = ultima + 's';
    else if (!ultima.endsWith('s')) plural = ultima + 'es';
    if (plural) variantes.add([...partes, plural].join(' '));
  }
  return [...variantes];
}

export function reconocerIngredientesLocal(texto, alimentos = []) {
  const original = normalizar(texto);
  if (!original) return { recognizedFoods: [], unknownTerms: [], clarification: 'Escribe los ingredientes que tienes.', requiresConfirmation: true, source: 'local' };

  let restante = ' ' + original + ' ';
  const recognizedFoods = [];
  const reconocidos = new Set();
  for (const alimento of alimentos) {
    if (!alimento || typeof alimento.id !== 'string' || typeof alimento.nombre !== 'string') continue;
    const aliases = [
      ...variantesAlias(alimento.nombre),
      ...(Array.isArray(alimento.nombres_alternativos) ? alimento.nombres_alternativos.flatMap(variantesAlias) : [])
    ].filter(Boolean).sort((a, b) => b.length - a.length);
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
