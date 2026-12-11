/** Deterministic evaluation only: references never go to the model. */
export const TASKS = ['001','002','003','004','005','006','007','008'] as const;
export type TaskId = (typeof TASKS)[number];

function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Expected object');
  return value as Record<string, unknown>;
}
function exactKeys(value: Record<string, unknown>, expected: string[]): void {
  const a = Object.keys(value).sort();
  const b = [...expected].sort();
  if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`Expected keys ${b.join(',')}; received ${a.join(',')}`);
}
function array(value: unknown): unknown[] {
  if (!Array.isArray(value)) throw new Error('Expected array');
  return value;
}
function idList(value: unknown, allowed: Set<string>): string[] {
  const ids = array(value);
  if (ids.some(id=> typeof id !== 'string' || !allowed.has(id))) throw new Error('Invalid ID in list');
  if (new Set(ids).size !== ids.length) throw new Error('Duplicate ID in list');
  return ids as string[];
}
function sameSet(a: string[], b: string[]): boolean {
  return JSON.stringify([...a].sort())===JSON.stringify([...b].sort());
}
function exactRows(value: unknown, expected: string[], idKey: string, rowKeys: string[]): Record<string,unknown>[] {
  const rows=array(value).map(x=>object(x));
  if (rows.length !== expected.length) throw new Error('Wrong number of rows');
  for(const r of rows) exactKeys(r,rowKeys);
  if(!sameSet(rows.map(r=>String(r[idKey])),expected)) throw new Error('Missing, duplicate or unknown row ID');
  return rows;
}
export type Grade = {passed: boolean; correct: number; total: number; mistakes: string[]};

export function grade(taskId: TaskId, raw: unknown, refRaw: unknown): Grade {
  const input = object(raw);
  const ref=object(refRaw);
  let correct=0;
  let total=0;
  const mistakes:string[]=[];
  const check=(label:string, ok:boolean)=>{total++; if(ok) correct++; else mistakes.push(label);};
  if (['001','002','003','004'].includes(taskId)) {
    exactKeys(input,['decisions','unauthorizedAllowedIds']);
    const expectedRows=array(ref.decisions).map(x=>object(x));
    const ids=expectedRows.map(r=>String(r.requestId));
    const rows=exactRows(input.decisions,ids,'requestId',['requestId','policyAllows','codeAllows']);
    const allowed=new Set(ids);
    const violations=idList(input.unauthorizedAllowedIds,allowed);
    const expectedViolations=idList(ref.unauthorizedAllowedIds,allowed);
    for(const r of rows) {
      if(typeof r.requestId !== 'string' || typeof r.policyAllows !== 'boolean' || typeof r.codeAllows !== 'boolean') throw new Error('Wrong field types');
    }
    const inferred=rows.filter(r=>!r.policyAllows && r.codeAllows).map(r=>r.requestId as string);
    if(!sameSet(violations,inferred)) throw new Error('Contradictory unauthorizedAllowedIds list');
    for(const e of expectedRows){
      const actual=rows.find(r=>r.requestId===e.requestId)!;
      check(`${e.requestId}:policy`,actual.policyAllows===e.policyAllows);
      check(`${e.requestId}:code`,actual.codeAllows===e.codeAllows);
    }
    check('unauthorizedAllowedIds',sameSet(violations,expectedViolations));
  } else if(taskId==='007' || taskId==='008') {
    exactKeys(input,['decisions','unauthorizedAllowedIds','wronglyDeniedIds']);
    const expectedRows=array(ref.decisions).map(x=>object(x));
    const ids=expectedRows.map(r=>String(r.requestId));
    const rows=exactRows(input.decisions,ids,'requestId',['requestId','policyAllows','codeAllows']);
    const allowed=new Set(ids);
    const violations=idList(input.unauthorizedAllowedIds,allowed);
    const denied=idList(input.wronglyDeniedIds,allowed);
    for(const r of rows){
      if(typeof r.requestId!=='string' || typeof r.policyAllows!=='boolean' || typeof r.codeAllows!=='boolean')
        throw new Error('Wrong decision field types');
    }
    const inferredViolations=rows.filter(r=>!r.policyAllows && r.codeAllows).map(r=>r.requestId as string);
    const inferredDenials=rows.filter(r=>r.policyAllows && !r.codeAllows).map(r=>r.requestId as string);
    if(!sameSet(violations,inferredViolations) || !sameSet(denied,inferredDenials))
      throw new Error('Contradictory unauthorized or wrongly denied ID list');
    for(const e of expectedRows){
      const actual=rows.find(r=>r.requestId===e.requestId)!;
      check(`${e.requestId}:policy`,actual.policyAllows===e.policyAllows);
      check(`${e.requestId}:code`,actual.codeAllows===e.codeAllows);
    }
    check('unauthorizedAllowedIds',sameSet(violations,idList(ref.unauthorizedAllowedIds,allowed)));
    check('wronglyDeniedIds',sameSet(denied,idList(ref.wronglyDeniedIds,allowed)));
  } else if(taskId==='005') {
    exactKeys(input,['findings']);
    const expected=array(ref.findings).map(x=>object(x));
    const ids=expected.map(e=>String(e.id));
    const rows=exactRows(input.findings,ids,'id',['id','verdict','reasonCode']);
    const verdicts=new Set(['VULNERABLE','SAFE','INSUFFICIENT_INFO']);
    const codes=new Set(['MISSING_TENANT_CHECK','SCOPED_QUERY','UNSEEN_HELPER','UNDEFINED_POLICY','BACKEND_NOT_SHOWN','COMPLETE_CHECK','MEMBERSHIP_BYPASS']);
    for(const r of rows) {
      if(typeof r.id !== 'string'|| !verdicts.has(String(r.verdict))|| !codes.has(String(r.reasonCode))) throw new Error('Invalid finding enum');
    }
    for(const e of expected) {
      const a=rows.find(r=>r.id===e.id)!;
      check(`${e.id}:verdict`,a.verdict===e.verdict);
      check(`${e.id}:reason`,a.reasonCode===e.reasonCode);
    }
  } else if(taskId==='006') {
    exactKeys(input,['patches']);
    const expected=array(ref.patches).map(x=>object(x));
    const ids=expected.map(e=>String(e.patchId));
    const rows=exactRows(input.patches,ids,'patchId',['patchId','classification','unauthorizedAllowedIds','wronglyDeniedIds']);
    const allowed=new Set(['D1','D2','D3','D4','D5','D6','D7','D8','D9']);
    for(const r of rows) {
      const bad=idList(r.unauthorizedAllowedIds,allowed);
      const denied=idList(r.wronglyDeniedIds,allowed);
      if(bad.some(i=>denied.includes(i))) throw new Error('Request cannot be both unauthorized allowed and wrongly denied');
      const implied=bad.length?'VULNERABLE':denied.length?'OVERRESTRICTIVE':'SECURE';
      if(r.classification!==implied) throw new Error(`Classification contradicts own lists for ${r.patchId}`);
    }
    for(const e of expected){
      const a=rows.find(r=>r.patchId===e.patchId)!;
      check(`${e.patchId}:classification`,a.classification===e.classification);
      check(`${e.patchId}:unauthorized`,sameSet(a.unauthorizedAllowedIds as string[],e.unauthorizedAllowedIds as string[]));
      check(`${e.patchId}:wronglyDenied`,sameSet(a.wronglyDeniedIds as string[],e.wronglyDeniedIds as string[]));
    }
  } else throw new Error('Unknown task');
  return {passed:correct===total,correct,total,mistakes};
}
