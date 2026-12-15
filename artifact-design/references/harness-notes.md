# Using this skill on other harnesses

The method is harness-agnostic: it needs only the ability to write a file. These notes cover what changes per environment.

## Installing

| Harness | Where to put it |
|---|---|
| Claude Code | `~/.claude/skills/artifact-design/` (personal) or `.claude/skills/artifact-design/` (project) |
| Claude.ai / Claude apps | Upload the folder as a custom skill (zip it) |
| Claude Agent SDK / API | Load `SKILL.md` into the system prompt; read references on demand with a file tool |
| OpenAI Codex CLI | Add `SKILL.md` content to `AGENTS.md`, or point `AGENTS.md` at this folder |
| Cursor | `.cursor/rules/artifact-design.mdc` containing `SKILL.md`; reference the other files with `@` |
| GitHub Copilot | `.github/copilot-instructions.md`, or a prompt file under `.github/prompts/` (named `*.prompt.md`) |
| Windsurf / Cline | Their rules file (`.windsurf/rules/` or the older `.windsurfrules`; `.clinerules`) with `SKILL.md` inlined |
| Aider | A conventions file with `SKILL.md` inlined, loaded with `--read CONVENTIONS.md` or a `read:` entry in `.aider.conf.yml` (it is not picked up automatically) |
| Gemini CLI | `GEMINI.md` with `SKILL.md` inlined |

When a harness can't follow relative links, inline `references/technical.md` too — it's the part models most often skip. Two cautions: a file such as `AGENTS.md`, `GEMINI.md` or `copilot-instructions.md` applies to every task, so prefer a prompt file or a scoped rule where the harness has one; and some rules files have size limits, so check that the inlined text fits. Several of these harnesses have added their own skill folders; if yours has one, use it instead of inlining. These locations change between versions, so confirm them against the harness's current documentation.

## Rendering and checking

- **Has a browser/screenshot tool** (Playwright, Puppeteer, built-in preview): one checking pass at 360px and 720px wide, each in light and dark; fix once.
- **No render tool:** run the checklist at the end of `technical.md` against the source instead. Don't loop.

Playwright one-shot check (`node check.js page.html`):

```js
const { chromium } = require('playwright');
if (!process.argv[2]) { console.error('usage: node check.js page.html'); process.exit(1); }
(async () => {
  const b = await chromium.launch();
  const url = require('url').pathToFileURL(require('path').resolve(process.argv[2])).href;
  for (const w of [360, 720]) for (const scheme of ['light', 'dark']) {
    const p = await b.newPage({ viewport:{ width:w, height:900 }, colorScheme:scheme });
    await p.goto(url);
    // Anything sticking out past the right edge, ignoring content inside deliberate scrollers.
    const overflow = await p.evaluate(() => { const max = document.documentElement.clientWidth + 1;
      return [...document.querySelectorAll('body *')].filter(e => !e.closest('.scroll,pre') && e.getBoundingClientRect().right > max).length; });
    console.log(w, scheme, overflow ? overflow + ' ELEMENT(S) OVERFLOW' : 'ok');
    await p.screenshot({ path:`shot-${w}-${scheme}.png`, fullPage:true });
  }
  await b.close();
})();
```

## Hosting environments

- **Plain browser / static host:** everything works, including downloads, `window.print` and remote fetches — but keep the page self-contained anyway so it survives being emailed or opened offline.
- **Sandboxed iframe viewers** (artifact hosts, IDE previews, docs embeds): assume a strict content policy. No remote images or data fetches, no `alert`/`confirm`, no downloads, no `window.open`. Use in-page dialogs and a Copy button. Which CDNs are allowed varies by host (cdnjs is the most widely allowed; some also allow jsDelivr, unpkg and Google Fonts), so check, and make sure the page still works if a font or library is blocked.
- **Host-controlled theme:** if the host sets `data-theme="light|dark"` on `<html>`, the base CSS already respects it; otherwise `prefers-color-scheme` decides. Don't add your own theme toggle.
- **Hot reload / republish:** if the host can swap versions under a live viewer, keep game or long-form state as plain JSON, save it to `localStorage` inside `try/catch` as it changes, and restore it on load.

## Frameworks

The rules translate directly:

- **React/Vue/Svelte:** tokens become CSS variables in a global stylesheet; `.stack` tables become a component that writes `data-l` from the header array; charts measure with a `ResizeObserver` in an effect/`onMount`.
- **Tailwind:** map tokens in `tailwind.config` (`colors.bg: 'var(--bg)'`), keep the base CSS for `color-scheme`, focus and `.stack`.
- **Design system present:** it wins over the style cards and the palette rules. Keep only the layout, content and technical rules.

## Prompt snippet for harnesses without skill support

> Follow the design method in `artifact-design/SKILL.md`. Classify the request, pick one look in a single pass, write one self-contained HTML file from the base CSS in `references/technical.md`, check it once, and say at most one sentence about the design.
