# 05 · Skills

**Question:** Are procedures that are needed only sometimes packaged as skills that load on demand?
**Key:** `skills` · **Weight:** 5 · **Applies:** always. When the runtime has no skill mechanism, assess only SKL-1 (as Info, with the fix "load the procedure on demand through retrieval or a tool") and mark the rest `na`.

A skill is a folder with a `SKILL.md` (name, description, instructions) plus optional scripts and reference files. Only the name and description sit in context all the time; the body loads when the task matches. Microsoft Agent Framework and Foundry support the format, which the Agent Framework docs mark as experimental.

## Evidence to collect
- Skill folders: name, description, body length, bundled scripts and resources
- Multi-step procedures found inside system prompts, with size and how often each is used (from traces)
- Which skills were loaded in recent runs, and whether the right one loaded
- Who can add or change skills, and whether scripts are reviewed

## Checks
| ID | Check | Pass when | Fails as |
|---|---|---|---|
| SKL-1 | Occasional procedures are skills | A multi-step procedure used in a minority of runs is a skill, not prompt text every run pays for | Warning |
| SKL-2 | Always-needed rules are not skills | Rules every run needs stay in instructions; a skill is not used to hide core behaviour | Warning |
| SKL-3 | Skills hold procedure, not facts | Reference data (prices, policies, product specs) is in a knowledge source, not a skill body | Info here: pasted facts are written up under KNO-1, so refer them |
| SKL-4 | Descriptions trigger correctly | Each description says what the skill does and when to use it, specifically enough to tell it from its neighbours | Warning |
| SKL-5 | Body size is within guide | `SKILL.md` is under about 500 lines or 5,000 tokens, whichever comes first (guide); longer material is in linked reference files | Info |
| SKL-6 | Deterministic steps are scripts | Inside a skill, steps with one right answer are bundled scripts the skill runs, not prose | Warning |
| SKL-7 | No overlap | No two skills cover the same task; no skill duplicates a tool | Info |
| SKL-8 | Skill sources are trusted | Skills come from reviewed sources; script execution is gated until the source is trusted | Critical if unreviewed third-party skills can run scripts; else Warning |
| SKL-9 | Skills are versioned and tested | Skills are in source control and have at least one test case each | Info |

## Measures to report
- Tokens of procedure text in system prompts, and percentage of runs that use each procedure
- Skill-loading accuracy from traces, if available

## Typical findings and fixes
- *62-line refund procedure in the system prompt, used in 7% of runs* → `refunds` skill with a one-line description.
- *A "pricing" skill containing the price list* → move the list to the knowledge base; keep only the quoting procedure in the skill.

## Sources
AF-skills (progressive disclosure, size guide, approval gates). The skill / instruction / knowledge / tool decision rule is this skill's inference; see placement test.
