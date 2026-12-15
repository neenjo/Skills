---
name: claude-design
description: Design and build distinctive, production-quality single-file web pages (dashboards, reports, documents, explainers, tools, landing pages, games, mock-ups, diagrams) in the style Claude uses for its own artifacts, on any agent harness or IDE. Use whenever asked to make a page, artifact, report, dashboard, one-pager, explainer, prototype, visual design or HTML deliverable, or to restyle one so it stops looking generic or AI-made.
---

# Claude design

A portable version of the design method Claude applies when it publishes artifacts. It works in any harness that can write a file: Claude Code, Codex, Cursor, Copilot, Aider, a bare API loop. The output is one self-contained HTML file that opens straight from disk.

Core rule: the page is judged in its first second, as if it came from a good studio. A designed page is not longer than a plain one. Its character comes from **colour, type and one picture**, not from extra components.

## Workflow

1. **Classify the request** (see table below). That decides what the "picture" is.
2. **Pick the look in one pass.** Priority: the person's own words on style or brand → their project's design system → the subject's own world → a fallback card from [references/style-cards.md](references/style-cards.md). Don't deliberate over fonts or hex values; commit to the first good idea.
3. **Write the file once**, starting from the base CSS in [references/technical.md](references/technical.md).
4. **Look at most once** if the harness can render (Playwright, a browser pane, a screenshot tool). Fix what is wrong, once. No polish loops.
5. **Deliver.** Say at most one plain sentence about the design choice.

| Request | The picture (35–55% of first screen) |
|---|---|
| Tool / app (board, form, timer, tracker) | The working thing itself, open mid-use with realistic data, under a modest title |
| Data / dashboard | Finding as headline → key figures with latest change → the one chart that tells the story |
| Document / report / memo | Conclusion and required action first, one summarising graphic, then tight sections whose headings state their point |
| Explainer | The mechanism working, beside its controls |
| Website / landing / personal page | An illustrated poster: atmosphere, light, detail; complete from nav to footer |
| Game | Characterful sprites inside a designed housing |
| App mock-up | Looks like a shipped product, not a wireframe |
| Invitation / card | One lovely object on one screen |
| "Plain" or "formal" | A well-set memo, black on white |
| Architecture / process | A hand-drawn inline SVG diagram — see [references/diagrams.md](references/diagrams.md) |

## Visual principles

**Colour.** Let the subject's own colours lead, as flat fields that run to the screen edges and carry through to the last section. One dominant, one support, one sharp accent. Commit to white, a deep tone or a real colour — not pale blue-grey; green only for things that grow. Text is clearly dark-on-light or light-on-dark. Dark mode is the same idea at night, not an inversion. A named mood ("retro", "pastel", "dark") fixes one palette in both themes.

**Type.** Take it from the subject's lettering; any Google Font, always with a fallback stack. Titles 32–52px, line-height ~1.05, one colour. Body 16–17px, under ~70 characters a line. Nothing smaller than 13px. Labels in sentence case.

**Layout.** One balanced first screen with no holes. Full-width bands, content capped near 1240px, side gutters ≥16px, columns that end together. Lower sections are as finished as the hero: use the full width, set key numbers large, mark what matters in the accent. Assume most people see it at ~720px wide or on a phone.

**Drawing** (illustration, hero art). Few confident shapes, big enough to crop. One light direction: each form gets a base, a clipped shadow plane and a light edge; objects cast a flat shadow. 3–5 depth layers, distant ones paler. Two-stop gradients between neighbouring hues for sky, water, glass, metal. Use curves, not just rectangles. Manufactured objects get true proportions. Label things in place rather than with a legend.

## Content rules

- Cover everything asked at an expert's depth, each fact once, all visible at load (no scroll-triggered reveals).
- Tools get the controls a regular user expects: edit, undo, search, presets, remembered inputs.
- Show a comparison or sequence as bars or steps *instead of* prose or a table — never both.
- Long documents get one row of section links; code blocks get a Copy button.
- Sample content must be believable (phone numbers use 555) and marked once, in a small line near it. No `[brackets]`.
- Never invent testimonials, credentials, results or statistics. Public statistics carry a source or "about". Check weekdays, sums and every claim against the data. Where two of the person's numbers disagree, say so in one line.
- Care sheets / emergency plans for real people or pets: unknown personal facts stay labelled blanks; public emergency numbers and standard steps are printed.
- Keep draft / confidential notices at the top and caveats beside the numbers they qualify. Cut your own filler, never the person's content.

## Leave out (these read as templated or AI-made)

Restated numbers · filler copy · theme toggle buttons · tracked-out ALL-CAPS or monospace "eyebrows" · 01/02/03 numbering · one coloured word in the headline · accent bars on cards · cream + serif + rust · navy/black + amber or neon · purple gradients · Bricolage Grotesque · emoji as icons · slogans · a heading-intro-tiles-small-chart layout on a pale ground.

## Editorial mode

For landing pages, games, and tools someone will keep or share, raise the bar: assume the client already rejected templated proposals.

- Before writing, check the plan against the subject. Any part that would fit any similar page gets revised in the plan — silently.
- The hero states the thesis: the most characteristic thing in the subject's world.
- Pair display and body faces deliberately, avoiding families you'd reach for on every project. The type treatment is part of the identity.
- One orchestrated motion moment beats scattered effects; often less is more. Always respect `prefers-reduced-motion`.
- Put the boldness in one place and keep everything around it quiet. If the accent fights the ground, shift it to an analogous or desaturated hue rather than replacing it.

## Technical non-negotiables (summary)

Full details and starter code: [references/technical.md](references/technical.md).

- One HTML file: `<!DOCTYPE html>`, `<title>` of 2–4 words in sentence case, `width=device-width` viewport meta. Inline CSS/JS/data/images (inline SVG or data: URIs). Libraries only if they do real work: a pinned UMD build from a CDN, placed before the script using it.
- Works at 360–400px and ~700px with **no horizontal page scroll**: `min-width:0` on grid/flex children, `minmax(0,1fr)` tracks, tables/code/wide diagrams in their own `overflow-x:auto` wrappers, phone tables via the `.stack` pattern.
- Reads well in light, dark, and "no preference" (respect `data-theme` on `<html>` if the host sets it, otherwise `prefers-color-scheme`). Explicit body background.
- Accessible controls: 44px targets, 16px inputs, visible focus, stable `id`s, labels.
- Robust script: last in `<body>`, wrapped in `{ }`, declare before use, named observers, fixed text in HTML. One error blanks every graphic.
- Untrusted values (loaded data, user input, ids, numbers, dates) go in as text — `textContent` or escape `& < > " '`.
- Dates: "today" is the local date, never `toISOString()`; date-only strings parse as UTC.
- Charts: bars and timelines as HTML rows with `%` widths; SVG charts drawn at `clientWidth` via a named `ResizeObserver`.
- Write little code: flat CSS on element selectors, short names, data in arrays rendered with `map().join('')`.

## Harness adaptation

See [references/harness-notes.md](references/harness-notes.md) for how to apply this in sandboxed viewers, plain browsers, frameworks (React/Vue/Svelte), and harnesses with or without a render/screenshot tool.

## Examples

- [examples/sample-report.html](examples/sample-report.html) — a data report built with this skill (Planning office card): finding headline, key figures, HTML bar chart, SVG trend line, phone-stacking table, light/dark.
- [examples/design-brief.md](examples/design-brief.md) — the one-screen design brief behind that sample: tokens, type scale, layout grid, and the anti-pattern check.
