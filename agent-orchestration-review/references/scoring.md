# Scoring

Scoring is done by [`scripts/score.js`](../scripts/score.js), never by hand or by a model. The script reads weights and check IDs from the criterion files, so those files are the single source of truth.

## Risk tier

Set once, after the inventory is built, from what the tools can do and what data is handled. If it is unclear, use the higher tier and say so. It raises the severity of the checks that say "at High tier" or "at Medium or High tier".

| Tier | When |
|---|---|
| Low | Read-only or advisory; a wrong answer is an inconvenience |
| Medium | Takes reversible actions, or its output drives decisions; internal data |
| High | Irreversible or external actions (money, deletion, customer messages, production changes), regulated or restricted data |

## Check verdicts

| Verdict | Meaning | Points |
|---|---|---|
| `pass` | The "pass when" condition is met, with evidence | 1 |
| `needs_work` | Partly met: some of the check's conditions hold | 0.5 |
| `wrong` | Not met, including a control that is simply absent from the files supplied | 0 |
| `na` | The thing the check is about does not exist in this system | excluded |
| `unknown` | The evidence needed to judge was not supplied | excluded, and lowers coverage |

Absent is not the same as unknown. "There is no timeout in the code" is `wrong`. "No traces were supplied, so repeat calls cannot be counted" is `unknown` with a line under `unknowns`, and it lowers coverage. "There is no group chat, so its size limit has nothing to check" is `na` and costs nothing.

Every `needs_work` or `wrong` check must have at least one finding that cites it.

## Finding severity

Use the criterion file's "Fails as" column:

- The cell gives the severity for a `wrong` check. Where it names a condition ("Critical if…", "Critical at High tier"), a failure that does not meet the condition takes the "else" severity, or Warning if none is given.
- For `needs_work`, go one level lower (Info stays Info), unless the evidence shows the gap can itself cause the harm that makes it Critical.
- "Info here: … refer it" marks a check whose problem another criterion owns. It gets a one-line Info finding; the owner writes it up in full, so one defect does not produce several Critical findings.

| Severity | Meaning |
|---|---|
| Critical | Can cause wrong actions, data exposure, unbounded cost or loops, or stale facts reaching users; or breaks a stated legal or organisational prohibition; or, at High tier, lets changes or actions go out unchecked or untraceable |
| Warning | Raises cost, latency or error rate, or makes the system hard to change safely |
| Info | Improvement with small effect, or a pointer to a problem another criterion owns |

Critical and Warning findings need evidence: a file and line, a config value, or a measured number.

## Criterion verdict and score

- **Score** = average points over assessed checks, as a percentage. A criterion with a Critical finding scores at most 50, so one serious failure is not diluted by many easy passes.
- **Verdict** = Wrong if the criterion has any Critical finding; otherwise Needs work if any assessed check is not `pass`; otherwise Pass. Not applicable if nothing could be assessed.

## Overall score and grade

- **Overall** = weighted average of criterion scores over applicable criteria, 0–100.
- **Grade:** A ≥ 85, B ≥ 70, C ≥ 55, D ≥ 40, E below 40.
- **Caps:** any Critical finding caps the grade at C. Three or more Critical findings, or any Critical finding at High tier, cap it at D. A finding that is Critical only because of the tier counts like any other.
- **Coverage** = of the checks that are relevant (not `na`), the share that could be assessed (not `unknown`), weighted by criterion, across every criterion that applies. A criterion that was not reviewed counts as nothing assessed; a criterion marked `applicable: false`, or with every check `na`, is left out altogether. Below 70% the grade is marked provisional, so a review that could not judge most checks cannot produce a confident grade.

## Complexity verdict

Reported separately from the score, from criterion 01: the level the system is at (direct model call, single agent with tools, multi-agent), the level it should be at, and one of under-built, right-sized or over-built.

## Results file

`review/results.json`:

```json
{
  "system": "support-triage-agent",
  "riskTier": "medium",
  "reviewed": [
    {
      "criterion": "logic",
      "applicable": true,
      "checks": { "LOG-1": "wrong", "LOG-5": "needs_work" },
      "rest": "pass",
      "findings": [
        {
          "id": "LOG-F1", "check": "LOG-1", "severity": "critical",
          "title": "Response deadlines are worked out by the model",
          "what": "…", "impact": "…",
          "evidence": "prompts/system.md:61; 9 of 212 deadlines wrong",
          "fix": "…", "confidence": "high"
        }
      ]
    }
  ]
}
```

- `checks` maps check ID to verdict. Reviewer agents list every check. `"rest"` (`"pass"`, `"na"` or `"unknown"`) is a shorthand for files written or merged by hand: it states the verdict for every check not listed, and is used in the sample.
- `verification`: `{ "rounds": 2, "clean": true, "open": [] }`, written by the orchestrator after the verification loop ([verifier-prompt.md](verifier-prompt.md)). A finding still in dispute when the loop stops carries `"verified": false`. The reports show the rounds and flag unverified findings; if `verification` is missing, or not clean, the reports say so.
- Optional fields: `reviewedOn` (date shown in the report); per criterion `measures`, `unknowns` and `note`; per finding `owner`, `confidence` and `placement` — `{ "behaviour": "…", "now": "…", "belongs": "…" }` for anything the [placement test](placement-test.md) says is in the wrong place. Criterion `need` reports `measures.complexity_level`, `measures.should_be` and `measures.complexity_verdict`.
- `applicable: false` (with a `note` saying why) removes a whole criterion from the score and from coverage. It must be `true` or `false`, and a criterion marked `false` may not carry findings or verdicts other than `na`; the scorer rejects both.
- A criterion that could not be reviewed is left out of `reviewed`; the script reports it as not reviewed and counts it as nothing assessed.
- The script exits with an error, and no score, if the file is inconsistent: unknown check IDs, a failed check with no finding, a finding citing a passed, `na` or `unknown` check, a Critical / Warning finding with no evidence, a criterion listed twice, a finding ID used twice, a not-applicable criterion that carries findings, or entries of the wrong shape.
