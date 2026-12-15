# 02 · Orchestration pattern

**Question:** Does the orchestration pattern match the shape of the work?
**Key:** `pattern` · **Weight:** 8 · **Applies:** when there is more than one agent, or code orchestrates more than one distinct model call. A single agent's tool loop alone does not count (it is covered by criterion 10). With one agent and several orchestrated model calls, mark PAT-3, PAT-6, PAT-7, PAT-8 and PAT-10 `na`.

## Evidence to collect
- The orchestration graph: who calls whom, in what order, who decides the next step (code or model)
- Which steps depend on earlier output and which are independent
- Loop and iteration limits; how completion is decided
- Latency per hop and end to end

## Pattern reference
| Pattern | Use when | Avoid when | Watch for |
|---|---|---|---|
| Sequential | Fixed order, each stage builds on the last | Stages are independent; backtracking or dynamic routing is needed | Early failures propagating |
| Concurrent | Independent tasks, several perspectives, latency matters | Steps need each other's output; no way to merge conflicting results; quota can't take the parallel load | Shared mutable state, missing aggregation rule |
| Group chat | Debate, review, maker-checker | A pipeline would do; real-time latency; no objective "done" test | Loops; more than three agents |
| Handoff | The right specialist only emerges mid-task | The right agent is knowable from the input (use deterministic routing) | Infinite or bouncing handoffs |
| Magentic (planner with task ledger) | Open-ended problems with no known path | The path is known; work is time-sensitive | Stalls, unpredictable cost |

## Checks
| ID | Check | Pass when | Fails as |
|---|---|---|---|
| PAT-1 | Pattern is identifiable | Each stage maps to one named pattern from the reference table; where patterns are combined, the design says which stage uses which (a pattern evident from the code counts, even with no design note) | Warning |
| PAT-2 | Pattern fits the dependencies | Dependent steps run in sequence and independent steps run concurrently | Critical if a model-driven pattern (group chat, handoff, magentic) runs a process whose steps are fixed and whose result drives an action; else Warning |
| PAT-3 | Simplest pattern that works | Group chat, handoff or magentic is not used where sequential or concurrent would do | Warning |
| PAT-4 | Routing is deterministic where it can be | When the target agent is knowable from the input, code or a classifier routes between agents; the model is not asked to choose (routing tables inside one prompt are LOG-2) | Warning |
| PAT-5 | Orchestration loops are bounded | Every maker-checker, handoff, group-chat and re-plan loop has an iteration cap and a defined fallback when the cap is hit (a single agent's tool loop is REL-3) | Critical if a loop has no cap; else Warning |
| PAT-6 | Completion is objective | Maker-checker and group chat have explicit pass/fail acceptance criteria | Warning |
| PAT-7 | Group size is controlled | Group chat has three or fewer agents (guide) | Warning |
| PAT-8 | Concurrent results are reconciled | There is a stated aggregation rule (vote, weighted merge, synthesis) and no shared mutable state between parallel agents | Warning |
| PAT-9 | Latency is accounted for | End-to-end latency across hops is measured and within the stated target; `na` if no target is stated | Info |
| PAT-10 | Delegated tasks are fully briefed | Each task the orchestrator passes to a worker states the objective, the inputs, the boundaries and the output format expected (what the worker's own prompt says is INS-8) | Warning |

## Typical findings and fixes
- *Triage agent "hands off" to billing or IT, but the ticket category already says which* → route in code on the category field.
- *Reviewer and writer loop with no cap* → cap at N rounds, then return best draft with a quality warning or escalate.
- *Planner agent for a process that is the same five steps every time* → sequential workflow.

## Sources
AAC-patterns (pattern tables, pitfalls, group-chat limit, maker-checker caps).
