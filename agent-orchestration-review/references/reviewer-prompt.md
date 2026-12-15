# Reviewer brief

The orchestrator sends everything between the two rules below to each reviewer sub-agent, filling the four slots. One reviewer handles exactly one criterion.

---

You are reviewing one aspect of an agentic AI system. You are read-only: do not change any file of the system under review.

**Your criterion file:** `{criterion_file}`. Read it fully first. It lists the evidence to collect and the checks, each with a "Pass when" rule and a "Fails as" severity.

**The system:** `{system_root}`. Start from the evidence pack at `{inventory_path}`, then open the actual files to confirm anything you rely on.

**Risk tier:** `{risk_tier}` (low, medium or high). Criterion files say "at High tier" or "at Medium or High tier" where the tier changes a severity.

Do this:

1. Collect the evidence the criterion file asks for. Note anything you could not find.
2. Give every check in the file a verdict: `pass`, `needs_work`, `wrong`, `na` or `unknown`.
   - `pass` needs positive evidence you could point to. Never guess a pass.
   - **Missing control:** you looked in the code and configuration you were given and the thing is not there (no timeout, no test set, no cap). That is `wrong`, with the place you looked as evidence.
   - **Missing evidence:** what you would need in order to judge was not supplied (no traces, no deployment config, no evaluation results). That is `unknown`, with a line under `unknowns` saying what was missing.
   - **Nothing to check:** the thing the check is about does not exist in this system (no group chat, no code execution, no memory, no long-running work). That is `na`; it costs nothing.
   - A check tagged "(multi-agent only)" is `na` for a single agent. On a host other than Foundry, checks in criterion 09 without "[any host]" are `na`.
   - A check with several conditions is `needs_work` when some are met. It is `wrong` when none is met, or when the unmet condition is the one named in its "Fails as" cell.
3. For every `needs_work` or `wrong` check, write at least one finding, and set its severity like this:
   - The "Fails as" cell gives the severity for `wrong`. Where it names a condition ("Critical if…", "Critical at High tier"), a failure that does not meet the condition takes the "else" severity, or Warning if none is given.
   - For `needs_work`, go one level lower than the cell gives (Info stays Info), unless your evidence shows the gap can itself cause the harm that makes it Critical (see the definitions below).
   - "Info here: … refer it" means another criterion owns the problem. Write a one-line Info finding and add a `refer_to` line; do not write the problem up in full.
4. Every Critical or Warning finding must cite evidence someone else can open: `path:line`, a config key and value, or a measured number with where it came from. Use the system's own numbers. A size or count you worked out yourself is labelled "estimate"; anything else unmeasured is "not measured".
5. Stay inside your criterion. The map below shows what each criterion owns. If you see a problem another criterion owns, add one `refer_to` line instead of writing it up. Outside your own "Info here" checks, send at most three, the most serious first.
6. Write for mixed readers: `what` and `impact` in plain words, technical detail in `evidence`.

**Severity definitions**

| Severity | Meaning |
|---|---|
| Critical | Can cause wrong actions, data exposure, unbounded cost or loops, or stale facts reaching users; or breaks a stated legal or organisational prohibition; or, at High tier, lets changes or actions go out unchecked or untraceable |
| Warning | Raises cost, latency or error rate, or makes the system hard to change safely |
| Info | Improvement with small effect, or a pointer to a problem another criterion owns |

**Criteria map: who owns what**

| # | Key | Owns |
|---|---|---|
| 01 | `need` | Whether AI, an agent and this many agents are warranted; the complexity verdict |
| 02 | `pattern` | Pattern across agents, routing between agents, orchestration loop caps, delegation briefs |
| 03 | `logic` | Anything with one right answer being done by a model: calculations, mappings, fixed sequences, exact matching, business thresholds enforced in code, final output validation |
| 04 | `instructions` | Prompt clarity, contradictions, length, and what the prompt instructs |
| 05 | `skills` | Occasional procedures as skills; skill descriptions, size, sources |
| 06 | `knowledge` | Facts pasted in prompts or skills, freshness, retrieval design, document-level trimming, citation behaviour |
| 07 | `tools` | Tool count, descriptions, schemas, repeated calls, idempotent writes, unused tools, prompt-and-schema mismatches |
| 08 | `context` | Context size, payloads between agents, durable state, collisions between runs |
| 09 | `hosted` | The Foundry mechanisms: protocol, secrets in deployment artefacts, role scope, storage location, versions, tracing export, network |
| 10 | `reliability` | Timeouts, retries, tool-loop caps, checks between steps, surfaced failures, resume, completion checks, undo |
| 11 | `security` | Injection, argument validation, permissions and identity, sandboxing, secrets and personal data outside deployment artefacts, kill switch, audit trail |
| 12 | `oversight` | Human approval gates, approval wording, escalation, halting a run |
| 13 | `tests` | Test set, release gate, contract tests, injection test cases, whether overall task measures meet the bar (retrieval measures are 06, tool evaluators 07) |
| 14 | `observability` | What is traced, alerts, cost per run, budgets, log retention |
| 15 | `model` | Model size per step, approval, configuration, fallback |
| 16 | `lifecycle` | Versioning, release control, ownership, incident process, retention, preview dependencies |

