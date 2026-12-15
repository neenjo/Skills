# Using this skill on other harnesses

The method is harness-agnostic: it needs only the ability to write a file. These notes cover what changes per environment.

## Installing

| Harness | Where to put it |
|---|---|
| Claude Code | `~/.claude/skills/claude-design/` (personal) or `.claude/skills/claude-design/` (project) |
| Claude.ai / Claude apps | Upload the folder as a custom skill (zip it) |
| Claude Agent SDK / API | Load `SKILL.md` into the system prompt; read references on demand with a file tool |
| OpenAI Codex CLI | Add `SKILL.md` content to `AGENTS.md`, or point `AGENTS.md` at this folder |
| Cursor | `.cursor/rules/claude-design.mdc` containing `SKILL.md`; reference the other files with `@` |
| GitHub Copilot | `.github/copilot-instructions.md` or a prompt file under `.github/prompts/` |
| Windsurf / Cline / Aider | Their rules file (`.windsurfrules`, `.clinerules`, `CONVENTIONS.md`) with `SKILL.md` inlined |
| Gemini CLI | `GEMINI.md` with `SKILL.md` inlined |

When a harness can't follow relative links, inline `references/technical.md` too — it's the part models most often skip.

## Rendering and checking

- **Has a browser/screenshot tool** (Playwright, Puppeteer, built-in preview): render once at ~1280px and once at 390px, in both colour schemes; fix once.
- **No render tool:** run the checklist at the end of `technical.md` against the source instead. Don't loop.

Playwright one-shot check:

```js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const [w, scheme] of [[1280,'light'],[390,'dark']]) {
    const p = await b.newPage({ viewport:{ width:w, height:900 }, colorScheme:scheme });
    await p.goto('file://' + process.argv[2]);
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    console.log(w, scheme, overflow ? 'HORIZONTAL OVERFLOW' : 'ok');
    await p.screenshot({ path:`shot-${w}-${scheme}.png`, fullPage:true });
  }
  await b.close();
})();
```

## Hosting environments

- **Plain browser / static host:** everything works, including downloads, `window.print` and remote fetches — but keep the page self-contained anyway so it survives being emailed or opened offline.
- **Sandboxed iframe viewers** (artifact hosts, IDE previews, docs embeds): assume a strict CSP. No remote images or fetches, no `alert`/`confirm`, no downloads, no `window.open`. Use in-page dialogs and a Copy button. Allowed CDNs are usually cdnjs, jsDelivr, unpkg and Google Fonts.
- **Host-controlled theme:** if the host sets `data-theme="light|dark"` on `<html>`, the base CSS already respects it; otherwise `prefers-color-scheme` decides. Don't add your own theme toggle.
- **Hot reload / republish:** if the host can swap versions under a live viewer, store game or long-form state as plain JSON and restore it on boot (localStorage in `try/catch` is a portable fallback).

## Frameworks

The rules translate directly:

- **React/Vue/Svelte:** tokens become CSS variables in a global stylesheet; `.stack` tables become a component that writes `data-l` from the header array; charts measure with a `ResizeObserver` in an effect/`onMount`.
- **Tailwind:** map tokens in `tailwind.config` (`colors.bg: 'var(--bg)'`), keep the base CSS for `color-scheme`, focus and `.stack`.
- **Design system present:** it wins over the style cards and the palette rules. Keep only the layout, content and technical rules.

## Prompt snippet for harnesses without skill support

> Follow the design method in `claude-design/SKILL.md`. Classify the request, pick one look in a single pass, write one self-contained HTML file from the base CSS in `references/technical.md`, check it once, and say at most one sentence about the design.
