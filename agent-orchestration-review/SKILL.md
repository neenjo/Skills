---
name: agent-orchestration-review
description: Review whether an agentic AI system is orchestrated correctly, against Microsoft's guidance for Azure / Microsoft Foundry hosted agents. Checks orchestration pattern, logic placement (code vs prompt), instructions, skills, knowledge base and RAG, tool calling, context, complexity, reliability, security, oversight, evaluation, cost and lifecycle. Runs one reviewer agent per criterion, verifies findings, and produces a scored report. Use when asked to audit, review, assess or score an agent, multi-agent system, orchestrator, hosted agent or agent design, or to decide whether something should be a skill, knowledge, a tool, code or a prompt.
---

# Agent orchestration review

Reviews an agentic system the way an architecture board would: sixteen criteria, each judged by its own reviewer agent from its own criterion file. Every claim is then checked by separate verifier agents, round after round, until a round finds nothing to correct; only then is it scored, by deterministic code.

The review system follows the rules it enforces: one orchestrator, a **concurrent fan-out** of read-only specialist reviewers (no shared mutable state), fixed limits on retries and verification rounds, verification of each agent's output before it is used, and scoring done in code rather than by a model.

## Inputs

Ask for (or locate) what exists; review whatever is available and record what was missing:

- Agent code and orchestration/workflow definitions
- System prompts / instructions, skill folders, tool definitions and schemas
- Knowledge and retrieval set-up (indexes, knowledge bases, chunking config)
- Deployment config (`azure.yaml`, agent version definition, Dockerfile, identity and role assignments)
- Traces, evaluation results, cost and token reports, incident history
- The stated purpose of the system and what a wrong action would cost (sets the risk tier)

## Process

1. **Scope.** State in two lines what the system is for. Keep all review output in a `review/` folder in your working directory, outside the system under review.
2. **Build the evidence pack once.** Write `review/inventory.md`: agents and their jobs, orchestration graph, each prompt with its size in tokens (characters ÷ 4 is acceptable when no tokenizer is to hand; label it "estimate"), every tool (name, description, parameters, who can call it), skills, knowledge sources, state stores, models per step, identity and permissions, and any measured data (runs, failures, tool calls per run, context size). Reviewers read this instead of rediscovering it. Then set the **risk tier** from the tools' side effects and the data handled (see [references/scoring.md](references/scoring.md)); if it is unclear, use the higher tier and say so.
3. **Fan out: one reviewer per criterion, in parallel.** Read each "Applies" line in [criteria/](criteria/) against the inventory and record any criterion that does not apply as `applicable: false` with the reason; start no reviewer for it. For each criterion that applies, start a read-only sub-agent with the brief in [references/reviewer-prompt.md](references/reviewer-prompt.md), that one criterion file, and the inventory. Each returns JSON in the schema given there. Reviewers never edit the system under review.
4. **Verify with sub-agents, and repeat until clean.** Start one verifier sub-agent per reviewed criterion, in parallel, with the brief in [references/verifier-prompt.md](references/verifier-prompt.md). A verifier is never the agent that produced the claims. Every finding of every severity, every `pass` verdict, every number and every unknown is checked against the file, line or metric it rests on; nothing is sampled. Apply the corrections, follow up the reviewers' `refer_to` lines, and change check verdicts to match. Then verify whatever changed, with fresh verifiers. Repeat until a round returns nothing but "confirmed". Stop at five rounds: anything still in dispute is marked unverified and reported as such, never presented as fact.
5. **Score in code.** Save the verified results as `review/results.json` and run `node scripts/score.js review/results.json`. Do not compute scores by hand or by model. If the script reports inconsistencies, fix the file and re-run, at most twice; then report what is still inconsistent and stop.
6. **Report.** Fill [references/report-template.md](references/report-template.md): verdict and grade first, the top fixes in order, then the scorecard and findings. Plain language first, evidence second.
7. **Show it, when asked.** If the user wants to see the results, asks what is lacking, or asks for a dashboard, page or interface, run `node scripts/build-report.js review/results.json review/report.html` and give them that file (or publish it where the harness hosts pages). Do not hand-write the page.

The review itself is one pass per criterion; only verification repeats. If a reviewer returns malformed output, re-run that reviewer once; if it fails again, leave that criterion out of the results (the scorer reports it as not reviewed and lowers coverage) and say so.

## The interactive report

`scripts/build-report.js` fills [assets/report-template.html](assets/report-template.html) with the scored results and writes one self-contained HTML file that opens from disk. Top to bottom it shows:

- the grade, a one-sentence verdict, score, risk tier, coverage and complexity verdict
- **Fix these first:** the five most serious findings with fix and owner
- **In the wrong place:** each misplaced behaviour as "where it is now → where it belongs", from findings that carry a `placement`
- **Where it falls short:** a bar for each area, worst first; selecting one filters the findings
- **All findings:** searchable and filterable; plain-language detail by default, evidence in a Technical view
- **Not assessed:** areas skipped or not applicable, and questions the evidence could not answer

