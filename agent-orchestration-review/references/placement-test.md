# Placement test

Every piece of an agent's behaviour is enforced in exactly one place (other places may mention it, but only one decides). Ask the questions in order and stop at the first "yes".

| # | Question | If yes, it belongs in | Reviewed under |
|---|---|---|---|
| 1 | Given the same inputs, is there exactly one correct output a programmer could unit-test, without depending on data someone else maintains? | **Code**: a function, validator or schema | 03 Logic in code |
| 2 | Is it a fixed order of steps that never varies? | **Workflow**: orchestration in code, with model calls inside the steps that need them | 03 Logic in code |
| 3 | Is it a fact that can change, or that someone else owns (prices, policies, product details, people, records)? | **Knowledge**: one governed source the agent looks up | 06 Knowledge and RAG |
| 4 | Is it an action on, or a query against, another system? | **Tool**: with a specific description and typed parameters | 07 Tool design and calling |
| 5 | Is it a multi-step way of doing something that only some requests need? | **Skill**: loaded on demand from its description | 05 Skills |
| 6 | Is it who the agent is, its goal, its boundaries, or a rule every request needs? | **Instruction**: in the system prompt, stated once | 04 Instructions |

If nothing fits, question whether the behaviour is needed.

Progress and intermediate results are not behaviour but **state**; they belong in a durable store and are reviewed under 08 Context and state.

## Signs something is in the wrong place

| Symptom | Likely misplacement | Move it to |
|---|---|---|
| The model gets a calculation or date wrong some of the time | Rule in a prompt | Code |
| The prompt has a long if/then list or table | Mapping in a prompt | Code, reading the mapping from a data file |
| Answers quote old figures | Facts pasted in a prompt or skill | Knowledge |
| Every run pays for text most runs never use | Procedure in the system prompt | Skill |
| A skill is loaded on every run | Core rule in a skill | Instruction |
| The model "remembers" progress across steps | State in the conversation | A durable state store (see 08) |
| The agent calls the same lookup repeatedly | Missing state or coarse tool | Run state (see 08), or return it in the tool's result |
| A tool returns a page of prose telling the model how to behave | Procedure in a tool result | Skill or instruction |
| A prompt says "always do A, then B, then C" | Sequence in a prompt | Workflow |
| A policy limit is stated only in the prompt | Guardrail in a prompt | Code at the tool boundary (the prompt may still mention it) |

## Status of this test

Microsoft publishes guidance on each of these places separately but no single decision rule for choosing between them. The ordering above is this skill's working rule, inferred from how each mechanism behaves: code is exact and free per run; knowledge has one owner and stays current; skills cost context only when used; instructions cost context on every run.
