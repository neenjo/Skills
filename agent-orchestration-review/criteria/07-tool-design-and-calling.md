# 07 · Tool design and calling

**Question:** Does the agent have the right tools, well described, and does it call them correctly without waste?
**Key:** `tools` · **Weight:** 8 · **Applies:** when the agent has tools

## Evidence to collect
- Tool list per agent: name, description, parameters with types, return shape, side effects
- From traces: calls per run by tool, repeated identical calls, failed calls, wrong-tool choices, unused tools (30 days)
- How tools are connected (function calls in code, MCP, Foundry toolbox) and how they authenticate

## Checks
| ID | Check | Pass when | Fails as |
|---|---|---|---|
| TOL-1 | Tool count is manageable | Under about 20 tools per agent for accuracy (guide); larger sets use tool search or are split by domain | Warning |
| TOL-2 | Descriptions are specific | Each description names the data source or system, what it returns and when to use it; none are generic ("search documents") | Warning |
| TOL-3 | Parameters are typed and constrained | Required vs optional is declared; enums, formats and ranges are in the schema | Warning |
| TOL-4 | No overlapping tools | No two tools do nearly the same job; the choice between any two is obvious from descriptions | Warning |
| TOL-5 | Tools are the right grain | Each tool does one meaningful action; no "do everything" tool, no chains of tiny calls that are always made together | Info |
| TOL-6 | No redundant calls | The same call with the same arguments is not repeated within a run; results are reused from state (runaway repetition with no stop is REL-3) | Warning |
| TOL-7 | Results are compact | Tools return what the agent needs, not full records or pages; large results are paged or summarised | Warning |
| TOL-8 | Errors are actionable | Error results say what went wrong and what to try instead, so the model does not loop | Warning |
| TOL-9 | Side-effect tools are safe to repeat | Writes are idempotent or carry a request key, so a retry cannot double-apply | Critical for tools that move money, send messages or delete; else Warning |
| TOL-10 | Unused tools are removed | No tool is registered that the agent's job does not need, or that was not called in the last 30 days of traces | Warning; Critical if the unused tool can delete, pay or send |
| TOL-11 | Instructions and schemas agree | Tool names and parameters in prompts and skills match the live definitions | Critical if traces show a call failing or acting on the wrong field because of the mismatch, or the mismatched tool has side effects; else Warning |
| TOL-12 | Measured tool quality meets the bar | Tool Call Accuracy, where measured, is 3 or more out of 5, and each pass/fail evaluator passes in at least the agreed share of cases (90% as a guide where none was agreed); `unknown` if none was run | Warning |

## Measures to report
| Metric | Scale | Default pass |
|---|---|---|
| Tool Call Accuracy | 1–5 | 3 |
| Tool Selection | pass/fail | pass |
| Tool Input Accuracy | pass/fail | pass |
| Tool Output Utilization | pass/fail | pass |
| Tool Call Success | pass/fail | pass |
| Calls per run, repeat-call rate, failure rate | count / % | report |

Foundry's tool evaluators have limited support when the conversation includes some built-in tools (for example web search or code interpreter); say so if that applies.

## Typical findings and fixes
- *`get_customer` called 3.4 times per run with identical arguments* → return the record once in the payload or cache it in run state.
- *`search_tickets` and `find_tickets` overlap* → merge, or sharpen both descriptions.
- *404 returns "not found"* → return "no such customer; search by email instead".

## Sources
AAC-agentic-RAG (under 20 tools, description rules), Foundry-eval (evaluators and thresholds), Foundry-limits (tool limits and tool search; search summary, unverified in full).
