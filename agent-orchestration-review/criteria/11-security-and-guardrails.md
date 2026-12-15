# 11 · Security and guardrails

**Question:** Can the agent be tricked, over-reach or leak, and what stops it?
**Key:** `security` · **Weight:** 9 · **Applies:** always

Organised around the OWASP Top 10 for Agentic Applications (2026) and Microsoft's security guidance for agents.

## Evidence to collect
- Permissions of each agent and tool; which tools have side effects
- Every source of untrusted text that reaches the model: user input, retrieved documents, tool results, web pages, emails, files, other agents
- Content-safety and prompt-injection controls and where they sit
- How agents authenticate to each other and to tools; audit logging
- Supply chain: third-party tools, MCP servers, skills, packages, base images

## Checks
| ID | OWASP | Check | Pass when | Fails as |
|---|---|---|---|---|
| SEC-1 | ASI01 Goal hijack | Untrusted text cannot redirect the agent | Retrieved content, tool results and files are treated as data, with a named control: delimiting, filtering, or separating the step that reads from the step that acts (injection test cases are TST-10; limits that exist only in the prompt are LOG-6) | Critical at Medium or High tier; else Warning |
| SEC-2 | ASI02 Tool misuse | Tool calls are constrained | Tool arguments are validated in code against type, range and allow-list before the call runs (business thresholds such as approval limits are LOG-6) | Critical for side-effect tools; else Warning |
| SEC-3 | ASI03 Identity and privilege abuse | Least privilege | Each agent and the orchestrator hold only the permissions their job needs; no shared broad identity; a worker never holds more than the agent that delegates to it (unused tools are TOL-10) | Critical if over-broad on sensitive data; else Warning |
| SEC-4 | ASI03 | User identity is carried through | The end user's identity is passed through every agent and tool call, so each acts with that user's rights (document-level trimming in the index or query is KNO-8; refer it) | Critical when data is user-restricted; else Warning |
| SEC-5 | ASI04 Supply chain | Third-party components are vetted | Tools, MCP servers and packages come from reviewed sources and are pinned (skill sources are SKL-8) | Warning; Critical if unreviewed code can run |
| SEC-6 | ASI05 Unexpected code execution | Code execution is sandboxed | Generated or uploaded code runs only in an isolated sandbox with no credentials and limited network | Critical |
| SEC-7 | ASI06 Memory and context poisoning | Memory is protected | What is written to memory or state is validated, attributable and can be removed; one user cannot poison another's | Warning |
| SEC-8 | ASI07 Insecure inter-agent communication | Agents authenticate to each other (multi-agent only) | Inter-agent calls are authenticated, on secure networking, with minimal data in messages | Warning |
| SEC-9 | ASI08 Cascading failures | Bad output does not spread (multi-agent only) | One agent's failure or bad output cannot trigger side-effect actions by another without a check in between | Info here: missing checks between steps are written up under REL-4, so refer them |
| SEC-10 | ASI09 Human-agent trust | The agent does not overclaim | The agent states uncertainty and does not present guesses as facts (citations are KNO-10; approval wording is OVR-4) | Warning |
| SEC-11 | ASI10 Rogue agents | Agents can be stopped | There is a switch that disables the whole agent, and someone authorised to use it (halting one run is OVR-9; the audit trail is SEC-14) | Warning; Critical at High tier |
| SEC-12 | — | Content safety at every boundary | Guardrails run on tool calls and tool responses as well as on user input and final output | Warning |
| SEC-13 | — | No secrets or excess personal data | None in prompts, skills, conversation history, state, logs or tool outputs (deployment artefacts are HST-3). This criterion owns such exposure wherever another reviewer refers it | Critical for secrets or restricted personal data; else Warning |
| SEC-14 | — | Audit trail | It is recorded who asked, and what the agent did for them with which tool and data (step-level tracing is OBS-1) | Warning |

## Typical findings and fixes
- *All three agents run under one identity with write access to the whole ticket system* → give each agent its own identity scoped to what it needs.
- *Web page content is appended to the prompt and the agent can send email* → separate reading from acting; gate the send.

## Sources
OWASP-ASI (list from search summary; confirm exact titles against the original document), AAC-patterns (security section), WAF-AI, Foundry-hosted, Foundry-identity.
