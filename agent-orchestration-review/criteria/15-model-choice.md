# 15 · Model choice

**Question:** Is each step on the smallest model that does it well?
**Key:** `model` · **Weight:** 2 · **Applies:** always

## Evidence to collect
- Model used at each step and by each agent; reasoning or effort settings
- What each step does (classify, extract, format, plan, draft, judge)
- Quality results per step with the current model, and with a smaller one if tried
- Latency and cost per step
- Organisational list of approved models

## Checks
| ID | Check | Pass when | Fails as |
|---|---|---|---|
| MDL-1 | Model matches task difficulty | Simple steps (classification, extraction, formatting, routing) use a model from the provider's smaller, cheaper tier; the largest models are kept for planning and hard reasoning | Warning |
| MDL-2 | No model where code would do | Steps a library or function can do (language detection, date parsing, deduplication) are not model calls | Info here: a model doing code's job is written up under criterion 03 (LOG-1 or LOG-5), so refer it |
| MDL-3 | Choice is evidence-based | A smaller model was tried on the test set for each step, and the decision is recorded | Info |
| MDL-4 | Models are approved | Models in use are on the organisation's approved list; `unknown` if that list was not supplied | Warning; Critical if a prohibited model is used |
| MDL-5 | Model is configurable | The model name is configuration, not hard-coded, so it can change without a code rewrite | Info |
| MDL-6 | Fallback and retirement are planned | A fallback model is defined and model retirement dates are tracked | Info |
| MDL-7 | Reasoning effort is set deliberately | Effort or thinking settings are chosen per step, not left at the maximum everywhere | Info |
| MDL-8 | Judge differs from generator | Where a model checks another model's factual output, a different model or trusted source is used | Info |

## Measures to report
- Share of model calls and of spend by model size
- Steps where a smaller model matched quality on the test set

## Typical findings and fixes
- *Language detection on the largest model, agreeing with a library on 211 of 212 tickets* → use the library.
- *All five sub-agents on the largest model* → move extraction and formatting agents to a small model and re-run the test set.

## Sources
AAC-patterns (match model to task), CAF-ops (model selection governance), AAC-RAG-eval (different model for correctness checks).
