# Report template

Lead with the verdict. Plain language first; evidence and technical detail after. Paste the scorecard and findings from `node scripts/score.js review/results.json` rather than retyping them.

---

# Orchestration review: {system name}

**Reviewed:** {date} · **Scope:** {what was looked at} · **Not available:** {evidence that was missing}

## Verdict

{Two or three sentences: is the orchestration sound, what is the single biggest problem, and what happens if it is not fixed.}

**Verification:** {n} rounds, {clean / not clean: list what is still unverified}
**Score:** {n} / 100 · **Grade:** {A–E} {cap note} · **Risk tier:** {low / medium / high} · **Coverage:** {n}% {"provisional" if under 70%}
**Complexity:** {level it is at} → {level it should be at}: {under-built / right-sized / over-built}

## Fix these first


1. {Finding title} — {one-line fix} — {owner}
2. …
3. …

{At most five: by severity, then criterion weight.}

## What is in the wrong place

| Behaviour | Where it is now | Where it belongs | Finding |
|---|---|---|---|
| {e.g. deadline calculation} | {system prompt, line 61} | {code: `compute_deadline` tool} | {LOG-F1} |

{From the placement test. Omit the section if nothing is misplaced.}

## Scorecard

{Table from the script: criterion, weight, verdict, score, checks passed, findings.}

## Findings

{From the script, most important first. Each has: what, impact, evidence, fix.}

## Measured quality

| Measure | Value | Threshold | Source |
|---|---|---|---|
| {e.g. Tool Call Accuracy} | {3.8 / 5} | {3} | {evaluation run of {date}} |

{Only numbers that were actually measured. Write "not measured" for gaps that matter.}

## What was not reviewed

{Criteria marked not applicable or not reviewed, checks left as "unknown" because evidence was not supplied, and what would be needed to assess them.}

## Method

Sixteen criteria, one reviewer per criterion, findings verified against the cited files, scored by script. Thresholds marked "guide" are recommendations, not hard limits. Standards used: Microsoft Azure Architecture Center, Cloud Adoption Framework, Well-Architected Framework, Microsoft Foundry Agent Service documentation, Foundry evaluators and the OWASP Top 10 for Agentic Applications.
