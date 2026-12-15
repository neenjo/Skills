# 09 · Hosted-agent fit

**Question:** Is the agent built the way Microsoft Foundry Agent Service expects a hosted agent to be built?
**Key:** `hosted` · **Weight:** 7 · **Applies:** always. On a host other than Foundry, assess only the checks marked [any host], reading Foundry terms as that host's equivalent (its durable store, its trace backend, its background mode), and mark the others `na`.

A hosted agent is your own code in a container on Microsoft-managed infrastructure. Each session runs in its own isolated sandbox, the platform scales per session, and each agent gets its own Entra agent identity. Microsoft's advice: treat it like production application code.

## Evidence to collect
- Agent version definition / `azure.yaml`: kind, protocols, CPU and memory, idle timeout, environment variables
- Dockerfile or source package; what is baked into the image
- Where state is written (process memory, `$HOME`, `/files`, conversations, state store)
- Role assignments on the agent identity; how tools authenticate (toolbox, MCP, function calls)
- Application Insights data: CPU / memory peaks, cold starts, session counts

## Checks
| ID | Check | Pass when | Fails as |
|---|---|---|---|
| HST-1 | Hosted is the right agent type | Custom orchestration, custom protocol, stateful file work or long-running work justifies hosted; otherwise a prompt agent would be simpler | Warning |
| HST-2 | Protocol matches the caller | The declared protocol matches the caller, by this mapping: Responses for chat and tool Q&A (platform keeps history); Invocations for webhooks, batch or custom payloads (you keep state); WebSocket for real-time voice; Activity for Microsoft 365 channels | Warning |
| HST-3 | No secrets in image or environment [any host] | Secrets come from managed identity, connections or a Key Vault connection, never from the image, repository or environment variables (secrets in prompts, logs or history are SEC-13) | Critical if a secret is present in those places; Warning if none is present but the design relies on environment variables for them |
| HST-4 | Role scope is narrow [any host] | The agent identity's roles are scoped to a resource or resource group, not the subscription (what those roles allow is SEC-3) | Warning |
| HST-5 | User-scoped calls are handled correctly | Calls on behalf of a user go through a toolbox or on-behalf-of flow; the code does not assume the caller's token is forwarded | Warning |
| HST-6 | Durable state is in durable places [any host] | Anything that must survive idle or restart is in `$HOME`, `/files`, conversations or the state store, not process memory (whether state is kept at all is CTX-6) | Warning |
| HST-7 | Uploads are separated from code [any host] | Code, config and instructions are never loaded from paths that callers can upload to | Critical when callers are untrusted; else Warning |
| HST-8 | Tools come through governed paths | Foundry tools are reached through the project toolbox / MCP endpoint with consolidated auth; function tools run in code | Info |
| HST-9 | Idle timeout is deliberate | The idle timeout is set explicitly (2–240 min, default 15; platform limits) with a recorded reason, and sessions are stopped when work is done | Info |
| HST-10 | Compute is right-sized | CPU / memory set from measured peaks: raise if sustained above about 70% of allocation (guide), lower if well below | Info |
| HST-11 | Versions are immutable and tested [any host] | Every change ships as a new version (image, resources, env vars, protocols); the version is re-tested, since traffic cannot be split between versions | Warning |
| HST-12 | Long work is resilient [any host] | Long-running tasks use background mode and, where work must survive a process stop, resilient execution (whether progress is stored at all is CTX-6) | Warning |
| HST-13 | Tracing is on [any host] | The agent emits OpenTelemetry traces to the linked Application Insights resource (what each trace must contain is OBS-1) | Warning |
| HST-14 | Network isolation matches data sensitivity | Sensitive workloads use a customer virtual network with a subnet sized for concurrent sessions (/24 or larger for production; guide) | Warning at High tier; else Info |
| HST-15 | Non-Microsoft tools are reviewed | Data-sharing, retention and location terms of third-party tools are checked | Info |

## Notes for the reviewer
- Hosted agents support Python and C# only; an agent in another language fails HST-1.
- Some features (A2A passthrough, memory, agent optimizer, session-compute APIs) are preview; production dependence on a preview feature belongs to criterion 16 (LIF-8), so refer it rather than writing it up here.
- The docs disagree on A2A version support; do not fail a design on that point.

## Sources
Foundry-hosted, Foundry-overview, Foundry-identity, Foundry-runtime (partly from summary), Foundry-network (subnet sizing; search summary, unverified in full).
