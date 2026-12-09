---
name: ai-guided-form-ui
description: Build a multi-step form or wizard that feels like a guided AI session rather than a plain form or a chatbot. Use when asked to make a structured intake, onboarding or data-collection flow feel intelligent, alive or "magic", or to show asynchronous AI processing (document reading, text analysis, report generation) in the UI.
---

# AI-guided form UI

A structured form collects data more reliably than a chat, but it loses the feeling that something intelligent is on the other side. This skill restores that feeling with six UI techniques layered on an ordinary step-by-step form. The fields are placeholders: the techniques work for any set of questions.

Core rule: every effect should map to real work. Drive each animation from a real backend event where one exists. An effect that implies work that is not happening costs trust when users notice.

## Stack and helpers

Default to one self-contained `index.html`: inline CSS, one inline script, no framework, no animation library. Port the same mechanisms to a framework only if the project already uses one.

```js
const $ = s => document.querySelector(s);
const wait = ms => new Promise(r => setTimeout(r, ms));
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
```

- Write user text with `textContent`, or pass it through `esc()` before any `innerHTML`.
- Every animated sequence is an `async` function that awaits `wait()`. Do not nest `setTimeout` callbacks.

## Page structure and tokens

Two regions: a stage holding one question at a time, and a case file showing everything collected so far. Side by side from 820px wide, stacked on a phone with the stage first.

```html
<main class="wrap">
  <section>
    <div class="presence">
      <canvas id="orb" width="128" height="128" aria-hidden="true"></canvas>
      <div><div id="status" aria-live="polite">Listening</div><div id="step">1 of N</div></div>
    </div>
    <p class="say" id="say">First question, written in the HTML</p>
    <form id="f" autocomplete="off"><!-- current step's inputs --></form>
    <div id="after"></div> <!-- task list, then report -->
  </section>
  <aside class="file"><dl><!-- one dt/dd row per field, dd ids r-<key> --></dl></aside>
</main>
```

- The first question and its input are in the static HTML, so the page is complete before any script runs.
- Declare `--bg`, `--paper`, `--ink`, `--mute`, `--line`, `--accent`, `--mark` on `:root` and redefine them for dark mode. Style everything through the tokens.
- Two signal colours, used for nothing else: `--accent` means the AI is present or acting (orb, status word, caret, focus, primary button). `--mark` is a highlighter meaning "the AI picked this up" (tags, scanned lines, report facts, case file flash).
- Voice by typeface: the AI's questions use a serif at 28 to 40px; everything the user types or taps uses a sans; labels and the case file use a monospace. This contrast stops the page reading as an ordinary form.

## Step engine

One array of step objects drives the flow.

```js
const steps = [{
  key: 'name',                      // data key and case file row id
  ask: () => `Question text`,       // a function, so it can read earlier answers
  html: `<input class="field" id="in-name">` + continueButton,
  init: () => {},                   // optional: wire listeners after render
  read: () => $('#in-name').value.trim(),  // empty value blocks submit
  label: v => v                     // text shown in the case file
}];
const data = {}; let i = 0;
```

`show()` renders step `i`:

1. Update the counter to `i + 1 of steps.length`.
2. Hide the form, set status to Thinking, `await say(step.ask())`. Skip on step 0.
3. Set `form.innerHTML = step.html`, unhide, restart its rise animation (opacity 0 and 8px down to rest, 350ms).
4. Call `step.init()`, set status to Listening, focus the first input.

The form's single `submit` handler:

1. `preventDefault()`, `const v = step.read()`. If empty, refocus and return.
2. Store `data[step.key] = v`, hide the form, set status to Thinking.
3. `fileRow(step.key, step.label(v))`, then `await wait(550)`.
4. Increment `i`; call `show()` or, after the last step, `compile()`.

Keep the 550ms pause. With none the page feels like a form; much longer feels slow.

## Technique 1: living orb

A canvas blob gives the system a body. It runs on one number, `energy`, which eases toward a `target` set by status and jumps when the user types.

