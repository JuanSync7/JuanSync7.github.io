# Working in this repo

The source of juansync.dev. This file is the way in for any coding agent (Codex, Antigravity, Claude Code and others).
The rules have one owner, [CLAUDE.md](CLAUDE.md): read the parts of it that cover your change before the first edit. It
is long, so find them by heading.

## Before you start: open the playbook for the work

Before the first edit, open the one page that matches the request and follow it. Do this for small requests too, and
say in your answer which page you used.

| The request is to | Open first |
|---|---|
| change how a page, section, component or motion looks | `.claude/skills/site-taste/SKILL.md` |
| add, change or remove a colour, size, font or other token | `.claude/skills/design-system/SKILL.md` |
| change a shared component's or page template's parts or sizes | `.claude/skills/blueprint/SKILL.md` |
| make or change a drawing, cover, hero or animated figure | `.claude/skills/figure/SKILL.md` |
| draw a 3D line scene, or cover a post | `.claude/skills/hidden-line/SKILL.md` |
| build anything in LEGO | `.claude/skills/lego/SKILL.md` |
| make a slide icon | `.claude/skills/slide-icons/SKILL.md` |
| do other visual work, or judge speed | `.claude/skills/web-design-agent/SKILL.md`, which lists the rest |
| write or edit a post, article or lesson | "Writing posts" or "Writing lessons" in `CLAUDE.md`; the rules are in the private vault, so say so if you cannot reach it |

If a page cannot be read, say so and carry on.

## The gate

From `astro/`: `npm ci`, then `npm run check` and `npm run build`. Most skills, and the code each sync script names, are
copies from the vault or `frontend-kit`: change the source and sync, never the copy ("Playbooks and agents" in
`CLAUDE.md`).
