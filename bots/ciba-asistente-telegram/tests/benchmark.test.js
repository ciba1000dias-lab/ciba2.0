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
  for(const q of dataset.queries) assert.ok(ids.has(q.expected_id), `Objetivo inexistente en ${q.id}: ${q.expected_id}`);
});

test("banco de evaluación: calcula precisión de recuperación",()=>{
  let top1=0, recall5=0, reciprocalRank=0;
  const misses=[];
  for(const q of dataset.queries){
    const results=searchPages(fixture.pages,q.query,q.column,5);
    const rank=results.findIndex(p=>p.id===q.expected_id);
    if(rank===0) top1++;
    if(rank>=0){recall5++;reciprocalRank+=1/(rank+1);}
    else misses.push({id:q.id,query:q.query,expected:q.expected_id,got:results.map(p=>p.id)});
  }
  const n=dataset.queries.length;
  const metrics={queries:n,top1:top1/n,recallAt5:recall5/n,mrr:reciprocalRank/n,misses};
  console.log("CIBA_SEARCH_BENCHMARK",JSON.stringify(metrics));
  assert.ok(metrics.recallAt5>=0.90, `Recall@5 insuficiente: ${metrics.recallAt5.toFixed(3)}; fallos: ${JSON.stringify(misses)}`);
});
