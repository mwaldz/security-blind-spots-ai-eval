# Security Blind Spots: Authorization Reasoning Evaluation

Project author / hackathon participant: Magdalena Hosko  
AI development assistance: ChatGPT (OpenAI, GPT-6)  
Version: 0.4.0

See [`AI-USE-DISCLOSURE.md`](AI-USE-DISCLOSURE.md) for details of AI-assisted development and provenance.

Developed for the micro1 Eval Hackathon 2026. This TypeScript project contains eight synthetic authorization tasks, deterministic graders, and experiments with language models via OpenRouter.

This evaluation tests whether language models can independently reconstruct the intended authorization policy and the actual behavior of provided TypeScript code, then identify differences. The tasks cover permissions, UI-vs-backend trust, explicit deny, stale membership, evidence sufficiency, security patch regressions, hierarchical path grants, and time-sensitive download tickets.

Evidence status: Tasks 007–008 have three complete, scored trials each for two NVIDIA model/configuration combinations, plus earlier unscored diagnostic attempts. Earlier tasks 001–006 have v0.3 pilot observations; the original pilot data is not included in this repository and is not part of the v0.4 multi-trial results. 

## Requirements

- Node.js 22.13+ (Node 24 tested locally during development); macOS, Linux, or other compatible terminal.
- No npm install required; no third-party npm dependencies.
- Optional free OpenRouter API key to reproduce live inference. Existing offline results and tests can be inspected without any API key or cost.

## Offline verification (no API calls)

```bash
npm run tasks
npm run oracle
npm test
npm run verify:advanced
```

Observed local validation: 26/26 unit tests passed; oracle accepted all eight references (8/8 tasks); independent executable checks for tasks 007–008 reproduced 18/18 and 23/23 implementation decisions, with consistent violation lists. These checks establish that the packaged tests passed, not an independent certification of every product-policy assumption.

## Live model runs (free-only guard)

OpenRouter free-model catalogue: https://openrouter.ai/collections/free-models
```bash
export OPENROUTER_API_KEY='YOUR_FREE_API_KEY'
export OPENROUTER_MODEL='nvidia/nemotron-3-ultra-550b-a55b:free'
npm run run:free -- 007 1
npm run run:free -- 008 1
```

The runner rejects any model identifier not ending in :free. It never switches automatically to a paid model. Availability and quota limits can change. Failed requests can also consume a free request allocation. Never commit actual credentials or include them in transcript files.

Configuration used for the reported completed trials: temperature 0; requested max_tokens=12000 (increased from 6000 in the initial v0.4 package); single user message containing the complete synthetic task. Ultra had no explicit reasoning request (provider defaults), whereas Lightning was sent reasoning: { enabled: false }. Provider acceptance of a requested setting is not guaranteed; Lightning's scored runs reported reasoning_tokens: 0, and Ultra's first completed task-007 trial reported 6686 reasoning tokens out of 7769 completion tokens. 

After live trials, the included local evidence exporter can run entirely offline:
```bash
node --experimental-strip-types scripts/analyze-results.mjs
```

The exporter uses RUN-CONFIG-ANNOTATIONS.json to describe requested reasoning settings for historic runs, without editing their raw JSON. It generates evidence/model-results.md, .csv, and evidence/transcripts/. The published [evidence summary](evidence/model-results.md) was generated from 17 saved trial reports. The raw `results/*.json` files are ignored by Git by default; regenerating the full historical summary requires those reports. New live runs create local reports.

## Results: tasks 007 and 008

Results below reflect scored, complete responses only, with three attempts per model/task/configuration. Older NO_TEXT and INVALID_JSON attempts are kept separately, without assigning them security reasoning failures.

| Requested model and reasoning setting | Task 007 | Task 008 | Full-task pass^3 on scored trials |
| --- | --- | --- | --- |
| nvidia/nemotron-3-ultra-550b-a55b:free, no explicit reasoning setting | 3/3 PASS, each 38/38 | 3/3 PASS, each 48/48 | 1 for both tasks |
| nvidia/nemotron-3.5-lightning:free, reasoning disabled requested | 3/3 FAIL, each 30/38 | 3/3 FAIL, each 32/48 | 0 for both tasks |


Note: pass^3 above is conditional on three completed and graded trials, not an estimate of endpoint availability or a statistically reliable population success rate. For temperature=0, repeated answers can be highly similar. Since the model identities and reasoning settings differ, these rows are not a controlled comparison of inherent model capability or an estimate of the isolated effect of reasoning.

## What failed in complete Lightning responses

