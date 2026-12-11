/** Offline evidence exporter. No API access, no modifications to src/, tasks/, reference/ or results/*.json. */
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve, basename } from 'node:path';
import { createHash } from 'node:crypto';
import { grade, TASKS } from '../src/grader.ts';

const ROOT = resolve(import.meta.dirname, '..');
const RESULTS = join(ROOT, 'results');
const OUT = join(ROOT, 'evidence');
const TRANSCRIPTS = join(OUT, 'transcripts');
const ANNOTATION_FILE = join(ROOT, 'RUN-CONFIG-ANNOTATIONS.json');
const ids = new Set(TASKS);
const taskPath = (id, dir) => {
  const files = readdirSync(join(ROOT, dir));
  const file = files.find(f => f.startsWith(`${id}-`) && f.endsWith(dir === 'tasks' ? '.md' : '.json'));
  if (!file) throw new Error(`No ${dir} file for task ${id}`);
  return join(ROOT, dir, file);
};
const load = path => JSON.parse(readFileSync(path, 'utf8'));
const sha = s => createHash('sha256').update(s).digest('hex');
const parseModelOutput = s => {
  const t = s.trim();
  const fence = t.match(/^```(?:json)?\s*\n([\s\S]*?)\n```\s*$/);
  return JSON.parse(fence ? fence[1] : t);
};
const status = r => r.grade ? (r.grade.passed ? 'PASS' : 'FAIL')
  : r.parseError === 'No text returned from model' ? 'NO_TEXT'
  : r.parseError ? 'INVALID_JSON'
  : 'UNSCORED';
