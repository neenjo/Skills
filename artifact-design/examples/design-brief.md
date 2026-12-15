# Design brief — "Half-year freight costs"

An optional one-screen plan for [sample-report.html](sample-report.html). The skill does not require a written brief; when someone asks for one, this is the size to aim for.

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
| `--accent` | `#c8371e` brick | `#e2553a` | the one sharp colour, for marks only: the bar of the route that rose and the post-switch line |

The accent means only "look here": the one route that rose and the period after the change. It is never used for text (it is below 4.5:1 on the stone ground), and the verdict is separated by an ink rule, not an accent bar.

## 4. Type scale

| Use | Face | Size | Weight |
|---|---|---|---|
| Headline | Schibsted Grotesk | `clamp(32px, 5.2vw, 52px)`, lh 1.05 | 700 |
| Key figures | Schibsted Grotesk | `clamp(30px, 4vw, 44px)` | 700 |
| Section heads | Schibsted Grotesk | `clamp(22px, 2.6vw, 30px)` | 700 |
| Body | Schibsted Grotesk | 16px, lh 1.55, ≤ 66ch | 400 |
| Lede | Schibsted Grotesk | 18px | 400 |
| Verdict heading, step titles | Schibsted Grotesk | 22px, 20px | 700 |
| Labels/notes | Schibsted Grotesk | 13–14px | 400–500 |
| Chart value labels | Schibsted Grotesk | 13px | 700 |

Fallback stack `system-ui, sans-serif`. Tabular numerals in the table.

## 5. Layout

- Bands full width, content max 1240px, gutters `max(5vw,16px)`.
- First screen: headline → lede → figure strip (ruled top and bottom; three columns, stacking under 700px) → table + verdict grid `minmax(0,1fr) minmax(0,280px)`, collapsing to one column under 860px.
- Below: trend band on `--panel` (contrast change instead of cards) → three next steps with owner and date → footnote.
- Under 600px the table switches to `.stack`: each route becomes a labelled card. Cell labels are written in the HTML, so this works without script.
- With script off the page still reads: the change column shows plain percentages and the monthly figures are in the paragraph above the chart.

## 6. Data checks

- Q3 total 412 + 298 + 96 + 187 + 264 = **1,257**; Q4 351 + 276 + 88 + 179 + 271 = **1,165**; change −92 = **−7.3%**.
- Monthly sums: Jul–Sep 421 + 419 + 417 = 1,257 ✓; Oct–Dec 398 + 387 + 380 = 1,165 ✓.
- "Spend fell faster once the switch took effect": −2 a month before; −19, −11 and −7 after ✓.
- Cost per pallet: 1,257,000 / 9,105 = $138.06; 1,165,000 / 9,320 = $125.00; −9.5% ✓.
- Verdict estimate: 14.8% × $271k ≈ $40k ✓.
- Change bars are computed from the table cells at runtime, so text and bars can't drift apart.

## 7. Anti-pattern check

No eyebrow labels, no 01/02/03, no coloured headline word, no card accent bars, no theme toggle, no emoji, no gradient. The large ruled table with bars is the picture, so this is not the "tiles and a small chart" layout. Headline figures repeat only in their source row, and the chart's six monthly values are given once as text so the page reads with script off. Sample data marked once, beside the verdict.
