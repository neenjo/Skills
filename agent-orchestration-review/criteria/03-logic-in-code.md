# 03 · Logic in code

**Question:** Are fixed rules, calculations and control flow done by code rather than asked of the model?
**Key:** `logic` · **Weight:** 10 · **Applies:** always

Critical business logic should run on deterministic workflows, not on model decisions alone. A model asked to follow a rule in prose will follow it most of the time; code follows it every time, is testable, and costs nothing per run.

## Evidence to collect
- Every instruction in prompts and skills that states a rule, formula, threshold, mapping, date rule, sort order, format or sequence
- Where control flow is decided (code, workflow engine, or model output)
- Error rates on rule-following from traces or evaluations, if measured
- Existing tools that are pure functions

## The test
For each rule found, ask: *given the same inputs, is there exactly one correct output that a programmer could write a unit test for?* If yes, it belongs in code (a tool, a workflow step, a validator or a schema), and the prompt should only say when to call it.

## Checks
| ID | Check | Pass when | Fails as |
|---|---|---|---|
| LOG-1 | Calculations are in code | Arithmetic, dates, deadlines, currency, counting, totals are computed by a function | Critical when the result drives an action, a commitment or a figure shown to users; else Warning |
| LOG-2 | Lookups and mappings are in code or data | Routing tables, code lists, tier mappings are data a tool reads, not prose lists in a prompt | Warning |
| LOG-3 | Fixed sequences are workflows | Steps that always run in the same order are orchestrated in code; the model is called inside steps, not asked to remember the order (the choice of pattern across agents is criterion 02) | Warning |
| LOG-4 | Final output is validated in code | The shape, required fields, ranges and allowed values of what the agent returns or writes are enforced by schema or validator, not by "make sure you…" (checks between agents are REL-4; tool arguments are SEC-2) | Warning |
| LOG-5 | Exact matching is in code | Duplicate detection, ID matching, string equality and regex-able checks are not model calls | Warning |
| LOG-6 | Policy thresholds are enforced outside the model | Limits such as "refunds over $500 need approval" are checked by code at the tool boundary, so a model mistake cannot bypass them | Critical |
| LOG-7 | Each model call has a stated job | For every model call, the design or inventory says what judgement it makes: understanding language, resolving ambiguity, summarising or drafting | Info |
| LOG-8 | Not over-corrected | No rule (regex, keyword list, fixed threshold) is used for a judgement where tests or traces show it misclassifies; `unknown` without such evidence | Info |

## Measures to report
- Count of deterministic rules found in prompts, and how many could move to code
- Measured error rate on any rule the model currently follows (e.g. "9 of 212 deadlines wrong")

## Typical findings and fixes
- *"Add 4 business hours, skipping weekends and holidays"* → `compute_deadline(start)` tool with unit tests.
- *30-row if/then routing list in the prompt* → a lookup table and `route(ticket)` function.
- *"Always reply in valid JSON with these fields"* → structured output / schema validation and a retry on failure.

## Sources
CAF (workflows for critical logic), AAC-patterns (deterministic routing, deterministic vs nondeterministic anti-pattern). The unit-test rule is this skill's working test.
