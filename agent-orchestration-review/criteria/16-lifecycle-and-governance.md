# 16 · Lifecycle and governance

**Question:** Is the agent versioned, owned, and stoppable, from release to retirement?
**Key:** `lifecycle` · **Weight:** 2 · **Applies:** always

## Evidence to collect
- Source control for code, prompts, skills, tool definitions and knowledge configuration
- Release process, environments, rollback method
- Named owner, sponsor and on-call; incident process
- Memory and data retention settings
- Inventory entry for the agent and its identity; retirement plan

## Checks
| ID | Check | Pass when | Fails as |
|---|---|---|---|
| LIF-1 | Everything is versioned | Code, prompts, skills, tool schemas and retrieval config are in source control with history | Warning |
| LIF-2 | Releases are controlled | Changes go through review and a staged release; there is a tested way to return to the previous version | Warning |
| LIF-3 | There is a named owner | A team owns the agent; its identity has an owner or sponsor recorded | Warning |
| LIF-4 | Incidents have a process | Incidents are classified; it is defined who can suspend the agent and who approves bringing it back (the switch itself is SEC-11) | Warning; Critical at High tier |
| LIF-5 | Retention is set | Memory, conversations and state are kept only as long as the business need and retention rules allow | Warning |
| LIF-6 | The agent is registered | It appears in the organisation's inventory of agents with purpose, data used and risk tier | Info |
| LIF-7 | Retirement is defined | Retiring the agent disables execution and revokes its permissions | Info |
| LIF-8 | Preview dependencies are known | Production reliance on preview platform features is recorded with a plan | Info |
| LIF-9 | Frameworks and protocols are standard | The agent uses the organisation's preferred framework, and MCP or agent-to-agent protocols only where needed; `unknown` if no preferred framework was stated | Info |

## Typical findings and fixes
- *Prompts edited in the portal with no history* → move prompts to source control and deploy them as versions.
- *Nobody is named to switch the agent off* → record an owner and a suspend procedure.

## Sources
CAF-ops (deployment and lifecycle, incident response, memory, frameworks), Foundry-hosted (immutable versions), Foundry-identity (owners, sponsors, expiration).
