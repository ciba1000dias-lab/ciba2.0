import test from 'node:test';
import assert from 'node:assert/strict';
import { reconocerIngredientesLocal } from '../assets/js/ciba-recetario-local.js';

const alimentos = [
  { id: 'pollo', nombre: 'Pollo', nombres_alternativos: ['carne de pollo'] },
  { id: 'calabaza', nombre: 'Calabaza', nombres_alternativos: [] },
  { id: 'boniato', nombre: 'Boniato', nombres_alternativos: ['batata'] },
  { id: 'platano', nombre: 'Plátano fruta', nombres_alternativos: ['banana', 'guineo'] }
];

test('reconoce nombres exactos, acentos y alias cubanos', () => {
  const r = reconocerIngredientesLocal('Tengo un poquito de pollo, calabaza y batata', alimentos);
  assert.deepEqual(r.recognizedFoods.map(x => x.id), ['pollo', 'calabaza', 'boniato']);
  assert.deepEqual(r.unknownTerms, []);
  assert.equal(r.source, 'local');
});

test('reconoce alias con acentos y espacios normalizados', () => {
  const r = reconocerIngredientesLocal('platano fruta y guineo', alimentos);
  assert.deepEqual(r.recognizedFoods.map(x => x.id), ['platano']);
  assert.deepEqual(r.unknownTerms, []);
});

test('no inventa alimentos y deja términos desconocidos para aclaración', () => {
  const r = reconocerIngredientesLocal('Tengo pollo y malanga', alimentos);
  assert.deepEqual(r.recognizedFoods.map(x => x.id), ['pollo']);
  assert.deepEqual(r.unknownTerms, ['malanga']);
});

test('no reconoce coincidencias parciales como alimentos confirmados', () => {
  const r = reconocerIngredientesLocal('Tengo pollito de juguete', alimentos);
  assert.deepEqual(r.recognizedFoods, []);
  assert.deepEqual(r.unknownTerms, ['pollito', 'juguete']);
});

test('maneja una entrada vacía sin generar coincidencias', () => {
  const r = reconocerIngredientesLocal('   ', alimentos);
  assert.deepEqual(r.recognizedFoods, []);
  assert.deepEqual(r.unknownTerms, []);
});
