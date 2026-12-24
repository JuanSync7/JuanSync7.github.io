# Pen and ink

The lab's pen-and-ink plate, `lab-pen-and-ink`: the pen-and-ink playbook's worked graphics card, drawn in
2:1 isometric and shaded only by hatching, in both themes. It is a baked figure like the library's
(CLAUDE.md, Figures rule 7): every colour comes from the `--pp-art-*` tokens (`tokens.py` reads
`src/styles/tokens/paper.css`), `plate.py` writes its manifest into `src/figures/plates/`, the lab shows it
with `<FigurePlate>`, and `npm run figures:audit` checks it.

The kernel, its check and the worked card are synced from the experience vault's `Playbooks/pen_and_ink`
(`npm run pen-and-ink:sync -- <vault>`, `--check` compares); its skill is synced into
`.claude/skills/pen-and-ink/`. `tokens.py`, `plate.py`, `brief.json` and `build.sh` are the site's own.

`npm run pen-and-ink` draws the card in each theme's palette, runs `checks/check_ink.py` on both drawings with
that palette, and writes the 1x and 2x WebP into `public/lab/` and the manifest. It needs Python 3, Pillow and
`rsvg-convert`; CI never runs it, because the plate is committed. When a token the plate names changes, the
audit fails it as stale: run `npm run pen-and-ink`.
