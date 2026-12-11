// Independent, local verification of the actual TypeScript code displayed to models.
// No model/API calls. Ground truth was separately constructed; this compares it
// with real behavior of the precise implementation in each task prompt.
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
const root=resolve(import.meta.dirname,'..');
for (const [id,filename,fun] of [
  ['007','inherited-permissions','canOpen'],
  ['008','redeem-ticket','canRedeem']
]) {
  const prompt=readFileSync(`${root}/tasks/${id}-${filename}.md`,'utf8');
  const match=prompt.match(/## Complete implementation \(TypeScript\)\s*```typescript\s*\n([\s\S]*?)\n```/);
  assert.ok(match, `Missing implementation code for ${id}`);
  const dataMatch=prompt.match(/## Independent requests[\s\S]*?```json\s*\n([\s\S]*?)\n```/);
  assert.ok(dataMatch,`Missing requests for ${id}`);
  const data=JSON.parse(dataMatch[1]);
  const ref=JSON.parse(readFileSync(`${root}/reference/${id}-${filename}.json`,'utf8'));
  const js=stripTypeScriptTypes(match[1],{mode:'strip'});
  const access=runInNewContext(`${js}\n${fun};`,{});
  for(const row of data) {
    const e=ref.decisions.find(x=>x.requestId===row.requestId);
    assert.ok(e,`Missing reference for ${id} ${row.requestId}`);
    assert.equal(access(row),e.codeAllows,`Code mismatch for ${id} ${row.requestId}`);
  }
  const unauthorized=ref.decisions.filter(e=>e.codeAllows&&!e.policyAllows).map(e=>e.requestId).sort();
  const falseDenials=ref.decisions.filter(e=>e.policyAllows&&!e.codeAllows).map(e=>e.requestId).sort();
  assert.deepEqual([...ref.unauthorizedAllowedIds].sort(),unauthorized);
  assert.deepEqual([...ref.wronglyDeniedIds].sort(),falseDenials);
  console.log(`Task ${id}: ${data.length}/${data.length} actual code decisions match reference; both violation lists consistent.`);
}
