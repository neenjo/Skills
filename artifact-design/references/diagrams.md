# Diagrams

Draw as the engineer who has to live with the decision, not as a decorator. A diagram earns its place only when it shows a mechanism a reader would otherwise assemble from prose. If a sentence says it faster, write the sentence.

## What to draw

- **The mechanism, not its name.** A box labelled "cache" adds nothing. The path a request takes through it, the two stores it sits between, and the arrow that vanishes when it's removed — that's the diagram.
- **Comparisons draw the difference.** Before/after or option A/B side by side, with the edge each option adds or removes made obvious. Disconnected boxes per option are just a list.
- **Complexity matches the stakes.** A one-hop question is three boxes; a write path rerouted through a queue needs the writer, queue, reader and the ordering arrow.
- **Label every arrow** with a verb: "writes", "invalidates", "polls every 30s". Use a legend only when one encoding (dashed, coloured) repeats.

## Inline SVG mechanics

Hand-author `<svg>` with `rect`, `circle`, `line`, `path`, `text`. No libraries. Mermaid/DOT source does not render on its own — draw SVG unless the person asks for Mermaid, in which case load a renderer.

```html
<figure>
 <div class="scroll">
  <svg viewBox="0 0 640 180" width="640" height="180" role="img" aria-label="The order queue is the new hop: the API writer writes to it and the billing reader polls it every 30 seconds, so the writer no longer calls billing directly" style="max-width:none;color:var(--ink)">
    <defs>
      <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0 0L10 5L0 10z" fill="currentColor"/>
      </marker>
    </defs>
    <g fill="none" stroke="currentColor" stroke-width="1.5">
      <rect x="20"  y="60" width="140" height="60" rx="8"/>
      <rect x="250" y="60" width="140" height="60" rx="8" stroke="var(--accent)" stroke-width="2.5"/>
      <rect x="480" y="60" width="140" height="60" rx="8"/>
      <line x1="160" y1="90" x2="248" y2="90" marker-end="url(#ah)"/>
      <line x1="478" y1="90" x2="392" y2="90" marker-end="url(#ah)" stroke-dasharray="5 4"/>
    </g>
    <g fill="currentColor" font-size="13" text-anchor="middle">
      <text x="90"  y="95">API writer</text>
      <text x="320" y="95">Order queue</text>
      <text x="550" y="95">Billing reader</text>
      <text x="204" y="80">writes</text>
      <text x="435" y="80">polls / 30s</text>
    </g>
  </svg>
 </div>
  <figcaption>The order queue (thicker outline) is the new hop: the writer no longer calls billing directly.</figcaption>
</figure>
```

Rules:

- Size by `viewBox`. A diagram with text keeps its drawn size (`width` and `height` set, `max-width:none`) inside an `overflow-x:auto` wrapper, so labels stay readable on a phone instead of shrinking with the picture. Only text-free drawings scale with `max-width:100%;height:auto`. Wide flows read left→right; layered stacks top→bottom.
- `currentColor` for strokes, text and arrowheads so both themes work; one literal hue for the element under discussion.
- Arrowheads are `<marker>`s or small polygons, never images.
- Text 13px or larger at the size it is displayed, a word or three; explanations go in the `<figcaption>`.
- Align to a grid — shared baselines and even gaps are what make it look deliberate.
- One figure, one claim: `<figure>` + `<figcaption>`, and `role="img"` + `aria-label` stating the same claim in words that do not depend on seeing the picture.
- Self-contained: no `<script>`, `<style>` or `<foreignObject>` inside the SVG.
- Long decorative path data means you want a real graphics tool — simplify instead.
