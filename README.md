# unslopify

An agent skill that makes AI-built interfaces look designed, not generated.

It works with any agent that reads `SKILL.md` folders (Pi, Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Amp and others). For agents without skill support, paste `skills/unslopify/RULES.md` into their instructions file.

## What's inside

```
skills/unslopify/
├── SKILL.md                 workflow, defaults to override, gotchas
├── RULES.md                 short always-on version for AGENTS.md / CLAUDE.md / Cursor rules
├── references/
│   ├── tells.md             catalogue of AI design tells: looks like, fix, fine when
│   ├── craft.md             detail rules with numbers (spacing, type, color, motion, ...)
│   ├── copy.md              UI writing, hype words, sample data, empty/error messages
│   ├── direction.md         picking a direction, references, DESIGN.md, prompt words
│   ├── states.md            every state to design, and component stress tests
│   └── review.md            audit procedure, fresh-eyes reviewer prompt, report format
├── scripts/
│   ├── slop-scan.mjs        static scanner for tells (no dependencies)
│   └── shoot.mjs            screenshots at 1440/768/390, measured render checks and icon-alignment zoom sheets (Playwright)
└── assets/
    └── DESIGN.template.md   template for a project's design direction
```

## Install

With the [skills CLI](https://github.com/vercel-labs/skills):

```bash
npx skills add ritvij14/unslopify          # into the current project
npx skills add ritvij14/unslopify -g       # for all projects
```

Or clone it and symlink the skill folder into the skills folder your agent reads:

```bash
git clone https://github.com/ritvij14/unslopify.git ~/unslopify
ln -s ~/unslopify/skills/unslopify ~/.agents/skills/unslopify    # Pi, Codex, Cursor, Gemini CLI, OpenCode, Amp ...
ln -s ~/unslopify/skills/unslopify ~/.claude/skills/unslopify    # Claude Code
```

With the symlink, `git pull` updates every agent at once. Per project instead: put it in `.agents/skills/unslopify` or `.claude/skills/unslopify`.

`shoot.mjs` needs Playwright. Install it once into a shared cache:

```bash
npm i --prefix ~/.cache/unslopify playwright
npx --prefix ~/.cache/unslopify playwright install chromium
```

## Use

The skill triggers on its own for UI work. You can also call it directly:

- "Build the settings page, unslopify it."
- "This landing page looks AI-made. Unslop it."
- "Review this dashboard for slop. Don't change anything."

Run the scripts by hand:

```bash
node skills/unslopify/scripts/slop-scan.mjs src/
node skills/unslopify/scripts/shoot.mjs http://localhost:3000 --dark
```

## Sources

Built from a set of bookmarked posts on un-slopping AI design, plus:

- birep, "LLM UI Smells and How to Avoid Them" (gist, public domain)
- Anthropic, frontend-design skill, and "Lessons from Building Claude Code: How We Use Skills"
- pbakaus/impeccable, heydamir/unslop, nutlope/hallmark, Leonxlnx/taste-skill
- Vercel Web Interface Guidelines; Emil Kowalski's design-engineering and animation notes; Jakub Krehel, "Details that make interfaces feel better"
- Kesai, "30 tells of AI-generated UI"; Carlo D'Agnolo, "30 AI Design Slop Indicators"
- Malte Kosub, "The Counterintuitive Design Rule for Winning in AI" (80–90% convention)
- Vineer Pasam's design-vocabulary cards (precise words instead of vague prompts)
