# Design brief — "Half-year freight costs"

The one-screen plan written before [sample-report.html](sample-report.html). A brief this short is the target: decide, then write.

## 1. Classify

- **Request:** a quarterly cost report for a logistics manager to forward to finance.
- **Type:** data + document → finding as headline, key figures, the chart that tells the story, then actions.
- **Subject has its own look?** No (business/data) → use fallback card 1, *Planning office*.

## 2. The picture

The ruled route table *is* the picture (card 1 is table-led). Each row carries an inline change bar, so the comparison is drawn rather than restated. The verdict sits in the right margin.

## 3. Tokens

| Token | Light | Dark | Role |
|---|---|---|---|
| `--bg` | `#e7e4df` stone | `#171513` | dominant field, full-bleed |
| `--panel` | `#ffffff` | `#211e1b` | support: table panel, trend band |
| `--ink` | `#141210` | `#ece8e2` | text, rules, falling bars |
| `--mute` | `#5e5952` | `#a39d94` | labels, notes (≥ 4.5:1 on both grounds) |
| `--line` | `#cfcac2` | `#38332e` | hairline rules |
| `--accent` | `#c8371e` brick | `#e2553a` | the one sharp colour: rises, post-switch line, verdict rule |

The accent means only "look here": the one route that rose, the period after the change, and the decision.

## 4. Type scale

| Use | Face | Size | Weight |
|---|---|---|---|
| Headline | Schibsted Grotesk | `clamp(32px, 5.2vw, 52px)`, lh 1.05 | 700 |
| Key figures | Schibsted Grotesk | `clamp(30px, 4vw, 44px)` | 700 |
| Section heads | Schibsted Grotesk | `clamp(22px, 2.6vw, 30px)` | 700 |
| Body | Schibsted Grotesk | 16px, lh 1.55, ≤ 66ch | 400 |
| Labels/notes | Schibsted Grotesk | 13–14px | 400–500 |

Fallback stack `system-ui, sans-serif`. Tabular numerals in the table.

## 5. Layout

- Bands full width, content max 1240px, gutters `max(5vw,16px)`.
- First screen: headline → lede → figure strip (ruled top and bottom) → table + verdict grid `minmax(0,1fr) minmax(0,280px)`, collapsing to one column under 860px.
- Below: trend band on `--panel` (contrast change instead of cards) → three next steps with owner and date → footnote.
- Under 600px the table switches to `.stack`: each route becomes a labelled card.

## 6. Data checks

- Q3 total 412 + 298 + 96 + 187 + 264 = **1,257**; Q4 351 + 276 + 88 + 179 + 271 = **1,165**; change −92 = **−7.3%**.
- Monthly sums: Jul–Sep 428 + 419 + 410 = 1,257 ✓; Oct–Dec 398 + 385 + 382 = 1,165 ✓.
- Cost per pallet: 1,257,000 / 9,105 = $138.06; 1,165,000 / 9,320 = $125.00; −9.5% ✓.
- Verdict estimate: 14.8% × $271k ≈ $40k ✓.
- Change bars are computed from the table cells at runtime, so text and bars can't drift apart.

## 7. Anti-pattern check

No eyebrow labels, no 01/02/03, no coloured headline word, no card accent bars, no theme toggle, no emoji, no gradient. Sample data marked once, beside the verdict.
