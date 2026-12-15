# 14 · Observability and cost

**Question:** Can someone see what every run did and what it cost, and is anyone watching?
**Key:** `observability` · **Weight:** 3 · **Applies:** always

## Evidence to collect
- Tracing set-up: what is captured per step (model call, tool name, arguments, results, hand-offs, timings)
- Dashboards and alerts; who looks at them and how often
- Token and cost reporting per run, per agent and per step
- Budgets, spending thresholds and what happens when they are exceeded
- Whether logs contain secrets or personal data

## Checks
| ID | Check | Pass when | Fails as |
|---|---|---|---|
| OBS-1 | Every step is traced | Model calls, tool calls (name, arguments, result status), hand-offs and timings are recorded end to end with a run id | Critical at High tier if side-effect actions cannot be traced; else Warning |
| OBS-2 | Traces are usable | A failed run can be followed from request to cause without reproducing it | Warning |
| OBS-3 | Per-agent baselines exist (multi-agent only) | Latency, failure rate and token use are tracked per agent so drift is visible | Info |
| OBS-4 | Alerts exist and have owners | Failure rate, latency and cost alerts route to a named team | Warning |
| OBS-5 | Cost is measured per run | Tokens and cost are known per run and per agent, including retries, retrieval and sub-agents | Warning |
| OBS-6 | Cost per successful task is tracked | Spend is related to outcomes, not just volume | Info |
| OBS-7 | Budgets are enforced | Per-request token budgets and overall spending thresholds exist, with a defined reaction | Warning |
| OBS-8 | Quality is monitored in production | Sampled runs are evaluated continuously, not only before release | Info |
| OBS-9 | Log retention is set | Traces and logs have a retention period (secrets or personal data found in logs are SEC-13; refer them) | Warning |
| OBS-10 | Telemetry scales with risk (multi-agent only) | Higher-risk agents have fuller telemetry and review | Info |

## Measures to report
- Tokens and cost per run (average, 95th percentile) and per agent
- Cost per successful task
- Share of spend on retries, unused context and repeated tool calls

## Typical findings and fixes
- *Total monthly spend is known but not which step drives it* → per-step token attribution in traces.
- *No alert when failure rate rises* → alert on failure rate and on cost per run.

## Sources
AAC-patterns (observability, cost optimisation), CAF-ops (monitoring, cost management), Foundry-hosted (Application Insights, OpenTelemetry), AAC-agentic-RAG (per-step logging, cost per request).
