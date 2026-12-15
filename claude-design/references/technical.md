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
<link href="https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400;700&display=swap" rel="stylesheet">
<style>/* base CSS below, then page CSS */</style>
</head>
<body>
  <!-- all fixed text lives here in the HTML -->
  <script>{ /* page script, last, in its own block */ }</script>
</body>
</html>
```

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
.scroll a{flex:none}
code{overflow-wrap:anywhere}
button,input,select,textarea{font:inherit;font-size:16px;min-height:44px}
:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
```

`light-dark()` follows `color-scheme`, so the `data-theme` overrides flip every token at once. For older browsers you can instead set tokens in `:root` and override them in `@media (prefers-color-scheme:dark)` plus `[data-theme=dark]`.

## Phone tables (`.stack`)

Up to ~4 short columns fit on a phone as-is. Wide numeric tables go inside `<div class="scroll">`. Anything else gets `class="stack"`: on narrow screens each row becomes a card with labelled cells.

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
// labels each cell from its column header, including rows added later
const stackObs=new MutationObserver(()=>{
  for(const c of document.querySelectorAll('.stack td:not([data-l])')){
    let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;
    c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||'';
  }
});
stackObs.observe(document,{childList:true,subtree:true});
```

## Charts

**Bars and timelines are HTML**, not canvas:

```js
const rows=data.map(d=>`<div class="bar"><span>${esc(d.name)}</span>
  <i style="width:${(d.v/max*100).toFixed(1)}%"></i><b>${esc(fmt(d.v))}</b></div>`).join('');
```

**SVG line/area charts** are drawn at the element's real width so labels never scale into mush:

```js
const svg=document.querySelector('#trend');
function draw(){
  const w=svg.clientWidth,h=220;svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
  /* compute points from w, write path + labels, each label in clear space */
}
const trendObs=new ResizeObserver(draw);trendObs.observe(svg);
```

- SVG accepts `var(--accent)` in `fill`/`stroke`. Canvas needs a resolved colour: `getComputedStyle(el).color`.
- The chart's title is the finding ("Costs fell 12% after the route change"), not the metric name.
- Label in place; skip the legend unless one encoding repeats.

## Script robustness

One uncaught error stops every graphic on the page. So:

- Put the script last in `<body>`, wrapped in a block `{ … }` to avoid global collisions.
- Declare before use; give every observer a name (`const ro=new ResizeObserver(…)`).
- Write `-(x**2)`, not `-x**2` (a syntax error).
- Keep fixed text in the HTML so the page still reads if the script dies.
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

A log may stay open for hours: stamp the time when an entry is saved, not when the page loaded.

## Responsiveness checklist

- No sideways page scroll at 360px, 400px, 720px.
- Grid tracks `minmax(0,1fr)`; flex rows wrap; no broken words or numbers.
- One-screen apps: `height:100%` on `html, body`, not `100vh`.
- Carousels/decks: native scroller (`overflow-x:auto; scroll-snap-type:x mandatory`), one snap child per item, Prev/Next buttons and arrow keys calling `scrollIntoView`.
- Past ~300 rows or cards, drop sticky cells and 3D flips, or paginate (they stall iPhones/iPads).

## Performance and loading

- Use a library only if it does real work; pin an exact UMD version that is at least a couple of weeks old; prefer cdnjs.
- Put the first words of the page ahead of library scripts (Tailwind's CDN script is the exception and stays in the head).
- Long loads show real progress (bytes received), not a spinner.
- Never animate filtered or blend-mode elements.

## Sandboxed viewers

Many hosts (Claude artifacts, preview panes, iframes) block `alert/confirm/prompt`, `window.print`, downloads, `window.open`, clipboard reads, camera/mic/location and remote fetches. Build dialogs into the page, offer Copy instead of Download, handle form `submit` with `preventDefault()`, and call `navigator.clipboard.writeText` only from a click handler inside `try/catch`.

## Final check (run once)

- [ ] First screen: one picture at 35–55%, no holes, title states the point
- [ ] Palette: dominant + support + accent; nothing from the "leave out" list
- [ ] Light, dark, and no-preference all readable
- [ ] 360px: no sideways scroll, tables stack or scroll
- [ ] Every claim and sum checked against the data; samples marked once
- [ ] Script last, wrapped, escaping in place; page still reads with JS off
