# 13 · Tests and evaluations

**Question:** Is every prompt, tool, model or skill change measured against test cases before it ships?
**Key:** `tests` · **Weight:** 6 · **Applies:** always

## Evidence to collect
- Test sets: size, how they were built, coverage of request types, edge cases and adversarial cases
- What runs in the deploy pipeline; last full evaluation date vs number of deploys since
- Evaluators used, thresholds, who approved the thresholds
- Unit tests for tools and deterministic code; contract tests between prompts and tool schemas
- Recent regressions and whether a test would have caught them

## Checks
| ID | Check | Pass when | Fails as |
|---|---|---|---|
| TST-1 | A test set exists | Representative cases with expected outcomes, including edge cases and "should refuse / should not know" cases | Critical at High tier if there is none; else Warning |
| TST-2 | Success criteria are measurable | Each quality goal has a metric and a written acceptance threshold | Warning |
| TST-3 | Evaluation gates releases | The test set runs in the pipeline and a drop below threshold blocks the release | Warning; Critical at High tier |
| TST-4 | Change triggers re-evaluation | Any change to model, instructions, tools, skills or knowledge re-runs the evaluation (on Foundry, the versioning mechanism is HST-11) | Warning |
| TST-5 | Agents are tested individually (multi-agent only) | Each agent has a testable interface and its own cases, not only end-to-end tests | Info |
| TST-6 | Workflows have integration tests (multi-agent only) | Hand-offs and orchestration paths are exercised, including failure paths | Warning |
| TST-7 | Deterministic code has unit tests | Tools, validators and routing functions are unit-tested | Warning |
| TST-8 | Prompts and schemas are contract-tested | A test checks tool names and parameters used in prompts and skills against the live definitions (report only the missing test; an actual mismatch is TOL-11) | Warning |
| TST-9 | Judging is appropriate | Rubrics or model-as-judge are used for free-text outputs rather than exact match; judges are spot-checked by people | Info |
| TST-10 | Safety is tested | Adversarial and prompt-injection cases are part of the set | Warning; Critical at High tier |
| TST-11 | Production feeds the test set | Failures and surprising traces are added as new cases | Info |
| TST-12 | Measured quality meets the bar | Task Completion and Task Adherence, where measured, pass in at least the agreed share of cases (90% as a guide where none was agreed), and Intent Resolution, where measured, is 3 or more out of 5; `unknown` if none was measured (retrieval measures are KNO-12; tool evaluators are TOL-12) | Warning; Critical at High tier if Task Completion is below threshold |

## Measures to report
| Evaluator | Scale | Default pass |
|---|---|---|
| Task Completion | pass/fail | pass |
| Task Adherence | pass/fail | pass |
| Intent Resolution | 1–5 | 3 |
| Fluency, Coherence | 1–5 | 3 |
| Task Navigation Efficiency | precision / recall / F1 against an expected tool sequence | set per system |

Several of these evaluators are preview; say so when relying on them. Report pass rate, test-set size, date of last full run, and deploys since.

## Typical findings and fixes
- *48 saved cases, last run 19 days and 7 deploys ago* → run in the pipeline and block on pass-rate drop.
- *A schema rename broke the agent* → contract test between prompt examples and tool schemas.

## Sources
Foundry-eval (evaluators, scales, thresholds), CAF-ops (testing and evaluation standards), AAC-patterns (observability and testing).