```js
let t = 0, energy = .25, target = .25;
function draw() {
  energy += (target - energy) * .06;
  t += .012 + energy * .05;
  ctx.clearRect(0, 0, 128, 128);
  for (let k = 0; k < 4; k++) {
    ctx.beginPath();
    for (let a = 0; a <= 6.3; a += .1) {
      const r = (26 + k * 7) * (1
        + (.05 + energy * .13) * Math.sin(3 * a + t * (1 + k * .3) + k)
        + (.03 + energy * .09) * Math.sin(5 * a - t * 1.4 + k * 2));
      ctx.lineTo(64 + r * Math.cos(a), 64 + r * Math.sin(a));
    }
    ctx.closePath();
    ctx.globalAlpha = [.9, .35, .18, .09][k];
    ctx.fillStyle = accent; ctx.fill();
  }
  if (!still) requestAnimationFrame(draw);
}
```

- Canvas is 128x128 drawn, displayed at 64x64 CSS pixels.
- `status(word)` sets the status text and the target together: Listening 0.25, Thinking 1.0, Reading 0.8, Writing 0.9, Done 0.1.
- One `input` listener on `document` runs `energy = Math.min(1.1, energy + .22)`, so each keystroke kicks the orb and easing settles it.
- Re-read `--accent` with `getComputedStyle` every 45 frames so the orb follows theme changes.

## Technique 2: typed questions that reuse the last answer

```js
async function say(text) {
  if (still) { sayEl.textContent = text; return; }
  sayEl.textContent = ''; sayEl.classList.add('typing');
  for (const ch of text) { sayEl.textContent += ch; await wait(ch === ' ' ? 12 : 22); }
  sayEl.classList.remove('typing');
}
```

- `.say.typing::after` draws a 2px `--accent` caret blinking with `steps(2)` every 0.8s.
- Give `.say` a `min-height` of about 2.3em so the form does not jump as lines wrap.
- Every `ask()` after the first must use a value from `data`. Derived values are stronger than quoted ones: a first name split from a full name, an age from a date, a count of items selected.
- Let `ask()` choose between two sentences based on the previous answer. Two variants per step is enough to feel adaptive.
- Keep the form hidden until `say()` resolves.

## Technique 3: self-filling case file

```js
function fileRow(key, text) {
  const dd = $('#r-' + key);
  dd.textContent = text;
  dd.classList.remove('in'); void dd.offsetWidth; dd.classList.add('in'); // restart animation
  const filled = document.querySelectorAll('.file dd:not(:empty)').length;
  $('#pct').textContent = Math.round(filled / steps.length * 100) + '%';
}
```

- A `<dl>` with one row per step; each `<dd id="r-<key>">` starts empty.
- `dd:empty::before` draws a 6px grey skeleton bar, 60% wide. No script needed.
- `.in` runs a 1.2s keyframe from `background: var(--mark)` to transparent.
- Show the enriched `label(v)`, not the raw input.

## Technique 4: document scan

After a file is chosen, a mock page is swept by a beam while findings pop out one at a time.

- Hidden `<input type="file">` inside a styled `<label>`; on `change`, call `scan(file.name)`.
- Mock page: a bordered box (`position: relative; overflow: hidden`) with seven 8px grey bars of random width, 40% to 95%.
- Beam: the box's `::after`, a 36px transparent-to-accent gradient with a 2px accent bottom edge, animating `translateY(-36px)` to `translateY(190px)` over 2.6s, ease-in-out, `forwards`.
- Every 600ms, turn one bar to `--mark` and append one tag (monospace 13px, `--mark` background, dimmed label before the value, 300ms pop from scale 0.9).
- On finish: add `done` to hide the beam, set status to Listening, reveal and focus Continue.

With a real backend: start the beam on upload, append a tag as each extraction event arrives, and loop the beam until the final event.

## Technique 5: live tags and an adaptive nudge

As the user types free text, tags appear for what was recognised, and one line beneath asks for whatever is still missing.

```js
const pick = {
  when:  /\b(yesterday|today|last (night|week|month)|\d+ (days?|weeks?) ago)\b/gi,
  where: /\b(wordA|wordB|wordC)\b/gi,
  what:  /\b(stem1\w*|stem2\w*)\b/gi
};
function extract(text) {
  const out = {};
  for (const k in pick)
    out[k] = [...new Set((text.match(pick[k]) || []).map(s => s.toLowerCase()))];
  return out;
}
function listen() {
  const x = extract(input.value);
  // rebuild the tag row from x, then:
  nudge.textContent = input.value.trim().length < 12 ? ''
    : !x.where.length ? 'Question for the first gap'
    : !x.when.length  ? 'Question for the second gap'
    : 'That gives me what I need.';
}
```