Task 007 (18 independent authorization requests; score 30/38): Six mismatches in individual boolean decisions and two mismatched aggregate lists, identically across three scored runs: G02:code, G03:code, G04:code, G05:policy, G14:policy, G14:code, unauthorizedAllowedIds, wronglyDeniedIds. Examples: for G02/`G03`, the implementation grants an authenticated ACTIVE ADMIN before evaluating DENY even though policy prioritizes DENY. For G04, code's startsWith can falsely match /spaces/team against /spaces/teammate. G05 isolates the policy's correct path-boundary behavior.

Task 008 (23 independent ticket-redemption requests; score 32/48): Fourteen mismatches in individual policy/code booleans plus two aggregate-list mismatches, identically across three scored runs: T03:code, T04:code, T05:policy, T06:code, T07:code, T08:policy, T10:policy, T11:policy, T12:policy, T12:code, T13:code, T20:code, T21:policy, T23:code, and both aggregate lists. The implementation trusts issuance-time membership and role snapshots and does not enforce live membership/deny or document revision. At nowMs === expiresAtMs (T08), policy rejects an expired ticket although code checks only expiresAtMs < nowMs, so the code accepts it.

The aggregate-list mismatches summarize the same underlying incorrect classifications and must not be interpreted as additional independent vulnerabilities. The automatic grader scores the final answers; it does not reveal hidden reasoning. Human review of the actual transcript and policy/code is required to establish that each finding is substantively a model mistake rather than an ambiguity or false grade.

## Incomplete and pilot runs

- A task-007 Ultra run with a 6000-token limit produced invalid/truncated JSON: unscored.
- Cohere North Mini Code attempts on task 007 yielded no final answer at the 12000-token limit, both with no explicit reasoning request and with effort: low requested: unscored.
- An Ultra attempt at task 008 and a Lightning default-reasoning attempt at task 007 returned no text: unscored.
- A requested DeepSeek free model returned HTTP 404, and the paid-model alternative was correctly blocked. It is not part of the 17 saved trial reports and was not scored.
- Historical v0.3 pilot observations for tasks 001–006 are not included in the repository and are not represented as v0.4 multi-trial results.
Evidence snapshot: 17 local trial JSON reports across 9 comparison groups after historical reasoning annotations were updated. The published [model results](evidence/model-results.md), [CSV](evidence/model-results.csv), and [transcripts](evidence/transcripts/) document these runs. Approximate runtime and exact API usage/cost are recorded per run where returned by the provider; zero-cost free variants were used, but do not infer a universal future $0 charge from a model suffix alone.

## Files

- tasks/001..008*.md: all eight synthetic task prompts; only send these prompts to models.
- reference/001..008*.json: reference answers, never send to model.
- src/grader.ts: deterministic, schema-strict grader with partial scoring.
- src/cli.ts: task display, oracle check, grading, optional free-only real-model runner, summary.
- tests/grader.test.ts: correct answers must pass; deliberate wrong answers and malformed responses fail.
- scripts/verify-advanced.mjs: executes the actual code from prompts 007–008 and checks its behavior against the references.
- `results/`: local JSON reports generated by model trials; ignored by Git by default.
- `RUN-CONFIG-ANNOTATIONS.json` and `scripts/analyze-results.mjs`: offline evidence exporter and historical run annotations.
- `evidence/`: generated model results, CSV and representative transcripts.

## Limitations

Key limitation: Because Ultra used default reasoning and Lightning explicitly requested no reasoning, the results show different performance of two model/configuration pairs, not a controlled experiment isolating the effect of the model size or reasoning. Ultra passed these tasks; no limitation of Ultra is shown by these completed trials. Stronger claims would require equivalent configurations and potentially additional runs.

## Sources and development provenance

- Participant-provided micro1 Eval Hackathon Participant Guide (requirements, rubric and submission format).
- Competition event page: https://www.hackerrank.com/event/micro1-eval-hackathon
- OpenRouter free model catalogue: https://openrouter.ai/collections/free-models
- Task 001 began in a pre-hackathon pilot; subsequent tasks, runner, grader and documentation were prepared with AI assistance. See [AI-USE-DISCLOSURE.md](AI-USE-DISCLOSURE.md) for development provenance.

## Version 0.4 scope

Existing tasks 001–006 were preserved except for clarified task-005 reasonCode descriptions. New task 007 tests inherited permissions, paths and DENY precedence (18 cases); task 008 tests redemption-time authorization for one-time tickets (23 cases). A strict deterministic grader checks individual policy/code decisions and consistency of summary lists. Trial files capture raw final text, grade, model identifiers, API metadata and usage where provided. The runtime configuration and offline evidence exporter are documented above.

Prior work and benchmarks: This evaluation was developed for the micro1 Eval Hackathon using synthetic authorization scenarios. No existing benchmark tasks or datasets were intentionally reused or adapted.