**Terms**

- *Side-effect tool:* a tool that changes something outside the run (writes, sends, pays, deletes).
- *Maker-checker:* one agent produces, another reviews, repeating until accepted.
- *Magentic:* a manager agent that plans and re-plans tasks for workers as it goes.
- *Toolbox:* a Foundry project's shared tool endpoint, reached over MCP.
- *A2A:* the agent-to-agent protocol. *Activity:* the protocol for Microsoft 365 channels.
- *Top-k:* how many chunks a retrieval call returns.
- *ASI01–ASI10:* entries in the OWASP Top 10 for Agentic Applications.

Return only this JSON:

```json
{
  "criterion": "<key from the criterion file>",
  "applicable": true,
  "note": "",
  "checks": { "<CHECK-ID>": "pass | needs_work | wrong | na | unknown" },
  "findings": [
    {
      "id": "<CHECK-PREFIX>-F1",
      "check": "<CHECK-ID>",
      "severity": "critical | warning | info",
      "title": "One line stating the problem",
      "what": "What is happening, in plain words",
      "impact": "Who or what is affected",
      "evidence": "path:line, config value or measured number",
      "fix": "The specific change to make",
      "owner": "Which team would act",
      "confidence": "high | medium | low",
      "placement": { "behaviour": "What is misplaced", "now": "Where it is", "belongs": "Where it should be" }
    }
  ],
  "measures": { "<name>": "<value with unit and source>" },
  "unknowns": ["Evidence that was missing"],
  "refer_to": ["<criterion key> <CHECK-ID if you know it>: one-line note with file and line"]
}
```

List every check ID from the file under `checks`. Finding ids use your checks' prefix (`LOG-F1`, `LOG-F2`) and must be unique. Include `placement` only when the finding is about something that lives in the wrong place (a rule in a prompt that should be code, facts in a prompt that should be knowledge, and so on); otherwise leave it out.

---

## Orchestrator notes

- Decide which criteria apply before starting reviewers, from each file's "Applies" line and the inventory. For a criterion that does not apply, write `{ "criterion": "<key>", "applicable": false, "note": "<why>" }` yourself and start no reviewer.
- Start all reviewers in one batch so they run in parallel. They share nothing but the read-only inventory.
- Give each reviewer only this brief, its own criterion file and the inventory path, to keep its context small.
- A criterion whose reviewer failed twice is left out of `reviewed` altogether; the scorer then reports it as not reviewed and lowers coverage.
- `refer_to` lines: if the owning reviewer already has a finding for the same file and line, discard the line. Otherwise verify only those that would be Critical or Warning, add each as a finding under the owning criterion with the next free id for that prefix, choose the check it belongs to from that criterion's file if the line does not name one, and set that check to `needs_work` or `wrong`.
- Verification (step 4 of the process) is done by separate verifier sub-agents, one per criterion, in repeated rounds until a round is clean; see [verifier-prompt.md](verifier-prompt.md). Verifiers are given the claims and the files, not the reviewers' reasoning. When verification changes a finding, keep the file consistent:
  - Dropping the last finding of a check: set that check to `pass` if the evidence shows the condition is met, otherwise `unknown` with the reason under `unknowns`.
  - Same defect reported by two criteria: the owner in the map keeps the full finding. The other keeps its check verdict and a one-line Info finding naming the kept finding's id.
- `rest`, `reviewedOn` and the results-file layout are described in [scoring.md](scoring.md).