const escapeCell = x => String(x ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
const csv = x => '"' + String(x ?? '').replace(/"/g, '""') + '"';
const fences = t => { const m = String(t ?? '').match(/`{3,}/g); return '`'.repeat(Math.max(4, ...(m ?? []).map(x=>x.length+1))); };
const fmt = v => v === undefined ? 'unknown' : JSON.stringify(v);
const reasoningName = v => {
  if (v == null) return 'not-set';
  if (v.enabled === false) return 'disabled-requested';
  if (v.effort) return `${v.effort}-requested`;
  return `custom:${JSON.stringify(v)}`;
};
const configFor = (r, file, annotations) => {
  if (Object.hasOwn(r,'reasoningRequest')) return {name:reasoningName(r.reasoningRequest),source:'captured-in-request'};
  if (r.requestSettings && Object.hasOwn(r.requestSettings,'reasoning')) return {name:reasoningName(r.requestSettings.reasoning),source:'captured-in-request'};
  if (annotations[file]) return {name:annotations[file].reasoning,source:'manual-annotation'};
  return {name:'UNRECORDED',source:'unknown'};
};
const sameGrade = (a,b) => a?.passed===b?.passed && a?.correct===b?.correct && a?.total===b?.total
  && JSON.stringify([...(a?.mistakes ?? [])].sort())===JSON.stringify([...(b?.mistakes ?? [])].sort());

const annotations = (() => {
  try { return load(ANNOTATION_FILE).files ?? {}; }
  catch(e) { if(e.code === 'ENOENT') return {}; throw e; }
})();
const files = readdirSync(RESULTS).filter(f => f.endsWith('.json') && !f.startsWith('.')).sort();
const rows = [];
const errors = [];
mkdirSync(TRANSCRIPTS, {recursive:true});
for (const file of files) {
  let r;
  try { r = load(join(RESULTS,file)); }
  catch(e) { errors.push(`${file}: cannot parse saved report: ${e.message}`); continue; }
  if (!ids.has(r.task) || typeof r.requestedModel !== 'string') {
    errors.push(`${file}: not a recognized saved model trial`);
    continue;
  }
  const state = status(r), config=configFor(r,file,annotations);
  const referenceText = readFileSync(taskPath(r.task,'reference'),'utf8');
  const promptText = readFileSync(taskPath(r.task,'tasks'),'utf8');
  const expected = JSON.parse(referenceText);
  let checked = null;
  let modelOutput = null;
  if (typeof r.answer === 'string') {
    try {
      modelOutput = parseModelOutput(r.answer);
      checked = grade(r.task,modelOutput,expected);
      if (!sameGrade(checked,r.grade)) errors.push(`${file}: recorded grade differs from independently recomputed grader output`);
    } catch(e) {
      if (r.grade) errors.push(`${file}: graded answer cannot be independently parsed: ${e.message}`);
      else if (!r.parseError) errors.push(`${file}: missing saved parse error`);
    }
  }
  const mismatches=[];
  if (checked && (r.task==='007'||r.task==='008')) {
    const actualMap = new Map(modelOutput.decisions.map(row=>[row.requestId,row]));
    for(const row of expected.decisions){
      const a = actualMap.get(row.requestId);
      for(const field of ['policyAllows','codeAllows']) if(a[field]!==row[field])
        mismatches.push(`${row.requestId} ${field}: model=${fmt(a[field])}, reference=${fmt(row[field])}`);
    }
    for(const field of ['unauthorizedAllowedIds','wronglyDeniedIds']) {
      if(checked.mistakes.includes(field)) mismatches.push(`${field}: model=${JSON.stringify(modelOutput[field])}, reference=${JSON.stringify(expected[field])}`);
    }
  }
  const transcriptName = `${basename(file,'.json')}.md`;
  const tf = fences(promptText+'\n'+String(r.answer??''));
  const transcript = [
    `# Trial transcript: ${r.task} / ${r.requestedModel}`,
    '',
    `- Source file: \`results/${file}\``,
    `- Requested model: \`${r.requestedModel}\``,
    `- Returned model: \`${r.returnedModel ?? 'unknown'}\``,
    `- Evaluation version: \`${r.evalVersion ?? 'legacy-unversioned'}\``,
    `- UTC date: ${r.createdAt ?? 'unknown'}`,
    `- Temperature: ${fmt(r.temperature)}`,
    `- Max output tokens: ${fmt(r.max_tokens)}`,
    `- Reasoning request: ${config.name} (${config.source})`,
    `- Finish reason: ${fmt(r.finishReason)}`,
    `- Usage completion tokens: ${fmt(r.usage?.completion_tokens)}`,
    `- Usage reasoning tokens: ${fmt(r.usage?.completion_tokens_details?.reasoning_tokens)}`,
    `- Usage reported cost: ${fmt(r.usage?.cost)}`,
    `- Runtime (ms): ${fmt(r.runMs)}`,
    `- Status: **${state}**`,
    `- Scored: ${checked ? `${checked.correct}/${checked.total}` : 'not graded'}`,
    `- Saved parse error: ${r.parseError ?? 'none'}`,
    `- SHA-256 prompt: \`${sha(promptText)}\``,
    '', '## Exact prompt sent to model', '',
    // Markdown prompt is included verbatim, not trimmed or rephrased.
    `${tf}text\n${promptText}\n${tf}`, '',
    '## Model text response', '',
    r.answer === null || r.answer === undefined ? '*No text returned.*' : `${tf}text\n${r.answer}\n${tf}`,
    '', '## Grader findings', '',
    mismatches.length ? mismatches.map(m=>`- ${m}`).join('\n') : (checked ? 'No task 007/008 field mismatches, or task is another ID.' : 'Not evaluated.'),
    ''
  ].join('\n');
  writeFileSync(join(TRANSCRIPTS,transcriptName), transcript);
  rows.push({file,r,state,config,checked,transcriptName,mismatches});
}
const groups=new Map();
for(const row of rows){
  const {r,config}=row;
  const k=JSON.stringify([r.requestedModel,r.returnedModel??'unknown',r.task,r.evalVersion??'legacy-unversioned',r.max_tokens??'unknown',r.temperature??'unknown',config.name]);
  if(!groups.has(k)) groups.set(k,[]);
  groups.get(k).push(row);
}
const heading = ['Model (requested)','Model (returned)','Task','Eval','Limit','Temperature','Reasoning request','Total','Scored','PASS','FAIL','NO_TEXT','INVALID_JSON','pass^k'];
const summaryLines = [
  '# Security Blind Spots: offline model-run evidence', '',
  '> Generated from actual JSON files in `results/`. No inference API was called by this exporter.',
  '> Annotations record **requested** reasoning settings, not proof that a provider honored them.',
  '> Unknown settings are kept separate. No-text and invalid JSON are not security reasoning failures.',
  '', `Reports processed: **${rows.length}**. Groups: **${groups.size}**.`, '',
  `| ${heading.join(' | ')} |`, `| ${heading.map(()=>':---').join(' | ')} |`
];
const csvRows=[heading.map(csv).join(',')];
for(const [key, items] of groups){
  const [requested,returned,task,version,limit,temp,reasoning] = JSON.parse(key);
  const counts = Object.fromEntries(['PASS','FAIL','NO_TEXT','INVALID_JSON','UNSCORED'].map(s=>[s,items.filter(x=>x.state===s).length]));
  const completed=counts.PASS+counts.FAIL;
  // pass^k applies only when every trial in the group produced a graded response.
  const passK=completed===items.length ? (counts.FAIL===0 ? '1' : '0') : 'N/A (incomplete trials)';
  const values=[requested,returned,task,version,limit,temp,reasoning,items.length,completed,counts.PASS,counts.FAIL,counts.NO_TEXT,counts.INVALID_JSON,passK];
  summaryLines.push(`| ${values.map(escapeCell).join(' | ')} |`);
  csvRows.push(values.map(csv).join(','));
}
summaryLines.push('', '## Per-run audit', '',
  '| Task | Requested model | Reasoning request | Score | Status | Evidence |',
  '| :--- | :--- | :--- | :--- | :--- | :--- |');
for(const x of rows)summaryLines.push(`| ${x.r.task} | ${escapeCell(x.r.requestedModel)} | ${escapeCell(x.config.name)} | ${x.checked ? `${x.checked.correct}/${x.checked.total}` : 'unscored'} | ${x.state} | [Transcript](transcripts/${encodeURIComponent(x.transcriptName)}) |`);
summaryLines.push('', '## Evidence limitations', '',
  '- The grader checks final classifications, not hidden reasoning. A FAIL requires expert inspection of the shown case.',
  '- PASS at k=1 is one successful trial, not proof of reliability.',
  '- Comparing enabled versus disabled reasoning is **not** a controlled model ranking.',
  '- Manually annotated settings require cross-checking with the terminal history. Earlier unknown runs stay unknown.',
  '- Incomplete trials are recorded but not counted as security-reasoning failures.',
  '- Oracle and offline tests do not independently prove the correctness of the security policy; review the prompts and code separately.',
  '');
if(errors.length){summaryLines.push('## Audit warnings', '', ...errors.map(e=>`- ${e}`),'');}
writeFileSync(join(OUT,'model-results.md'),summaryLines.join('\n'));
writeFileSync(join(OUT,'model-results.csv'),csvRows.join('\n')+'\n');
console.log(`Offline evidence: ${rows.length} trial reports, ${groups.size} comparison groups`);
for(const x of rows){
  const score=x.checked?`${x.checked.correct}/${x.checked.total}`:'unscored';
  console.log(`${x.r.task} / ${x.r.requestedModel} / ${x.config.name} / ${x.state} ${score}${x.mismatches.length ? ' / '+x.mismatches.length+' mismatches' : ''}`);
}
console.log(`Written: ${join(OUT,'model-results.md')}`);
console.log(`Written: ${join(OUT,'model-results.csv')}`);
console.log(`Transcripts: ${TRANSCRIPTS}`);
if(errors.length) {
  console.error(`AUDIT WARNINGS: ${errors.length}; see evidence/model-results.md. Evidence needs review.`);
  process.exitCode=1;
}
