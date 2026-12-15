# Sources

Microsoft has no single "hosted agent architectural principles" document. The criteria draw on the sources below, read in December 2026. Guidance changes; re-check the pages before relying on a specific number.

**Confirmation status** — *Read*: the page was read in full for this skill. *Partly read*: part came from a machine summary of the page. *Search summary*: taken from search-result summaries only; treat numbers as unverified.

| Key | Source | Used for | Status |
|---|---|---|---|
| AAC-patterns | [AI agent orchestration patterns, Azure Architecture Center](https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns) | Complexity levels, five patterns, group chat limit, implementation considerations, anti-patterns | Partly read (implementation section from summary) |
| CAF-ops | [Operational standards for AI agents, Cloud Adoption Framework](https://learn.microsoft.com/en-us/azure/cloud-adoption-framework/ai-agents/operational-standards) | Single vs multi-agent decision tree, action permissions, model governance, testing, lifecycle, incidents, cost | Read |
| CAF | Cloud Adoption Framework AI agents guidance (workflows for critical logic, knowledge segmented by role) | Logic in code, knowledge scoping | Search summary |
| WAF-AI | [Application design for AI workloads, Well-Architected Framework](https://learn.microsoft.com/en-us/azure/well-architected/ai/application-design) | Use agents only when needed, layer boundaries, oversight | Search summary |
| Foundry-hosted | [Hosted agents in Foundry Agent Service](https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/hosted-agents) | Protocols, sessions, state, identity, secrets, versions, sizing, timeouts | Read |
| Foundry-overview | [What is Microsoft Foundry Agent Service?](https://learn.microsoft.com/en-us/azure/foundry/agents/overview) | Agent types, toolbox, lifecycle | Read |
| Foundry-identity | [Agent identity concepts](https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/agent-identity) | Agent identity, least privilege, governance | Read |
| Foundry-runtime | [Runtime components in Foundry Agent Service](https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/runtime-components) | Conversations, memory, data handling | Partly read |
| Foundry-eval | [Agent evaluators, Microsoft Foundry](https://learn.microsoft.com/en-us/azure/foundry/concepts/evaluation-evaluators/agent-evaluators) | Evaluator names, scales, default thresholds, limitations | Read |
| AAC-agentic-RAG | [Develop an agentic RAG solution on Azure](https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/rag/rag-agentic) | Classic vs agentic RAG, under 20 tools, 5–10 iterations, 3–5 chunks, latency figures | Read |
| AAC-RAG | [Design and develop a RAG solution on Azure](https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/rag/rag-solution-design-and-evaluation-guide) | RAG phases and decisions | Read |
| AAC-RAG-eval | [RAG end-to-end evaluation phase](https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/rag/rag-llm-evaluation-phase) | Groundedness, completeness, utilisation, relevance, correctness and how to diagnose | Read |
| AF-skills | [Agent Skills, Microsoft Agent Framework](https://learn.microsoft.com/en-us/agent-framework/agents/skills) | Skill format, progressive disclosure, size guide | Search summary |
| Foundry-IQ | [Agentic retrieval overview](https://learn.microsoft.com/en-us/azure/search/agentic-retrieval-overview), [Connect agents to Foundry IQ knowledge bases](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/foundry-iq-connect) | Knowledge sources, grounding instructions, permissions | Search summary |
| Foundry-limits | [Quotas and limits for Foundry Agent Service](https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/limits-quotas-regions), [Tool search in a toolbox](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/tool-search) | Tool limits, tool search | Search summary |
| Foundry-network | [Foundry Agent Service networking deep dive](https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/agents-networking-deep-dive) | Virtual network and subnet sizing for hosted agents | Search summary |
| MS-instructions | [Declarative agent instructions](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/declarative-agent-instructions), [Copilot Studio instruction guidance](https://learn.microsoft.com/en-us/microsoft-copilot-studio/guidance/generative-mode-guidance), [Copilot Studio multi-agent patterns](https://learn.microsoft.com/en-us/microsoft-copilot-studio/guidance/multi-agent-patterns) | Instruction structure, brevity, explicit tool use, failure handling, sub-agent roles | Search summary; written for other Microsoft agent products, applied here by analogy |
| OWASP-ASI | [OWASP Top 10 for Agentic Applications 2026](https://genai.owasp.org/wp-content/uploads/2026/11/OWASP-Top-10-for-Agentic-Applications-2026-12.6-1-1.pdf) | Security check structure (ASI01–ASI10) | Search summary; entry titles vary between secondary sources |

## Known gaps and disagreements

- **Skills vs tools vs instructions:** no Microsoft decision rule was found. The [placement test](placement-test.md) is this skill's inference.
- **Skills format:** marked experimental in the Agent Framework documentation.
- **A2A versions:** the hosted-agents page and the service overview disagree on which versions are supported.
- **Thresholds:** Microsoft gives few hard numbers. "Under 20 tools", "three or fewer agents in a group chat", "5–10 iterations" and "3–5 chunks" are recommendations. Retrieval metrics have no published pass thresholds.
- **Preview features:** many Foundry evaluators and some hosted-agent features are in preview.
- **Not consulted:** Anthropic's and OpenAI's agent-design guidance, NIST AI RMF, ISO/IEC 42001. They could add criteria but were not used here.
