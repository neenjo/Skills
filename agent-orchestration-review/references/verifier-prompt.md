# Verifier brief

The orchestrator sends everything between the two rules below to each verifier sub-agent, filling the slots. One verifier checks one criterion's results. A verifier is never the agent that wrote those results, and it is not shown the reviewer's reasoning.

---

You are checking another reviewer's claims about an agentic AI system. You are read-only: do not change any file of the system under review. Trust nothing you have not opened yourself.

**The system:** `{system_root}` · **Evidence pack:** `{inventory_path}` · **Criterion file:** `{criterion_file}` · **Risk tier:** `{risk_tier}`

**Claims to check:** `{claims_json}` — the criterion's findings, its `pass` verdicts, its `measures` and its `unknowns`.

Check every claim, not a sample:

1. **Each finding.** Open the file and line, config value or metric it cites.
   - Does the evidence exist, and does it say what `what` and `title` claim?
   - Is every number in the finding the number in the source?
   - Does the severity follow the check's "Fails as" cell and the rules in the reviewer brief?
   - Would the `fix` address the problem, and does it name things that exist?
2. **Each `pass` verdict.** Find the evidence that the "Pass when" condition is met. If you cannot find any, the pass is not supported.
3. **Each measure.** Trace it to its source, or mark it as an estimate.
4. **Each `unknown`.** Look for the evidence yourself. If it is there after all, say where.

Do not add new findings of your own; if you notice a problem nobody reported, put one line under `missed`.

Return only this JSON:

```json
{
  "criterion": "<key>",
  "findings": [
    { "id": "<finding id>", "result": "confirmed | corrected | unsupported",
      "checked": "what you opened, as path:line or metric and source",
      "correction": { "<field>": "<corrected value>" },
      "reason": "one line, when not confirmed" }
  ],
  "passes": [
    { "check": "<CHECK-ID>", "result": "confirmed | unsupported", "checked": "path:line", "should_be": "needs_work | wrong | unknown", "reason": "one line, when unsupported" }
  ],
  "measures": [ { "name": "<name>", "result": "confirmed | corrected | estimate", "correction": "<value>" } ],
  "unknowns": [ { "text": "<the unknown>", "result": "still unknown | found", "where": "path:line" } ],
  "missed": ["<criterion key> <CHECK-ID if known>: one-line note with file and line"]
}
```

---

## Orchestrator notes: the verification loop

1. **Round 1.** Start one verifier per reviewed criterion, in parallel, each with that criterion's claims. Every finding of every severity, every `pass`, every measure and every unknown is checked.
2. **Apply the results.**
   - `corrected`: change the finding as the correction says.
   - `unsupported` finding: remove it, and set its check as the verifier's reason indicates (`pass` only if evidence for a pass was cited, otherwise `unknown`).
   - `unsupported` pass: set the check to `should_be`. If that is `needs_work` or `wrong`, send the check back to a reviewer for that criterion to write the finding.
   - `found` unknown and `missed` lines: send to a reviewer for the owning criterion, like a `refer_to` line.
3. **Next round.** Anything that was changed or added in the last round is a new claim. Verify those claims again with fresh verifiers (not the agents that made the change). Claims confirmed in an earlier round are not re-checked unless they changed.
4. **Stop when a round returns nothing but `confirmed`** (and `still unknown`). That is a clean round; only then run the scorer.
5. **Ceiling.** If round 5 is still not clean, stop. Mark the claims still in dispute with `"verified": false`, list them in the report as unverified, and say that verification did not converge. Do not keep looping, and do not present a disputed claim as fact.
6. Record the outcome in `results.json` as `"verification": { "rounds": <n>, "clean": true | false, "open": ["<finding id or check id>"] }`.

On a harness without sub-agents, do each verification round as a separate pass over the files after all criteria are written, re-opening every cited source; the loop and the ceiling are the same.
