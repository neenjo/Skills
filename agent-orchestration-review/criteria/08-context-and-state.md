# 08 · Context and state

**Question:** Does each step carry only the information it needs, and is state stored explicitly?
**Key:** `context` · **Weight:** 6 · **Applies:** always

Letting context grow as agents accumulate information is one of Microsoft's listed anti-patterns: it raises cost and latency and lowers accuracy.

## Evidence to collect
- Average and peak context size per run and per agent, broken down by block (system prompt, history, tool results, retrieved text, files)
- What is loaded up front vs fetched on demand
- What is passed between agents (full transcript or a summary / typed payload)
- Where state lives: process memory, session files, conversation store, state store, database
- Compaction or summarising behaviour, and what it drops

## Checks
| ID | Check | Pass when | Fails as |
|---|---|---|---|
| CTX-1 | Context size is measured | Tokens per run and per agent are tracked, with the largest blocks known | Warning |
| CTX-2 | Load on demand | Large material (history, documents, records) is fetched when needed rather than loaded at the start of every run | Warning |
| CTX-3 | Unused context is small | Under about a third (guide) of the loaded context goes unreferenced in sampled runs; `unknown` if not measured | Warning |
| CTX-4 | Payloads between agents are compact (multi-agent only) | Agents pass a summary or typed payload, not the whole accumulated transcript, unless the next agent needs it | Warning |
| CTX-5 | Growth is controlled | Long runs summarise or prune; compaction is tested so it does not silently drop needed content | Warning; Critical if content loss has caused wrong outputs |
| CTX-6 | State is explicit and durable | Task progress and intermediate results live in a durable store, not in the model's memory of the conversation or in process memory | Critical for long-running or resumable work; else Warning |
| CTX-7 | State is minimal and scoped | Only what is needed is persisted, and it is partitioned per user or session (retention is LIF-5; one user poisoning another's memory is SEC-7) | Warning |
| CTX-8 | Sub-agents isolate heavy reading (multi-agent only) | Bulk reading (long documents, large searches) happens in a sub-agent that returns only the relevant excerpt | Info |
| CTX-9 | No secrets in context | Credentials and unnecessary personal data are kept out of prompts, history and tool results | Info here: the exposure is written up once, under SEC-13, so refer it |
| CTX-10 | Runs do not collide | Two runs working on the same record cannot overwrite each other or act twice: writes use locking or version checks, and duplicate triggers are dropped (retry safety of a single tool call is TOL-9) | Warning; Critical when the record drives payments or external messages |

## Measures to report
- Average context per run (tokens) and the share never referenced
- Largest three context blocks
- Number of runs that hit compaction or the context limit

## Typical findings and fixes
- *Full ticket history loaded every run; 41% of context unused* → load the latest messages, fetch older history on demand.
- *Planner passes its entire transcript to each worker* → pass the task, constraints and needed facts only.

## Sources
AAC-patterns (context and state management, context-growth anti-pattern), Foundry-hosted (state store, session persistence).
