# 10 · Reliability

**Question:** When something fails, does the system retry, pause or stop cleanly, in code rather than by hoping the model copes?
**Key:** `reliability` · **Weight:** 7 · **Applies:** always

## Evidence to collect
- Timeout, retry and backoff settings for model calls and each tool
- What happens on tool failure, malformed model output, rate limits (429), context overflow
- Iteration and turn limits; loop detection
- Checkpointing or resume behaviour; what a half-finished run leaves behind
- Incident history and failure rates from traces

## Checks
| ID | Check | Pass when | Fails as |
|---|---|---|---|
| REL-1 | Timeouts everywhere | Every model and tool call has a timeout | Warning |
| REL-2 | Retries with backoff | Transient failures retry with backoff and a cap; rate-limit responses honour retry-after | Warning |
| REL-3 | Loops are capped and detected | Every agent's tool loop has a turn limit, and repeated identical tool calls are detected and stopped early | Critical if a run can loop without limit; else Warning |
| REL-4 | Outputs are validated between steps | Each agent's or step's output is checked (at least shape and required fields) before the next step uses it; on failure the run retries, asks or halts | Warning |
| REL-5 | Failures surface | Errors are reported to the caller or operator, not swallowed; the agent never reports success it did not achieve | Critical if silent failure can reach users; else Warning |
| REL-6 | Partial work is safe | A run that stops half-way can be resumed or safely re-run (whether progress is stored is CTX-6; idempotent writes are TOL-9) | Critical when a stopped run leaves external side effects half-applied with no way to finish; else Warning |
| REL-7 | Graceful degradation | When a dependency is down the system pauses, queues or falls back, rather than aborting everything | Warning |
| REL-8 | Circuit breakers on shared dependencies | Repeated failures against a dependency stop further calls for a period | Info |
| REL-9 | Parallel load respects quotas (multi-agent only) | Fan-out is limited to what model and tool rate limits allow | Warning |
| REL-10 | Model fallback is deliberate | Fallback to another model is configured, visible in traces, and its quality impact is known | Info |
| REL-11 | Agents are isolated (multi-agent only) | One agent's failure or resource use cannot take down others; no shared single point of failure | Info |
| REL-12 | Completion is checked, not assumed | Before reporting an action as done, code or the agent confirms it from the tool's response rather than stopping when the model says it is done (the shape of the final output is LOG-4) | Warning |
| REL-13 | Multi-step actions can be undone | When a later step fails, earlier external steps are reversed by compensating actions or the run is flagged for manual repair | Warning; Critical at High tier |

## Measures to report
- Run failure rate and top failure causes
- Number of runs stopped by turn limit or loop detection
- Mean time to detect and to recover for recent incidents

## Typical findings and fixes
- *Tool server drop aborts the run after three quick retries* → backoff plus pause-and-resume; make ticket updates idempotent.
- *Twelve parallel sub-agents trip the rate limit* → cap fan-out or raise quota.
- *Agent repeats a failing call 40 times* → repeat-call guard and a clearer error message.

## Sources
AAC-patterns (reliability section: timeouts, retries, validation, circuit breakers, isolation, checkpoints), Foundry-hosted (background and resilient execution).
