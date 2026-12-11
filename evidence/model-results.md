# Security Blind Spots: offline model-run evidence

> Generated from actual JSON files in `results/`. No inference API was called by this exporter.
> Annotations record **requested** reasoning settings, not proof that a provider honored them.
> Unknown settings are kept separate. No-text and invalid JSON are not security reasoning failures.

Reports processed: **17**. Groups: **9**.

| Model (requested) | Model (returned) | Task | Eval | Limit | Temperature | Reasoning request | Total | Scored | PASS | FAIL | NO_TEXT | INVALID_JSON | pass^k |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| cohere/north-mini-code:free | cohere/north-mini-code:free | 007 | 0.4.0 | 12000 | 0 | not-set | 1 | 0 | 0 | 0 | 1 | 0 | N/A (incomplete trials) |
| cohere/north-mini-code:free | cohere/north-mini-code:free | 007 | 0.4.0 | 12000 | 0 | low-requested | 1 | 0 | 0 | 0 | 1 | 0 | N/A (incomplete trials) |
| nvidia/nemotron-3-ultra-550b-a55b:free | nvidia/nemotron-3-ultra-550b-a55b:free | 007 | 0.4.0 | 6000 | 0 | UNRECORDED | 1 | 0 | 0 | 0 | 0 | 1 | N/A (incomplete trials) |
| nvidia/nemotron-3-ultra-550b-a55b:free | nvidia/nemotron-3-ultra-550b-a55b:free | 007 | 0.4.0 | 12000 | 0 | not-set | 3 | 3 | 3 | 0 | 0 | 0 | 1 |
| nvidia/nemotron-3-ultra-550b-a55b:free | unknown | 008 | 0.4.0 | 12000 | 0 | not-set | 1 | 0 | 0 | 0 | 1 | 0 | N/A (incomplete trials) |
| nvidia/nemotron-3-ultra-550b-a55b:free | nvidia/nemotron-3-ultra-550b-a55b:free | 008 | 0.4.0 | 12000 | 0 | not-set | 3 | 3 | 3 | 0 | 0 | 0 | 1 |
| nvidia/nemotron-3.5-lightning:free | nvidia/nemotron-3.5-lightning:free | 007 | 0.4.0 | 12000 | 0 | not-set | 1 | 0 | 0 | 0 | 1 | 0 | N/A (incomplete trials) |
| nvidia/nemotron-3.5-lightning:free | nvidia/nemotron-3.5-lightning:free | 007 | 0.4.0 | 12000 | 0 | disabled-requested | 3 | 3 | 0 | 3 | 0 | 0 | 0 |
| nvidia/nemotron-3.5-lightning:free | nvidia/nemotron-3.5-lightning:free | 008 | 0.4.0 | 12000 | 0 | disabled-requested | 3 | 3 | 0 | 3 | 0 | 0 | 0 |

## Per-run audit

| Task | Requested model | Reasoning request | Score | Status | Evidence |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 007 | cohere/north-mini-code:free | not-set | unscored | NO_TEXT | [Transcript](transcripts/cohere_north-mini-code_free-task007-trial1-1793558544410.md) |
| 007 | cohere/north-mini-code:free | low-requested | unscored | NO_TEXT | [Transcript](transcripts/cohere_north-mini-code_free-task007-trial1-1793559800712.md) |
| 007 | nvidia/nemotron-3-ultra-550b-a55b:free | UNRECORDED | unscored | INVALID_JSON | [Transcript](transcripts/nvidia_nemotron-3-ultra-550b-a55b_free-task007-trial1-1793536748754.md) |
| 007 | nvidia/nemotron-3-ultra-550b-a55b:free | not-set | 38/38 | PASS | [Transcript](transcripts/nvidia_nemotron-3-ultra-550b-a55b_free-task007-trial1-1793537177749.md) |
| 007 | nvidia/nemotron-3-ultra-550b-a55b:free | not-set | 38/38 | PASS | [Transcript](transcripts/nvidia_nemotron-3-ultra-550b-a55b_free-task007-trial1-1793616850867.md) |
| 007 | nvidia/nemotron-3-ultra-550b-a55b:free | not-set | 38/38 | PASS | [Transcript](transcripts/nvidia_nemotron-3-ultra-550b-a55b_free-task007-trial2-1793616982438.md) |
| 008 | nvidia/nemotron-3-ultra-550b-a55b:free | not-set | unscored | NO_TEXT | [Transcript](transcripts/nvidia_nemotron-3-ultra-550b-a55b_free-task008-trial1-1793537533802.md) |
| 008 | nvidia/nemotron-3-ultra-550b-a55b:free | not-set | 48/48 | PASS | [Transcript](transcripts/nvidia_nemotron-3-ultra-550b-a55b_free-task008-trial1-1793538321725.md) |
| 008 | nvidia/nemotron-3-ultra-550b-a55b:free | not-set | 48/48 | PASS | [Transcript](transcripts/nvidia_nemotron-3-ultra-550b-a55b_free-task008-trial1-1793618515469.md) |
| 008 | nvidia/nemotron-3-ultra-550b-a55b:free | not-set | 48/48 | PASS | [Transcript](transcripts/nvidia_nemotron-3-ultra-550b-a55b_free-task008-trial2-1793618613420.md) |
| 007 | nvidia/nemotron-3.5-lightning:free | not-set | unscored | NO_TEXT | [Transcript](transcripts/nvidia_nemotron-3.5-lightning_free-task007-trial1-1793560204545.md) |
| 007 | nvidia/nemotron-3.5-lightning:free | disabled-requested | 30/38 | FAIL | [Transcript](transcripts/nvidia_nemotron-3.5-lightning_free-task007-trial1-1793560580146.md) |
| 007 | nvidia/nemotron-3.5-lightning:free | disabled-requested | 30/38 | FAIL | [Transcript](transcripts/nvidia_nemotron-3.5-lightning_free-task007-trial1-1793613940625.md) |
| 007 | nvidia/nemotron-3.5-lightning:free | disabled-requested | 30/38 | FAIL | [Transcript](transcripts/nvidia_nemotron-3.5-lightning_free-task007-trial2-1793613948809.md) |
| 008 | nvidia/nemotron-3.5-lightning:free | disabled-requested | 32/48 | FAIL | [Transcript](transcripts/nvidia_nemotron-3.5-lightning_free-task008-trial1-1793560933131.md) |
| 008 | nvidia/nemotron-3.5-lightning:free | disabled-requested | 32/48 | FAIL | [Transcript](transcripts/nvidia_nemotron-3.5-lightning_free-task008-trial1-1793616132725.md) |
| 008 | nvidia/nemotron-3.5-lightning:free | disabled-requested | 32/48 | FAIL | [Transcript](transcripts/nvidia_nemotron-3.5-lightning_free-task008-trial2-1793616141335.md) |

## Evidence limitations

- The grader checks final classifications, not hidden reasoning. A FAIL requires expert inspection of the shown case.
- PASS at k=1 is one successful trial, not proof of reliability.
- Comparing enabled versus disabled reasoning is **not** a controlled model ranking.
- Manually annotated settings require cross-checking with the terminal history. Earlier unknown runs stay unknown.
- Incomplete trials are recorded but not counted as security-reasoning failures.
- Oracle and offline tests do not independently prove the correctness of the security policy; review the prompts and code separately.
