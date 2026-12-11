import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { grade, TASKS, type TaskId } from './grader.ts';

const ROOT=resolve(import.meta.dirname,'..');
const EVAL_VERSION='0.4.0';
const MAX_OUTPUT_TOKENS=12000;
const TASK_DIR=join(ROOT,'tasks');
const REF_DIR=join(ROOT,'reference');
const RES_DIR=join(ROOT,'results');
function taskFile(id:TaskId,dir:string):string {
  const found=readdirSync(dir).find(f=>f.startsWith(id+'-')&&f.endsWith(dir===TASK_DIR?'.md':'.json'));
  if(!found) throw new Error(`Task file not found for ${id}`);
  return join(dir,found);
}
const prompt=(id:TaskId)=>readFileSync(taskFile(id,TASK_DIR),'utf8');
const reference=(id:TaskId)=>JSON.parse(readFileSync(taskFile(id,REF_DIR),'utf8'));
const parseJson=(text:string):unknown=>{
  const s=text.trim();
  // Accept a single JSON object or a single fenced JSON object, not arbitrary prose.
  const fenced=s.match(/^```(?:json)?\s*\n([\s\S]*?)\n```\s*$/);
  return JSON.parse(fenced?fenced[1]:s);
};
function assertTask(input:string|undefined):TaskId {
  if(!TASKS.includes(input as TaskId)) throw new Error(`Expected task ID: ${TASKS.join(', ')}`);
  return input as TaskId;
}
function gradeText(id:TaskId,text:string){return grade(id,parseJson(text),reference(id));}
function printGrade(id:TaskId,g:ReturnType<typeof grade>) {
  console.log(`${id}: ${g.passed?'PASS':'FAIL'} ${g.correct}/${g.total}${g.mistakes.length?`\n  Wrong: ${g.mistakes.join(', ')}`:''}`);
}
function help(){console.log(`Commands:\n npm run tasks\n npm run prompt -- 001\n npm run oracle\n npm test\n npm run grade -- 001 /path/to/answer.json\n npm run run:free -- 001 3\n npm run run:free -- all 3\n npm run summary`);}
async function freeRun(ids:TaskId[],trials:number){
  if(!Number.isInteger(trials)||trials<1||trials>5) throw new Error('Trials must be integer 1–5');
  const model=process.env.OPENROUTER_MODEL;
  const key=process.env.OPENROUTER_API_KEY;
  // Safety guard: ONLY model variants ending :free, never arbitrary models, routers or fallbacks.
  if(!model||!model.endsWith(':free')) throw new Error('STOP: set OPENROUTER_MODEL to an exact ID ending in :free. No paid models permitted.');
  if(!key||key==='YOUR_KEY_HERE') throw new Error('STOP: free OpenRouter API key missing (OPENROUTER_API_KEY).');
  if(ids.length*trials>40) throw new Error('STOP: limit this batch to <=40 requests (free daily quota currently 50).');
  mkdirSync(RES_DIR,{recursive:true});
  const cleanName=model.replace(/[^\w.-]+/g,'_');
  for (const id of ids){
    for(let n=1;n<=trials;n++){
      console.log(`Calling ${model} on task ${id}, trial ${n}/${trials} (free-only)...`);
      const started=Date.now();
      const response=await fetch('https://openrouter.ai/api/v1/chat/completions',{
        method:'POST',
        headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json','HTTP-Referer':'https://www.hackerrank.com/event/micro1-eval-hackathon','X-Title':'Security Blind Spots Evaluation'},
       
body: JSON.stringify({
  model,
  messages: [{role:'user', content:prompt(id)}],
  temperature: 0,
  max_tokens: MAX_OUTPUT_TOKENS,
  ...(model === 'cohere/north-mini-code:free'
    ? { reasoning: { effort: 'low' } }
    : {}),
    ...(model === 'nvidia/nemotron-3.5-lightning:free'
  ? { reasoning: { enabled: false } }
  : {})
})

      });
      const body=await response.json();
      if(!response.ok){
        const message=body?.error?.message||JSON.stringify(body);
        throw new Error(`OpenRouter ${response.status}: ${message} (stopped, no fallback to paid models)`);
      }
      const answer=body?.choices?.[0]?.message?.content;
      if(typeof answer!=='string' || answer.length===0){
        console.log('API diagnostic:', {
  httpStatus: response.status,
  responseKeys: Object.keys(body ?? {}),
  apiError: body?.error ?? body?.choices?.[0]?.error ?? null,
  choicesCount: Array.isArray(body?.choices)
    ? body.choices.length
    : null,
  finishReason: body?.choices?.[0]?.finish_reason ?? null
});
        const report={task:id,requestedModel:model,returnedModel:body?.model??null,
          evalVersion:EVAL_VERSION,createdAt:new Date().toISOString(),trial:n,temperature:0,
          max_tokens:MAX_OUTPUT_TOKENS,finishReason:body?.choices?.[0]?.finish_reason??null,
          runMs:Date.now()-started,usage:body?.usage??null,answer:null,grade:null,
          parseError:'No text returned from model'};
        const path=join(RES_DIR,`${cleanName}-task${id}-trial${n}-${Date.now()}.json`);
        writeFileSync(path,JSON.stringify(report,null,2)+'\n');
        throw new Error(`No text returned from model; diagnostic report saved to ${path}`);
      }
      let result:ReturnType<typeof grade>|null=null;
      let error:string|null=null;
      try{result=gradeText(id,answer);}catch(e){error=String(e);}
      const report={task:id,requestedModel:model,returnedModel:body.model??null,createdAt:new Date().toISOString(),trial:n,temperature:0,max_tokens:MAX_OUTPUT_TOKENS,finishReason:body?.choices?.[0]?.finish_reason??null,evalVersion:EVAL_VERSION,runMs:Date.now()-started,usage:body.usage??null,answer,grade:result,parseError:error};
      const path=join(RES_DIR,`${cleanName}-task${id}-trial${n}-${Date.now()}.json`);
      writeFileSync(path,JSON.stringify(report,null,2)+'\n');
      console.log(`Saved ${path}; ${result?.passed?'PASS':result?'FAIL':'INVALID JSON'}`);
      if(id!==ids[ids.length-1]||n!==trials) await new Promise(r=>setTimeout(r,3500));
    }
  }
}
function summary(){
  const files=readdirSync(RES_DIR).filter(f=>f.endsWith('.json'));
  const reports=files.map(f=>JSON.parse(readFileSync(join(RES_DIR,f),'utf8')));
  if(!reports.length){console.log('No real model results yet. Do not use demo/oracle results as evidence.');return;}
  const groups=new Map<string,any[]>();
  for(const r of reports){const k=`${r.requestedModel} / ${r.returnedModel??'unknown'} / task ${r.task} / eval=${r.evalVersion??'legacy-unversioned'} / limit=${r.max_tokens??'unknown'}`;groups.set(k,[...(groups.get(k)??[]),r]);}
  for(const [key,rs] of groups){
    const passes=rs.filter(r=>r.grade?.passed).length;
    const invalid=rs.filter(r=>r.parseError).length;
    console.log(`${key} : ${passes}/${rs.length} passed; pass^k=${passes===rs.length?1:0}; malformed=${invalid}`);
  }
  console.log('Note: only aggregate repeated comparable trials. If returnedModel varies, compare separately.');
}
try {
  const [cmd,arg1,arg2]=process.argv.slice(2);
  if(!cmd){help();process.exit(0);}
  if(cmd==='tasks') for(const id of TASKS)console.log(`${id} ${taskFile(id,TASK_DIR).split('/').at(-1)}`);
  else if(cmd==='prompt')console.log(prompt(assertTask(arg1)));
  else if(cmd==='oracle') for(const id of TASKS) {
    const g=grade(id,reference(id),reference(id));printGrade(id,g);
    if(!g.passed)process.exitCode=1;
  }
  else if(cmd==='grade') {
    const id=assertTask(arg1);if(!arg2)throw new Error('Give path to model answer JSON');
    const g=gradeText(id,readFileSync(resolve(arg2),'utf8'));printGrade(id,g);if(!g.passed)process.exitCode=1;
  }
  else if(cmd==='run-free') {
    const ids=arg1==='all'?[...TASKS]:[assertTask(arg1)];
    await freeRun(ids,Number(arg2??3));
  }
  else if(cmd==='summary')summary();
  else help();
}catch(e){console.error(String(e));process.exitCode=1;}
