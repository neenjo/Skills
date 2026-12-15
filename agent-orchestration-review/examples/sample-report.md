# Orchestration review: support-triage-agent (made-up sample)

**Score:** 69 / 100 · **Grade:** D (capped at D by 7 critical findings)
**Risk tier:** medium · **Coverage:** 96% of relevant checks assessed, by weight · **Findings:** 7 critical, 19 warning, 7 info
**Complexity:** multi-agent (3 agents) → multi-agent (right-sized)
**Reviewed:** 15 December 2026
**Verification:** 2 rounds, last round clean

| # | Criterion | Weight | Verdict | Score | Checks passed | Findings |
|---|---|---|---|---|---|---|
| 01 | Need and right-sizing | 8 | Needs work | 93 | 6 of 7 | 1 |
| 02 | Orchestration pattern | 8 | Needs work | 89 | 8 of 9 | 1 |
| 03 | Logic in code | 10 | Wrong | 50 | 5 of 8 | 3 |
| 04 | Instructions | 6 | Wrong | 50 | 7 of 10 | 3 |
| 05 | Skills | 5 | Needs work | 0 | 0 of 1 | 1 |
| 06 | Knowledge and RAG | 8 | Wrong | 50 | 8 of 10 | 2 |
| 07 | Tool design and calling | 8 | Wrong | 50 | 6 of 11 | 5 |
| 08 | Context and state | 6 | Needs work | 75 | 7 of 10 | 3 |
| 09 | Hosted-agent fit | 7 | Needs work | 96 | 12 of 13 | 1 |
| 10 | Reliability | 7 | Wrong | 50 | 9 of 13 | 4 |
| 11 | Security and guardrails | 9 | Needs work | 96 | 11 of 12 | 1 |
| 12 | Human oversight | 5 | Needs work | 90 | 9 of 10 | 1 |
| 13 | Tests and evaluations | 6 | Needs work | 73 | 8 of 11 | 3 |
| 14 | Observability and cost | 3 | Needs work | 95 | 9 of 10 | 1 |
| 15 | Model choice | 2 | Needs work | 81 | 6 of 8 | 2 |
| 16 | Lifecycle and governance | 2 | Needs work | 94 | 8 of 9 | 1 |

## Findings, most important first

### LOG-F1 · Critical · Response deadlines are worked out by the model from rules in the prompt
*Logic in code, check LOG-1 · owner: AI engineering*

**What:** The prompt tells the model to add 4 business hours, skipping weekends and holidays. That is arithmetic with fixed rules.

**Impact:** 9 of 212 tickets got the wrong deadline, so some will breach their service level unnoticed.

**In the wrong place:** Working out response deadlines. Now: System prompt (rule in prose). Belongs: Code: a tested compute_deadline tool.

**Evidence:** prompts/system.md:61; 9 of 212 deadlines differ from the calculated value, 7 of them across a weekend

**Fix:** Add a compute_deadline tool: a small tested function. The model passes the ticket time and reads back the answer.

### LOG-F2 · Critical · The $500 refund approval limit exists only in the prompt
*Logic in code, check LOG-6 · owner: AI engineering*

**What:** Nothing in the issue_refund tool checks the amount. The limit depends on the model following the instruction.

**Impact:** A model mistake or a manipulated ticket could issue a large refund with no approval.

**In the wrong place:** The $500 refund approval limit. Now: System prompt only. Belongs: Code: a check inside the issue_refund tool.

**Evidence:** prompts/system.md:97; tools/issue_refund.py has no amount check

**Fix:** Enforce the limit inside issue_refund and return an approval-required result above it.

### KNO-F1 · Critical · Price list is pasted into the system prompt and three weeks out of date
*Knowledge and RAG, check KNO-1 · owner: AI engineering with the pricing owner*

**What:** The real price list changed on 8 December; the copy in the prompt was last edited on 24 November.

**Impact:** Customers can be quoted old prices.

**In the wrong place:** Product price list. Now: System prompt (pasted copy). Belongs: Knowledge: lookup over the live price list.

**Evidence:** prompts/system.md:140-212, last edited 24 Nov; price list source updated 8 Dec

**Fix:** Remove the table and add a lookup tool over the live price list.

### TOL-F1 · Critical · Agent holds a delete permission it never uses
*Tool design and calling, check TOL-10 · owner: Platform team*

**What:** delete_ticket and merge_customers are registered but have not been called in 30 days and are not part of the job.

**Impact:** A mistaken or manipulated run could delete tickets.

