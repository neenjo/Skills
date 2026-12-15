# Technical details

Everything a page needs to be robust, responsive, themable and safe. Keep only what the page actually uses.

## Document skeleton

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Quarterly freight costs</title>
<meta name="description" content="Two to four plain sentences on what the page is, what you do in it and how it looks.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400;700&display=swap" rel="stylesheet">
<style>/* base CSS below, then page CSS */</style>
</head>
<body>
  <!-- all fixed text lives here in the HTML -->
  <script>{ /* page script, last, in its own block */ }</script>
</body>
</html>
```

- Web fonts are the only remote resource in the skeleton. Always give a fallback stack; the page must still read well when the font does not load (offline, sandboxed viewers).
- `<title>`: 2–4 words, sentence case, specific enough to find among many; no "— a dashboard for…" tail. Use the person's own name for the page if they gave one.
- `viewport-fit=cover` only together with `env(safe-area-inset-*)` padding.

## Base CSS

```css
:root{
  color-scheme:light dark;
  --bg:light-dark(#ffffff,#121212);
  --ink:light-dark(#141414,#ececec);
  --mute:light-dark(#5c5c5c,#a3a3a3);
  --line:light-dark(#d9d9d9,#2e2e2e);
  --accent:light-dark(#c8371e,#ef5a3c);
}
:root[data-theme=light]{color-scheme:light}
:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
html{scroll-padding-top:72px}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 "Body Face",system-ui,sans-serif;overflow-x:clip}
img,svg{max-width:100%;height:auto}
h1,h2,h3{line-height:1.05;margin:0 0 .4em}
h1{font-size:clamp(32px,5vw,52px)}
.band{padding-block:clamp(28px,4vw,64px);padding-inline:max(5vw,16px)}
.wrap{max-width:1240px;margin-inline:auto}
pre,.scroll{overflow-x:auto}
nav.scroll{display:flex;gap:16px}
nav.scroll a{flex:none}
code{overflow-wrap:anywhere}
button,input:not([type=checkbox],[type=radio]),select,textarea{font:inherit;font-size:16px;min-height:44px}
:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
```

`light-dark()` follows `color-scheme`, so the `data-theme` overrides flip every token at once. For older browsers you can instead set plain light values in `:root` and override them twice: `@media (prefers-color-scheme:dark){:root:not([data-theme=light]){…}}` and `:root[data-theme=dark]{…}`. The `:not()` matters: without it a host that asks for light on a dark-mode machine still gets the dark tokens.

**Fixed palette.** When the page keeps one look in both themes (a named mood, or a card with a single ground), give each token a single value and set `color-scheme` to `light` or `dark` to match the ground, so form controls and scrollbars follow. Drop the two `data-theme` lines.

**Checkboxes and radios** are left out of the 44px rule above because it would stretch them. Wrap each in its `<label>` and give the label `min-height:44px;display:flex;align-items:center;gap:8px` so the tap target is still 44px.

## Phone tables (`.stack`)

Up to about four short columns of plain text or numbers fit on a phone as-is. Wide numeric tables go inside `<div class="scroll">`. Anything else, including a table whose cells hold bars or long text, gets `class="stack"`: on narrow screens each row becomes a card with labelled cells.

For a table written directly in the HTML, put `data-l="Column name"` on each cell by hand so the labels are there without script. For tables built by script, use the labeller below.

```css
@media(max-width:600px){
  table{font-size:13px}
  .stack thead{display:none}
  .stack tr{display:grid;padding-block:10px;border-bottom:1px solid var(--line)}
  .stack td{display:flow-root;border:0;padding:3px 0 3px 8em;text-align:start}
  .stack td::before{content:attr(data-l);float:left;width:7.5em;margin-left:-8em;color:var(--mute)}
  .stack td:empty{display:none}
}
```

```js
// Labels each cell from its column header. Runs once for cells already on the page,
// then again whenever rows are added (an observer alone would miss the existing ones).
const labelStack=()=>{
  for(const c of document.querySelectorAll('.stack td:not([data-l])')){
    let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;
    c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||'';
  }
};
labelStack();
const stackObs=new MutationObserver(labelStack);
stackObs.observe(document.body,{childList:true,subtree:true});
```

## Charts

**Bars and timelines are HTML**, not canvas:

```css
.bar{display:grid;grid-template-columns:8em minmax(0,1fr) 4em;gap:10px;align-items:center;padding-block:6px}
.bar i{display:block;height:10px;background:var(--ink)}
.bar b{text-align:right;font-variant-numeric:tabular-nums}
```

```js
// data: [{name, v}], max: largest v, fmt: your number formatter
const rows=data.map(d=>`<div class="bar"><span>${esc(d.name)}</span>
  <i style="width:${(d.v/max*100).toFixed(1)}%"></i><b>${esc(fmt(d.v))}</b></div>`).join('');
```

**SVG line/area charts** are drawn at the element's real width so labels never scale into mush:

```css
#trend{width:100%;height:220px;display:block}
```

```js
const svg=document.querySelector('#trend');
const draw=()=>{
  const w=svg.clientWidth,h=220;if(!w)return;          // hidden or not laid out yet
  svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
  /* compute points from w, write path + labels, each label in clear space */
};
const trendObs=new ResizeObserver(draw);trendObs.observe(svg);
```

Without the CSS the SVG starts at the browser default of 300px wide and the chart is drawn at the wrong size.

- SVG accepts `var(--accent)` in `fill`/`stroke`. Canvas needs a resolved colour: `getComputedStyle(el).color`.
- The chart's title is the finding ("Costs fell 12% after the route change"), not the metric name.
- Label in place; skip the legend unless one encoding repeats.

## Script robustness

One uncaught error stops every graphic on the page. So:

- Put the script last in `<body>`, wrapped in a block `{ … }` to avoid global collisions. Write functions as `const draw=()=>{…}`: a `function` declaration inside a block still becomes a global in non-strict scripts.
- Declare before use; give every observer a name (`const ro=new ResizeObserver(…)`).
- Write `-(x**2)`, not `-x**2` (a syntax error).
- Keep fixed text in the HTML so the page still reads if the script dies. Numbers a chart draws should also appear as text somewhere (a table cell, a sentence), so the content survives with script off.
- Wrap `localStorage` in `try/catch`; render fine without it.

## Security and data

```js
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
```

Anything loaded from files, APIs, users or other people — including ids, numbers, dates and currency codes — goes in through `textContent` or `esc()` before joining an HTML/SVG string.

## Dates and time

```js
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const parseDay=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)}; // local, not UTC
```

For pages people keep open while they add entries (a log, a tracker): stamp the time when an entry is saved, not when the page loaded.

## Responsiveness checklist

- No sideways page scroll at 360px and 720px.
- Grid tracks `minmax(0,1fr)`; flex rows wrap; no broken words or numbers.
- One-screen apps: `height:100%` on `html, body`, not `100vh`.
- Carousels/decks: native scroller (`overflow-x:auto; scroll-snap-type:x mandatory`), one snap child per item, Prev/Next buttons and arrow keys calling `scrollIntoView`.
- Past ~300 rows or cards, drop sticky cells and 3D flips, or paginate (they stall iPhones/iPads).

## Performance and loading

- Use a library only if it does real work; pin an exact UMD version you already know to be stable rather than whatever is newest; prefer cdnjs.
- Put the first words of the page ahead of library scripts (Tailwind's CDN script is the exception and stays in the head).
- Long loads show real progress (bytes received), not a spinner.
- Never animate filtered or blend-mode elements.

## Sandboxed viewers

Many hosts (Claude artifacts, preview panes, iframes) block `alert/confirm/prompt`, `window.print`, downloads, `window.open`, clipboard reads, camera/mic/location and remote fetches. Build dialogs into the page, offer Copy instead of Download, handle form `submit` with `preventDefault()`, and call `navigator.clipboard.writeText` only from a click handler inside `try/catch`.

## Final check (run once)

- [ ] First screen: one picture at 35–55%, no holes, headline states the point
- [ ] Palette: dominant + support + accent; nothing from the "leave out" list
- [ ] Light, dark, and no-preference all readable
- [ ] 360px and 720px: no sideways scroll, tables stack or scroll
- [ ] Every claim and sum checked against the data; samples marked once
- [ ] Script last, wrapped, escaping in place; page still reads with JS off
