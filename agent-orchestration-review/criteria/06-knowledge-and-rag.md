# 06 · Knowledge and RAG

**Question:** Do facts live in one governed source the agent looks up, with retrieval designed and measured?
**Key:** `knowledge` · **Weight:** 8 · **Applies:** when the agent states organisational facts, wherever they are stored; if it states none, the criterion does not apply. When it does but there is no knowledge source at all, assess only KNO-1 and mark the rest `na`.

## Evidence to collect
- Where each kind of fact lives: prompt, skill, knowledge base, database, API
- Knowledge sources: owner, update path, last updated, access controls
- Retrieval design: classic (one search) or agentic (model-driven loop); chunking, enrichment, embedding model, search type (vector / full-text / hybrid), top-k
- Guardrails: iteration cap, token budget, timeout, fallback
- Evaluation results: retrieval metrics and response metrics

## Checks
| ID | Check | Pass when | Fails as |
|---|---|---|---|
| KNO-1 | Single source of truth | No reference facts are pasted into prompts or skills; each fact has one owned source (a routing or mapping table is LOG-2). To judge staleness, compare a sample of pasted figures with the owning source; if that source was not supplied, treat the copy as a Warning and list the gap under `unknowns` | Critical if a pasted copy is stale and can reach users, else Warning |
| KNO-2 | Freshness path exists | Each source has an owner and an update mechanism; index refresh is automatic | Warning |
| KNO-3 | Right retrieval style | Classic RAG where one search on one index answers the query; agentic retrieval only for multi-step, multi-source or decomposed queries | Warning |
| KNO-4 | Agentic retrieval is bounded | The retrieval loop has its own iteration cap (5–10 is typical; guide), a token budget, a timeout and a fallback | Warning (if the agent has no turn limit either, that is REL-3; refer it) |
| KNO-5 | Sources are lean and described | Each knowledge source has a description that tells it apart from the others, and no two sources hold the same content | Warning |
| KNO-6 | Chunking is deliberate | Chunking approach chosen for the document structure; chunks carry stable IDs, title, date and source metadata | Warning |
| KNO-7 | Results are sized | Retrieval returns a small top-k (start at 3–5 chunks per call; guide) with relevance scores, tuned from evaluation | Info |
| KNO-8 | Access is trimmed | Document-level permissions are enforced in the index or query on every source (carrying the user's identity through the whole chain is SEC-4) | Critical at High tier or when sources hold restricted data; else Warning |
| KNO-9 | Retrieved text is untrusted | A named control exists for retrieved text: delimiting, content filtering or a passed injection test | Info here: injection risk is written up once, under SEC-1, so refer it |
| KNO-10 | Answers are grounded and cited | The agent cites sources and says it doesn't know when retrieval is empty | Warning |
| KNO-11 | Retrieval is evaluated | A test query set (including questions the content does not answer) is scored for retrieval and response quality | Warning |
| KNO-12 | Measured retrieval quality meets the bar | Groundedness and Relevance, where measured, score 3 or more out of 5; `unknown` if neither was measured | Warning |

## Measures to report
| Metric | Scale | Reading |
|---|---|---|
| Groundedness | 1–5, pass at 3 | Low: model not using the chunks; fix data, chunking or prompt |
| Completeness × utilisation | ratio | Read as completeness/utilisation. High/low: too many irrelevant chunks, reduce top-k. Low/high: chunks don't fully answer, widen context. Low/low: review chunking |
| Relevance, correctness | 1–5 / judged | Low correctness with high groundedness: the source itself is wrong |
| Tool calls per retrieval request | count | Many calls on simple questions: weak descriptions or too few results per call |
| Latency | seconds | Classic about 2–3 s; agentic with 3–5 calls about 8–15 s (guide) |

## Typical findings and fixes
- *Price table in the system prompt, three weeks older than the real list* → lookup tool over the live source.
- *Agentic retrieval for a single-index FAQ* → classic RAG; compare quality, latency and cost.

## Sources
AAC-agentic-RAG, AAC-RAG, AAC-RAG-eval, Foundry-IQ (search summary, unverified in full), Foundry-eval.