- Rebuild the tag row on every `input` event.
- The nudge is one italic serif line in `--accent` with `aria-live="polite"`, showing the first missing category in a fixed priority order.
- Keyword matching is a stand-in: it misses synonyms and ignores negation. For a real build keep `listen()` and the rendering, and replace `extract()` with a debounced call (about 600ms after the last keystroke) to a model endpoint returning the same shape: category to string array.

## Technique 6: visible work, then a report that writes itself

`compile()` shows named tasks completing, then streams the summary word by word with the user's facts highlighted.

Task list:

- Four tasks whose wording comes from the user's data. Generic labels like "Processing" lose the effect.
- Each `<li>` goes idle (grey ring) to `now` (ring with transparent top edge, spinning every 0.7s) to `ok` (solid accent dot), using `::before`.
- 1100ms per task in the prototype; in production, tick each task on its real completion event.

Streamed report:

1. Build the whole report as HTML, wrapping each user-supplied fact in `<mark>`, and insert it.
2. Walk its text nodes with `TreeWalker`; replace each with one `<span class="w">` per word, keeping whitespace as text.
3. Reveal spans in order, 28ms apart, by adding `on`.
4. When a revealed word is inside a `<mark>`, add `on` to the mark too.

```css
.w { opacity: 0; transition: opacity .25s }
.w.on { opacity: 1 }
mark { background: linear-gradient(var(--mark), var(--mark)) no-repeat 0 100% / 0 100%;
       transition: background-size .5s; color: inherit }
mark.on { background-size: 100% 100% }
```

```js
const words = [], nodes = [];
const tw = document.createTreeWalker(report, NodeFilter.SHOW_TEXT);
while (tw.nextNode()) nodes.push(tw.currentNode);
nodes.forEach(n => {
  const f = document.createDocumentFragment();
  n.textContent.split(/(\s+)/).forEach(p => {
    if (!p) return;
    if (/^\s+$/.test(p)) return f.append(p);
    const s = document.createElement('span'); s.className = 'w'; s.textContent = p;
    f.append(s); words.push(s);
  });
  n.replaceWith(f);
});
for (const w of words) {
  w.classList.add('on'); w.closest('mark')?.classList.add('on');
  if (!still) await wait(28);
}
```

- Spans, not appended text: the full layout exists from the start, so nothing reflows.
- End the report with a line listing what the extraction did not find. Admitting gaps reads as more intelligent than a complete-looking summary.
- Finish by setting status to Done and showing confirm and restart buttons.

## Reduced motion and accessibility

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important }
}
```

- When `still` is true: `say()` sets text at once, every `wait()` in a sequence uses 0, the orb draws one frame.
- Status word and nudge carry `aria-live="polite"`; the orb is `aria-hidden`.
- Every input has an `aria-label` and a stable `id`; toggle chips are `<button type="button">` with `aria-pressed`.
- Visible 2px accent outline on `:focus-visible`; move focus to each new input.
- All steps share one `<form>`, so Enter submits each step.

## Build order

1. Page structure, tokens, helpers; static first question.
2. Step engine with placeholder steps, `fileRow`, the case file.
3. `say()` with the caret; each `ask()` reuses the previous answer.
4. The orb and `status()`, called from the step engine.
5. A file step with the scan.
6. A free-text step with live tags and the nudge.
7. `compile()` with the task list and streamed report.
8. Reduced-motion and accessibility rules across everything.

## Done when

- The first question and input are visible with JavaScript disabled.
- The orb speeds up while typing and settles within about two seconds.
- Each question after the first contains something from an earlier answer.
- A submitted answer flashes into the case file and the percentage rises.
- Scan findings arrive one at a time; Continue appears only after the last.
- Tags update on every keystroke and the nudge changes as gaps are filled.
- The report does not shift layout while streaming; marks sweep in with their words.
- With reduced motion on, the whole flow works with no animation.
- No sideways scroll at 360px wide, in light and dark themes.
