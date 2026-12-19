import { detectUrgency } from "../safety.js";
import { searchTerms } from "../search.js";
import test from "node:test";
import assert from "node:assert/strict";
import { columnCode, normalize, scorePage, searchPages } from "../search.js";

const pages=[
 {id:"C1-01",titulo:"Lactancia materna exclusiva",descripcion:"Beneficios de amamantar durante los primeros seis meses",columna:"C",area:"C1",palabras_clave:["lactancia","amamantar"],estado:"publicado",ruta_publica:"c/C1/C1-01"},
 {id:"B1-02",titulo:"Alimentación complementaria",descripcion:"Introducción de alimentos y nutrición infantil",columna:"B",area:"B1",palabras_clave:["nutrición","alimentación"],estado:"publicado",ruta_publica:"b/B1/B1-02"},
 {id:"B1-03",titulo:"Sueño infantil",descripcion:"Hábitos de descanso del bebé",columna:"B",area:"B1",palabras_clave:["sueño","descanso"],estado:"publicado",ruta_publica:"b/B1/B1-03"},
 {id:"C1-99",titulo:"Borrador de lactancia",descripcion:"No publicar",columna:"C",area:"C1",palabras_clave:["lactancia"],estado:"borrador",ruta_publica:"c/C1/C1-99"},
 {id:"A1-01",titulo:"Acompañamiento familiar",descripcion:"Orientación",columna:"A",area:"A1",palabras_clave:["familia"],estado:"publicado",ruta_publica:"a/A1/A1-01"}
];

test("normaliza tildes y mayúsculas",()=>assert.equal(normalize("Lactancia Materna"),"lactancia materna"));
test("reconoce nombres y códigos de columnas",()=>{
 assert.equal(columnCode("Informática"),"I");
 assert.equal(columnCode("Acompañamiento"),"A");
 assert.equal(columnCode("B"),"B");
});
test("prioriza coincidencia en título",()=>{
 assert.ok(scorePage(pages[0],"lactancia") > scorePage(pages[0],"amamantar"));
});
test("expande sinónimos comunes",()=>{
 assert.equal(searchPages(pages,"amamantar","C")[0].id,"C1-01");
 assert.equal(searchPages(pages,"descanso","B")[0].id,"B1-03");
});
test("excluye borradores",()=>assert.equal(searchPages(pages,"lactancia","C").some(p=>p.estado!=="publicado"),false));
test("si la columna no tiene coincidencias, busca en el catálogo completo",()=>{
 assert.equal(searchPages(pages,"lactancia","B")[0].id,"C1-01");
});
test("devuelve vacío para consultas sin términos útiles",()=>assert.deepEqual(searchPages(pages,"de y la","C"),[]));
test("mantiene orden estable en empates",()=>{
 const tied=[pages[2],{...pages[2],id:"B1-04"}];
 assert.deepEqual(searchPages(tied,"descanso","B").map(p=>p.id),["B1-03","B1-04"]);
});

test("safety: detecta señales de urgencia actuales y evita falsos positivos educativos",()=>{
 assert.equal(detectUrgency("A mi bebé le cuesta respirar"),true);
 assert.equal(detectUrgency("Está convulsionando ahora"),true);
 assert.equal(detectUrgency("Quiero leer un artículo sobre convulsiones febriles"),false);
});

test("la extracción de respuestas reutiliza los sinónimos de búsqueda",()=>{
 assert.ok(searchTerms("pecho").includes("lactancia"));
});

test("safety: reconoce señales graves expresadas con otras palabras",()=>{
 assert.equal(detectUrgency("Mi hijo no puede respirar"),true);
 assert.equal(detectUrgency("Se le hunden las costillas al respirar"),true);
 assert.equal(detectUrgency("Tiene los labios morados"),true);
 assert.equal(detectUrgency("Se tragó una pila por accidente"),true);
});
test("safety: no activa una alarma ante negaciones explícitas",()=>{
 assert.equal(detectUrgency("No tiene dificultad para respirar"),false);
 assert.equal(detectUrgency("No está convulsionando"),false);
 assert.equal(detectUrgency("No presenta labios morados"),false);
 assert.equal(detectUrgency("Sin dificultad para respirar"),false);
 assert.equal(detectUrgency("No ha dejado de respirar"),false);
});

test("safety: no trata antecedentes remotos como urgencia actual",()=>{
 assert.equal(detectUrgency("Tuvo una convulsión febril hace un año"),false);
 assert.equal(detectUrgency("Perdió el conocimiento ayer, pero ahora está despierto"),false);
 assert.equal(detectUrgency("Se ahoga a veces cuando toma agua, pero ahora está bien"),false);
});