**Evidence:** agent.yaml tools list (14 tools); 0 calls to delete_ticket and merge_customers in 30 days

**Fix:** Remove both tools; put any destructive tool behind approval.

### TOL-F5 · Critical · Prompt examples use a parameter name the tool no longer accepts
*Tool design and calling, check TOL-11 · owner: AI engineering*

**What:** The prompt shows search_tickets with date_from; the schema was renamed to from_date.

**Impact:** Calls are rejected and retried with no date filter; two runs failed.

**Evidence:** prompts/system.md:118; tools/schemas/search_tickets.json:14

**Fix:** Generate prompt examples from the schema and add a contract test.

### REL-F1 · Critical · A run that stops half-way leaves tickets half-updated
*Reliability, check REL-6 · owner: Platform team*

**What:** Ticket updates are not safe to repeat and runs cannot resume, so an aborted run leaves tickets tagged but not assigned.

**Impact:** Five tickets were left in that state today; customers wait longer.

**Evidence:** 5 aborted runs after the crm-tools outage; tools/update_ticket.py has no request key

**Fix:** Make updates idempotent and checkpoint progress so a run can resume.

### INS-F1 · Critical · Two escalation rules contradict each other
*Instructions, check INS-2 · owner: Support operations, then AI engineering*

**What:** One line says never escalate billing questions; another says escalate refunds over $500. Refunds are billing questions.

**Impact:** Large refunds are handled inconsistently: 6 of 11 were escalated, 5 were not.

**Evidence:** prompts/system.md:34 and prompts/system.md:97; 11 large refunds in sample, 6 escalated

**Fix:** Agree one rule, state it once, and add two test cases.

### LOG-F3 · Warning · Duplicate-ticket check is asked of the model
*Logic in code, check LOG-5 · owner: AI engineering*

**What:** The model compares each ticket with open ones. Most duplicates are exact resubmissions.

**Impact:** An unneeded model call on every ticket.

**In the wrong place:** Spotting duplicate tickets. Now: A model call on every ticket. Belongs: Code: compare body hashes first.

**Evidence:** 31 duplicates found in 212 runs, 27 with byte-identical bodies

**Fix:** Compare body hashes in code first; ask the model only about near matches.

### NEED-F1 · Warning · No record that a single agent was tried before splitting into three
*Need and right-sizing, check NEED-4 · owner: AI engineering*

**What:** Triage, reply drafting and escalation are separate agents, but nothing shows a single agent was measured first.

**Impact:** The split may be justified, but there is no baseline to prove it or to compare cost against.

**Evidence:** docs/architecture.md has no baseline section; no single-agent run in evaluation history

**Fix:** Run the test set once against a single agent with all tools and record quality, latency and cost.

### PAT-F1 · Warning · The model chooses the next agent although the ticket category already decides it
*Orchestration pattern, check PAT-4 · owner: AI engineering*

**What:** Triage hands off to reply drafting or escalation by model decision. The ticket's category and priority fields determine the route in every sampled run.

**Impact:** An extra model call per ticket and occasional wrong routes.

**In the wrong place:** Choosing the next agent. Now: Model decision (handoff). Belongs: Workflow: route in code on category.

**Evidence:** orchestrator.py:44 handoff tool; 212 of 212 routes match category-to-agent mapping

**Fix:** Route in code on category and priority; keep handoff only for the uncategorised tickets.

### KNO-F2 · Warning · Retrieval quality has never been measured
*Knowledge and RAG, check KNO-11 · owner: AI engineering*

**What:** There is no query set for the knowledge base and no groundedness or relevance scores.

**Impact:** Nobody can tell whether answers are grounded, or whether a change made retrieval worse.

**Evidence:** No retrieval cases in tests/eval; no evaluator runs recorded

**Fix:** Build a query set including questions the content cannot answer; score groundedness and relevance.

### TOL-F2 · Warning · The same customer record is fetched 3.4 times per run
*Tool design and calling, check TOL-6 · owner: AI engineering*

**What:** get_customer is called again at each step instead of reusing the first result.

**Impact:** Slower runs and extra load on the CRM.

**Evidence:** 721 get_customer calls across 212 runs; identical arguments in 509

**Fix:** Return the record once in the ticket payload or cache it in run state.

### TOL-F3 · Warning · A not-found error gives the model nothing to act on
*Tool design and calling, check TOL-8 · owner: AI engineering*

**What:** get_customer returns a bare 404; one run repeated the same call 40 times.

**Impact:** Wasted runs when a customer id is wrong.

