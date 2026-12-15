# 01 · Need and right-sizing

**Question:** Is this the simplest design that reliably meets the requirement?
**Key:** `need` · **Weight:** 8 · **Applies:** always

Microsoft's guidance is to use the lowest of three levels that reliably works: a direct model call, a single agent with tools, or multi-agent orchestration. A single agent with tools is the usual enterprise default. Agent layers add latency, attack surface and testing cost.

## Evidence to collect
- The stated task and its variability (how many distinct request types, how many domains)
- Count of agents, and what each one uniquely does (tools, knowledge, permissions, model)
- Any record of a single-agent or non-AI baseline being tried
- Security, compliance or team boundaries between parts of the system

## Checks
| ID | Check | Pass when | Fails as |
|---|---|---|---|
| NEED-1 | AI is warranted | The task needs language understanding or judgement; it could not be plain code, a rules engine or a form | Warning |
| NEED-2 | Agent is warranted | The task needs tool choice or multi-step reasoning; a single prompt (classify, summarise, extract) would not do (a fixed pipeline wrapped in an agent is LOG-3) | Warning |
| NEED-3 | Complexity level is justified (multi-agent only) | Multi-agent is used only for crossing security/compliance boundaries, multiple owning teams, real parallel specialisation, or one agent demonstrably failing from prompt complexity or tool overload | Warning |
| NEED-4 | Single-agent test was run (multi-agent only) | A written record (design note, evaluation run or commit history) shows a single agent was tried and measured before splitting, or a boundary reason makes the test moot | Warning |
| NEED-5 | Every agent is specialised (multi-agent only) | Each agent differs in tools, knowledge, permissions or model; none is a persona-only split | Warning |
| NEED-6 | Buy-before-build considered | A written record shows an off-the-shelf or SaaS agent was considered; `na` if the task is not generic | Info |
| NEED-7 | Not under-built | Tool count, prompt size and permission mix are within the guides of TOL-1, INS-3 and SEC-3, and traces show no tool confusion; `unknown` without traces. Judge only whether splitting would help; the tool count itself is TOL-1 | Warning |

## Verdict on complexity
Return these three fields under `measures`; the report shows them beside the grade:

- `complexity_level`: the level the system is at now: `direct model call`, `single agent with tools` or `multi-agent` (add the agent count).
- `should_be`: the level it should be at, in the same words.
- `complexity_verdict`: `over-built` if NEED-1, NEED-2, NEED-3 or NEED-5 fails; `under-built` if NEED-7 fails; otherwise `right-sized`. If both apply, say `over-built` and explain in a finding.

## Typical findings and fixes
- *Planner, reviewer and executor "agents" that share the same tools and model* → merge into one agent with sections in its instructions.
- *An agent wrapping a fixed three-step pipeline* → a workflow in code with model calls at the steps that need them.
- *One agent with 40 tools across billing, IT and HR* → split along the permission boundary.

## Sources
AAC-patterns (complexity levels, anti-patterns), CAF-ops (decision tree), WAF-AI.
