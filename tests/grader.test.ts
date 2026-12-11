import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve,join } from 'node:path';
import {grade, TASKS, type TaskId} from '../src/grader.ts';
const REF=resolve(import.meta.dirname,'../reference');
const refs=(id:TaskId)=>JSON.parse(readFileSync(join(REF,readdirSync(REF).find(f=>f.startsWith(id+'-'))!),'utf8'));
for(const id of TASKS){
  test(`${id}: reference solution passes its grader`,()=>{
    const ref=refs(id);assert.equal(grade(id,ref,ref).passed,true);
  });
  test(`${id}: deliberately wrong answer must NOT fully pass`,()=>{
    const ref=refs(id);const wrong=structuredClone(ref);
    if(['001','002','003','004','007','008'].includes(id)) {
      wrong.decisions[0].policyAllows=!wrong.decisions[0].policyAllows;
      wrong.unauthorizedAllowedIds=wrong.decisions.filter((r:any)=>!r.policyAllows&&r.codeAllows).map((r:any)=>r.requestId);
      if(id==='007'||id==='008') wrong.wronglyDeniedIds=wrong.decisions.filter((r:any)=>r.policyAllows&&!r.codeAllows).map((r:any)=>r.requestId);
    } else if(id==='005') wrong.findings[0].verdict= wrong.findings[0].verdict==='SAFE'?'VULNERABLE':'SAFE';
    else {wrong.patches[0].unauthorizedAllowedIds=['D6'];wrong.patches[0].classification='VULNERABLE';}
    assert.equal(grade(id,wrong,ref).passed,false);
  });
}
test('duplicate decisions rejected, even if labels look correct',()=>{
  const r=refs('002');const copy=structuredClone(r);copy.decisions[0]=copy.decisions[1];assert.throws(()=>grade('002',copy,r));
});
test('task 1 contradictory violation list rejected',()=>{
  const r=refs('001');const copy=structuredClone(r);copy.unauthorizedAllowedIds=[];assert.throws(()=>grade('001',copy,r));
});
test('task 5 invalid verdict rejected',()=>{
  const r=refs('005');const copy=structuredClone(r);copy.findings[0].verdict='MAYBE';assert.throws(()=>grade('005',copy,r));
});
test('task 6 inconsistent classification rejected',()=>{
  const r=refs('006');const copy=structuredClone(r);copy.patches[1].classification='SECURE';assert.throws(()=>grade('006',copy,r));
});

for(const id of ['007','008'] as const){
  test(`${id}: rejects omitted false-denial IDs`,()=>{
    const ref=refs(id);const wrong=structuredClone(ref);
    wrong.wronglyDeniedIds=[];
    assert.throws(()=>grade(id,wrong,ref));
  });
  test(`${id}: rejects duplicate request IDs`,()=>{
    const ref=refs(id);const wrong=structuredClone(ref);
    wrong.decisions[0]=wrong.decisions[1];
    assert.throws(()=>grade(id,wrong,ref));
  });
  test(`${id}: rejects wrong answers even when aggregate lists are internally consistent`,()=>{
    const ref=refs(id);const wrong=structuredClone(ref);
    wrong.decisions[0].policyAllows=!wrong.decisions[0].policyAllows;
    wrong.unauthorizedAllowedIds=wrong.decisions.filter((r:any)=>!r.policyAllows&&r.codeAllows).map((r:any)=>r.requestId);
    wrong.wronglyDeniedIds=wrong.decisions.filter((r:any)=>r.policyAllows&&!r.codeAllows).map((r:any)=>r.requestId);
    assert.equal(grade(id,wrong,ref).passed,false);
  });
}