**Evidence:** tools/get_customer.py:52; run sess_0ad377, 40 identical calls

**Fix:** Return a message that says what to try instead, such as searching by email.

### HST-F1 · Warning · Agent identity has a broader role than it needs
*Hosted-agent fit, check HST-4 · owner: Platform team*

**What:** The agent identity is Contributor on the whole resource group; it only reads one storage container.

**Impact:** A compromised run could change other resources in the group.

**Evidence:** infra/roles.bicep:12 Contributor at resource group scope

**Fix:** Replace with Storage Blob Data Reader scoped to the container.

### REL-F2 · Warning · Retries have no backoff
*Reliability, check REL-2 · owner: Platform team*

**What:** Failed tool calls retry three times within a minute, then the run aborts.

**Impact:** Short outages become failed runs.

**Evidence:** orchestrator/retry.py:8 attempts=3, delay=0

**Fix:** Add exponential backoff and honour retry-after.

### REL-F3 · Warning · No pause or queue when a tool server is down
*Reliability, check REL-7 · owner: Platform team*

**What:** The run aborts instead of waiting for the dependency to return.

**Impact:** Work is lost rather than delayed.

**Evidence:** No pause state in orchestrator; 5 aborts during one outage

**Fix:** Add a pause-and-resume state for dependency outages.

### REL-F4 · Warning · Parallel sub-agents exceed the model rate limit
*Reliability, check REL-9 · owner: AI engineering*

**What:** A fan-out of 12 sub-agents tripped the requests-per-minute limit; most calls recovered on retry.

**Impact:** Two runs timed out.

**Evidence:** 38 rate-limit responses in one burst; 2 runs exceeded max wait

**Fix:** Cap fan-out at 6 or raise the limit.

### INS-F4 · Warning · The system prompt is longer than its job needs
*Instructions, check INS-3 · owner: AI engineering*

**What:** At 9,400 tokens it is about a fifth of an average run's context.

**Impact:** Higher cost and slower runs.

**Evidence:** 9,400 of 48,000 average context tokens

**Fix:** Shrinks once INS-F3 is done; then remove duplicated rules.

### CTX-F1 · Warning · Full ticket history is loaded at the start of every run
*Context and state, check CTX-2 · owner: AI engineering*

**What:** The whole history is fetched up front whether or not the ticket needs it.

**Impact:** Higher cost, slower runs, and long threads hit the context limit.

**In the wrong place:** Ticket history. Now: Loaded into context at the start. Belongs: Tool: fetched on demand.

**Evidence:** orchestrator.py:21 loads history; largest block 17,200 tokens on average

**Fix:** Load the latest messages; fetch older history on demand.

### CTX-F2 · Warning · About 41% of each run's context is never used
*Context and state, check CTX-3 · owner: AI engineering*

**What:** Of 48,000 tokens on average, about 19,700 are never referenced.

**Impact:** Paying for and waiting on text that does nothing.

**Evidence:** trace analysis over 212 runs: 19.7k of 48.0k tokens unreferenced

**Fix:** Follows from CTX-F1 and INS-F3.

### CTX-F3 · Warning · Compaction once dropped an attachment the answer needed
*Context and state, check CTX-5 · owner: AI engineering*

**What:** Automatic summarising removed a PDF's contents from one run.

**Impact:** One summary was incomplete. A sub-agent now reads large attachments, but compaction itself is still untested.

**Evidence:** run sess_20e6b4: compaction dropped file_3 (61k tokens)

**Fix:** Add a test that checks key content survives compaction.

### TST-F1 · Warning · Changes ship without running the test cases
*Tests and evaluations, check TST-3 · owner: AI engineering*

**What:** There are 48 saved test tickets but nothing runs them before a deploy.

**Impact:** Two of today's failures came from untested changes.

**Evidence:** pipeline.yml has no evaluation step; last full run 19 days ago, 7 deploys since

**Fix:** Run the set in the pipeline and block the release when the pass rate drops.

### TST-F2 · Warning · Nothing checks prompts against tool schemas
*Tests and evaluations, check TST-8 · owner: AI engineering*

**What:** A schema rename went out while the prompt still used the old name.

**Impact:** See TOL-F5.

**Evidence:** No contract test in tests/; TOL-F5

**Fix:** Add a test that parses tool calls in prompt examples and validates them against the schemas.

### TST-F3 · Warning · No adversarial or prompt-injection test cases
*Tests and evaluations, check TST-10 · owner: AI engineering*

**What:** The test set has only ordinary tickets.

**Impact:** Resistance to manipulated tickets is unknown.

