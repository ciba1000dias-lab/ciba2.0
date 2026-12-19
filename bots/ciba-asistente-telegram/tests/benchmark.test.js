import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { searchPages } from "../search.js";

const [fixture, dataset] = await Promise.all([
  readFile(new URL("../evaluation/fixtures.es.json", import.meta.url), "utf8").then(JSON.parse),
  readFile(new URL("../evaluation/queries.es.json", import.meta.url), "utf8").then(JSON.parse)
]);

test("banco de evaluación: al menos 50 consultas y todos los objetivos existentes",()=>{
  assert.ok(dataset.queries.length>=50, `Solo hay ${dataset.queries.length} consultas`);
  const ids=new Set(fixture.pages.map(p=>p.id));
  for(const q of dataset.queries.filter(q=>q.expected_id)) assert.ok(ids.has(q.expected_id), `Objetivo inexistente en ${q.id}: ${q.expected_id}`);
});

test("banco de evaluación: calcula recuperación y capacidad de abstención",()=>{
  const positives=dataset.queries.filter(q=>q.expected_id);
  const negatives=dataset.queries.filter(q=>!q.expected_id);
  let top1=0, recall5=0, reciprocalRank=0, falsePositives=0;
  const misses=[];
  for(const q of positives){
    const results=searchPages(fixture.pages,q.query,q.column,5);
    const rank=results.findIndex(p=>p.id===q.expected_id);
    if(rank===0) top1++;
    if(rank>=0){recall5++;reciprocalRank+=1/(rank+1);}
    else misses.push({id:q.id,query:q.query,expected:q.expected_id,got:results.map(p=>p.id)});
  }
  for(const q of negatives){
    if(searchPages(fixture.pages,q.query,q.column,5).length) falsePositives++;
  }
  const metrics={totalQueries:dataset.queries.length,positiveQueries:positives.length,negativeQueries:negatives.length,top1:top1/positives.length,recallAt5:recall5/positives.length,mrr:reciprocalRank/positives.length,falsePositiveRate:negatives.length?falsePositives/negatives.length:0,misses};
  console.log("CIBA_SEARCH_BENCHMARK",JSON.stringify(metrics));
  assert.ok(metrics.mrr>=0.70, `MRR insuficiente: ${metrics.mrr.toFixed(3)}`);
  assert.ok(metrics.recallAt5>=0.90, `Recall@5 insuficiente: ${metrics.recallAt5.toFixed(3)}; fallos: ${JSON.stringify(misses)}`);
  assert.ok(metrics.falsePositiveRate<=0.20, `Demasiados falsos positivos fuera del alcance: ${metrics.falsePositiveRate.toFixed(3)}`);
});
