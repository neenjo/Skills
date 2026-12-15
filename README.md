# Skills

Portable agent skills. Each folder holds a `SKILL.md` (with YAML frontmatter) plus any references and examples it links to.

| Skill | What it does |
|---|---|
| [claude-design](claude-design/SKILL.md) | Claude's artifact design method, usable on any harness: classify the request, pick one look, write one self-contained HTML page that is responsive, themable, accessible and robust. Includes technical starter code, diagram rules, fallback style cards, harness install notes, and a worked sample report. |
| [ai-guided-form-ui](ai-guided-form-ui/SKILL.md) | Multi-step forms that feel like a guided AI session rather than a plain form or a chatbot. |

## Using a skill

- **Claude Code:** copy the folder to `~/.claude/skills/` (or `.claude/skills/` in a project).
- **Claude apps:** zip the folder and upload it as a custom skill.
- **Other harnesses** (Codex, Cursor, Copilot, Windsurf, Gemini CLI, Aider…): see [claude-design/references/harness-notes.md](claude-design/references/harness-notes.md) for where to put the instructions.