**Evidence:** tests/eval: 48 cases, 0 tagged adversarial

**Fix:** Add injection cases, including a ticket that asks for a large refund.

### OVR-F1 · Warning · Approval requests that nobody answers stall the run until it expires
*Human oversight, check OVR-5 · owner: Support operations*

**What:** An overnight request to send an email waited 3 hours 5 minutes and the session expired.

**Impact:** One customer email was never sent.

**Evidence:** run sess_f41b68: permission request 01:12, expired 04:17

**Fix:** Route overnight requests to on-call, or save a draft and move on.

### LIF-F1 · Warning · Nobody is named to suspend the agent
*Lifecycle and governance, check LIF-4 · owner: Platform team*

**What:** Incidents are handled ad hoc; there is no written rule for who can switch the agent off or bring it back.

**Impact:** Slower response when something goes wrong.

**Evidence:** docs/runbook.md has no suspend or recovery section

**Fix:** Name an owner and write a suspend-and-recover procedure.

### SEC-F1 · Info · Permissions are wider than the job (see TOL-F1 and HST-F1)
*Security and guardrails, check SEC-3 · owner: Platform team*

**What:** Unused destructive tools and a broad resource role together give the agent more reach than triage needs.

**Impact:** Larger blast radius if a run goes wrong.

**Evidence:** agent.yaml tools list; infra/roles.bicep:12

**Fix:** Apply TOL-F1 and HST-F1.

### TOL-F4 · Info · Two search tools overlap
*Tool design and calling, check TOL-4 · owner: AI engineering*

**What:** search_tickets and find_tickets do nearly the same thing; the slower one was chosen in 38% of searches.

**Impact:** Slightly slower runs.

**Evidence:** 340 searches, 129 used find_tickets

**Fix:** Merge them or sharpen both descriptions.

### INS-F3 · Info · The prompt holds a procedure, a price table and calculation rules
*Instructions, check INS-4 · owner: AI engineering*

**What:** About 45% of the system prompt is content that belongs elsewhere: a refund procedure, the price list and deadline rules.

**Impact:** Every run pays for it and the model has more to misapply.

**Evidence:** prompts/system.md:140-212 price table (1,850 tokens); refund procedure (2,100 tokens); 9,400 tokens total

**Fix:** Move each part per the placement test: skill, knowledge source, code.

### SKL-F1 · Info · Refund procedure sits in the system prompt of every run
*Skills, check SKL-1 · owner: AI engineering*

**What:** A 62-line refund procedure is in the prompt but was needed in 15 of 212 runs (7.1%).

**Impact:** Cost and latency for every run; more text to misapply on unrelated tickets.

**In the wrong place:** Refund procedure. Now: System prompt, every run. Belongs: Skill: loaded only for refund tickets.

**Evidence:** refund procedure 2,100 tokens; refund tickets 15 of 212 runs

**Fix:** Move it to a refunds skill with a one-line description.

### OBS-F1 · Info · Cost is tracked per run but not per successful task
*Observability and cost, check OBS-6 · owner: AI engineering*

**What:** Spend is not related to outcomes.

**Impact:** Failed and wasted runs hide inside the average.

**Evidence:** cost dashboard shows per-run totals only

**Fix:** Add cost per successfully triaged ticket.

### MDL-F1 · Info · Language detection runs on the largest model
*Model choice, check MDL-2 · owner: AI engineering*

**What:** Each ticket's language is detected by a model call; a library agrees on 211 of 212 tickets.

**Impact:** Avoidable cost and about two seconds per ticket.

**In the wrong place:** Detecting ticket language. Now: A call to the largest model. Belongs: Code: a language-detection library.

**Evidence:** 212 detection calls on the largest model; library agreement 211 of 212

**Fix:** Written up in full as LOG-F3 under Logic in code.

### MDL-F2 · Info · No record of smaller models being tried
*Model choice, check MDL-3 · owner: AI engineering*

**What:** All three agents use the largest model with no comparison run.

**Impact:** Possible overspend.

**Evidence:** agent.yaml model settings; no comparison in evaluation history

**Fix:** Run the test set with a smaller model for reply formatting and record the result.

## What could not be assessed

- Skills: No skills exist yet, so skill quality checks do not apply.
- Hosted-agent fit: CPU and memory peaks were not available, so sizing was not assessed.
- Security and guardrails: Prompt-injection resistance has not been tested, so SEC-1 could not be judged either way.
- Tests and evaluations: No evaluation results were supplied, so measured quality could not be compared with its thresholds.