It follows the viewer's light or dark setting and has a switch for both. A built example is [examples/sample-report.html](examples/sample-report.html). To restyle the page, edit the template, not the output.

## The sixteen criteria

| # | Criterion | Core question | Weight |
|---|---|---|---|
| 01 | [Need and right-sizing](criteria/01-need-and-right-sizing.md) | Is this the simplest design that reliably works? | 8 |
| 02 | [Orchestration pattern](criteria/02-orchestration-pattern.md) | Does the pattern match the shape of the work? | 8 |
| 03 | [Logic in code](criteria/03-logic-in-code.md) | Are fixed rules done by code, not asked of the model? | 10 |
| 04 | [Instructions](criteria/04-instructions.md) | Are prompts short, clear and consistent? | 6 |
| 05 | [Skills](criteria/05-skills.md) | Are occasional procedures packaged as skills? | 5 |
| 06 | [Knowledge and RAG](criteria/06-knowledge-and-rag.md) | Do facts live in one looked-up, governed source? | 8 |
| 07 | [Tool design and calling](criteria/07-tool-design-and-calling.md) | Right tools, right arguments, no repeats? | 8 |
| 08 | [Context and state](criteria/08-context-and-state.md) | Does each step carry only what it needs? | 6 |
| 09 | [Hosted-agent fit](criteria/09-hosted-agent-fit.md) | Is it built the way Foundry hosted agents expect? | 7 |
| 10 | [Reliability](criteria/10-reliability.md) | Do failures retry, pause or stop cleanly? | 7 |
| 11 | [Security and guardrails](criteria/11-security-and-guardrails.md) | Least privilege, safe inputs, safe actions? | 9 |
| 12 | [Human oversight](criteria/12-human-oversight.md) | Are risky actions gated by a person? | 5 |
| 13 | [Tests and evaluations](criteria/13-tests-and-evaluations.md) | Is every change measured before release? | 6 |
| 14 | [Observability and cost](criteria/14-observability-and-cost.md) | Is every run traced and costed? | 3 |
| 15 | [Model choice](criteria/15-model-choice.md) | Is each step on the smallest model that works? | 2 |
| 16 | [Lifecycle and governance](criteria/16-lifecycle-and-governance.md) | Versioned, owned, stoppable? | 2 |

## Scales

- **Check verdict:** Pass / Needs work / Wrong, plus Not applicable (nothing to check) and Unknown (evidence not supplied) — every Needs work or Wrong check needs a finding, and every Critical or Warning finding needs evidence.
- **Finding severity:** Critical / Warning / Info.
- **Complexity level:** direct model call → single agent with tools → multi-agent; judged under-built, right-sized or over-built.
- **Placement:** every piece of behaviour is enforced in exactly one of instruction, skill, knowledge, tool, code or workflow (see [references/placement-test.md](references/placement-test.md)).
- **Measured quality:** Foundry evaluator scores, 1–5 passing at 3, or pass/fail; a measured score below the bar fails KNO-12, TOL-12 or TST-12.
- **Risk tier:** Low / Medium / High. It raises the severity of the checks that say "at High tier" or "at Medium or High tier", and any Critical finding at High tier caps the grade at D.
- **Overall:** weighted 0–100 and a grade A–E. A criterion with a Critical finding scores at most 50, and Critical findings cap the grade.

Details and weights: [references/scoring.md](references/scoring.md).

## Running on harnesses without sub-agents

Run the criteria one after another in the same session, reading one criterion file at a time and writing its JSON before moving on. Verification is then a separate pass that re-opens every cited source, repeated until clean under the same five-round ceiling. To cut cost, **quick mode** groups them into six passes: design (01–03), prompts and placement (04–06), tools and context (07–08, 15), platform and reliability (09–10), safety (11–12), operations (13–14, 16). Each pass still writes one JSON object per criterion.

## Honesty rules

- A control that is absent from the files supplied is "Wrong". A check that cannot be judged because the evidence was not supplied is "Unknown" with a note saying what was missing, never a guessed Pass. Unknown checks lower coverage, and below 70% coverage the grade is marked provisional.
- No claim reaches the report unverified without being labelled so. The report states how many verification rounds ran and whether the last one was clean.
- Numbers quoted in findings come from the system's files or traces. A figure worked out during the review is labelled "estimate"; anything else is "not measured".
- Thresholds marked "guide" in the criterion files are Microsoft recommendations or this skill's inference, not hard limits; say so when citing them. "Platform limit" marks a value the platform enforces.
- Sources and their confirmation status: [references/sources.md](references/sources.md).
