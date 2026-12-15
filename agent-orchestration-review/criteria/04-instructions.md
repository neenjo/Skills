# 04 · Instructions

**Question:** Are the system prompts short, clear, consistent and limited to what belongs in a prompt?
**Key:** `instructions` · **Weight:** 6 · **Applies:** always

## Evidence to collect
- Every system prompt / agent instruction, with its size in tokens and share of a typical run's context
- Sections by purpose: role, objective, rules, procedures, reference facts, examples, tool guidance, output format
- Contradicting or duplicated statements (quote line numbers)
- Change history of the prompt, if available

## Checks
| ID | Check | Pass when | Fails as |
|---|---|---|---|
| INS-1 | One clear objective | The prompt states the agent's primary job, its responsibilities and what is out of scope | Warning |
| INS-2 | No contradictions | No two instructions conflict; priorities are explicit where rules could collide | Critical when the conflict affects an action with business consequences, else Warning |
| INS-3 | As short as it can be | No duplicated rules and no dead sections (text about tools, agents or features that no longer exist) | Warning |
| INS-4 | Prompt is not inflated by misplaced content | Occasional procedures, reference facts and fixed rules together make up under about a quarter of the prompt (guide). Judge only the size effect here; the misplacement itself belongs to criteria 05, 06 or 03, so refer it | Info here: the misplaced content is written up under criteria 05, 06 or 03, so refer it |
| INS-5 | Tool use is explicit | The prompt says when to use each tool or tool family, and when not to (name or parameter mismatches are TOL-11; refer them) | Warning |
| INS-6 | Failure behaviour is defined | The prompt says what to do when a tool fails or information is missing, including never claiming success that did not happen (instruction only; whether failures actually surface is REL-5) | Warning |
| INS-7 | Grounding is instructed | Where a knowledge source exists, the prompt tells the agent to use it, cite it and say "I don't know" when nothing is found (instruction only; whether answers are actually cited is KNO-10) | Warning |
| INS-8 | Roles are clear in multi-agent set-ups (multi-agent only) | Sub-agents are told they are sub-agents and what to return; the parent knows who answers the user | Warning |
| INS-9 | Direct wording | Rules about actions, limits and refusals are plain imperatives, with no "try to", "where possible" or "ideally" attached | Info |
| INS-10 | No secrets or personal data | Prompts hold no keys, passwords or real customer data | Info here: the exposure is written up once, under SEC-13, so refer it |

## Measures to report
- Prompt size in tokens and as a percentage of average run context
- Share of the prompt that is rules / procedures / reference facts / examples

## Typical findings and fixes
- *"Never escalate billing" and "escalate refunds over $500"* → decide one rule, state it once, add two test cases.
- *Prompt examples use `date_from`; the tool schema says `from_date`* → generate prompt examples from the schema, add a contract test.

## Sources
MS-instructions (structure, brevity, explicit tool use, failure handling, sub-agent roles), Foundry-IQ (grounding template). Both from search summaries; see the sources file.
