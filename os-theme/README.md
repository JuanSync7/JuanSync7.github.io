# Juansync for Linux

The juansync.dev design system, made into a theme for an Ubuntu desktop, its terminal and VS Code.
Every colour, font and size here comes from the site's tokens in `astro/src/styles/tokens/`; nothing is
picked by hand. Change a token there and run `node os-theme/generate.mjs`, and every file below follows.

## Install

```bash
git clone https://github.com/JuanSync7/JuanSync7.github.io.git
cd JuanSync7.github.io/os-theme
./install.sh                 # everything that applies to this machine
```

Then open a new terminal. Other ways to run it:

| Command | What it does |
| --- | --- |
| `./install.sh --shell-only` | Only the terminal parts, for a server, a container or SSH. |
| `./install.sh --apt` | Also installs `bat`, Pygments, smartmontools and JetBrains Mono with apt (asks for sudo). |
| `./install.sh --dry-run` | Lists what it would change, and changes nothing. |
| `./install.sh --uninstall` | Removes the shell line, profiles, desktop settings and files. It puts the old settings back. |
| `--no-fonts`, `--no-desktop`, `--no-terminal`, `--no-vscode` | Leaves that part out. |

The kit is copied to `~/.local/share/juansync`, and `~/.bashrc` gets one line that loads it. Without
`--apt`, nothing needs root. Each setting it changes is saved first. Run it again to update.

To use the kit without installing it, run `source os-theme/shell/juansync.sh` in a bash shell.

## What you get

| Part | Where it comes from in the design system |
| --- | --- |
| **Palette.** Night is the gunmetal code window (`--pp-term-ground #0f1216`). Day is the notepad's punched strip (`--pp-strip #ece2cd`): the code window's cream read as white filling a screen. | The paper system (`tokens/paper.css`) and the terminal dots (`--nt-term-*`). |
| **The 16 ANSI colours.** Red, amber and green are the macOS window dots. Blue is the second accent, cyan is `--cp-eda` and magenta is `--lofi-accent`. | On the cream ground, each is darkened until it reads at WCAG AA (4.5:1). The generator measures every text colour in both themes, and the cursor at 3:1, so the day cursor is a slightly deeper orange than the signal. |
| **Syntax roles.** Keywords are the signal orange. Function calls are the second accent. Strings are green, numbers amber and types cyan. Comments are the muted ink, in italics. | The site has one orange accent and one blue "sliver" (the 60/30/10 rule). |
| **Fonts.** JetBrains Mono for code. Manrope for the interface. | `--pp-mono` and `--pp-sans`. |
| **Size.** 12 pt in the terminal and 16 px in VS Code. | `--nt-fs-body` is 16 px, which is 12 pt at 96 dpi. |
| **Markdown headings.** The title (h1) is 42 px, h2 is 24 px, h3 is 19 px and the body is 16 px. | The reading scale of a post or field guide (`PostPage`, `night-prose.css`). |
| **The startup window.** It has a macOS-style title bar with the three dots, SJ in figlet's ANSI Shadow lettering (solid blocks with a box-drawn shadow; the S in strong ink, the J in the signal), and a few facts about the machine. | "If there is code, it goes in a macOS-style terminal window." |
| **The logo and wallpapers.** The site's SJ block mark (`ui/MonogramBlock.astro`): each net a solid bar pushed back up and to the right, the S face in the hero's gloss, the J in the exact signal with the signal's shadow on its side, two ties and two pins. The theme imports its geometry and paint order from `astro/src/lib/mark/sj.ts`, the module the site renders, so it cannot drift. The pins are vias: holes drilled through the block, front face to back, built like the ties (one flat colour), the ring on the face and the bore open so the ground shows through. `astro/src/lib/mark/hidden.ts` works out which stretch of each wall shows and the order they are painted in, so the flat drawing hides what the solid would; it was checked against the mark built as real solids and rendered in Blender. The wallpapers are the site's notepad page (punched strip, holes and orange margin line) with one of the site's blueprint sheets laid on it right of the margin, about three quarters of the screen (`astro/src/blueprints/sheet.ts`): trimmed sheet, framed zones 1 to 8 and A to F, centring marks and a title block, lettered in the site's ISO 3098 lettering. Its main view is the site's lab drawing (`figures/lab-room.ts`), its hidden lines removed by the site's own kit; the mark is detail A. `node gen/bake.mjs` lays the lab and the lettering's pen strokes flat in `share/lab.json` and `share/lettering.json`, so the wallpaper needs no font (run it after either changes, with `npm ci` done in `astro/`). On Ubuntu the folders turn orange too: the installer sets the Yaru icon theme, since Ubuntu colours folders by icon theme, not by the accent. | `--pp-gloss-0`, `--pp-gloss-1`, `--pp-signal`, `--pp-signal-shadow`, `--pp-outline`, `--pp-ink-muted`, `--pp-ground`, in each theme; the sheet by night in the blueprint sheet's `--nt-ground` and `--nt-ink-2`, by day on a card's `--pp-face` in `--pp-art-ink`; the page around it `--pp-ground`; the lab's lines in the figure's tiers mixed onto that ground, its curve in the signal (R-COL-2: no tinted orange). |

## In the terminal

| Command | What it does |
| --- | --- |
| `cat FILE` | Shows the file in colour by its language. A `.md` file is rendered. In a pipe, with flags or with stdin, it is plain `cat`. |
| `md FILE` | Renders Markdown at the site's scale. Each heading has its weight and rule, and code fences show in a macOS-style window, highlighted. On kitty 0.40+, the title and h2 are also drawn larger. |
| `hl FILE` | Highlights a file, or stdin, at any colour depth. `--lang` names the language. |
| `js` | Lists the commands. `js banner`, `js report`, `js health`, `js theme night\|day\|auto`, `js colours`, `js doctor`. |

`ls`, `grep`, `man` (through `less`), `gcc` and `diff` use the palette too. eza gets it as well
(`EZA_COLORS`): in a long listing, read is amber, write red and execute green, sizes are in strong ink,
other owners amber, and git changes green, amber and red. If you alias `ls` yourself (to eza, say), the
kit keeps your alias. The prompt shows the path in strong ink, the full git branch in the second accent,
and an orange `❯`. The arrow turns red and shows the exit code when a command fails. A prompt tool
started in `~/.bashrc` (Starship, Oh My Posh and the like) draws over it: the installer and `js doctor`
say so, and `JS_PROMPT=0` keeps yours.

## Claude Code

The installer points Claude Code's status line (`statusLine` in `~/.claude/settings.json`) at
`bin/js-claude-status`, keeping the one you had in `~/.local/state/juansync/claude-statusline.json`;
`--uninstall` puts it back and `--no-claude` (or `JS_CLAUDE_STATUS=0`) leaves it alone.

```
● opus-5-5 │ ━━━━────── 37% 149k/403k compact │ 7d 5% ↻ 5d19h │ up 1h4m │ os-theme/ main*? PR #171 ✓ │ +1007 −149
```

The model is in the signal orange. Context counts to auto-compact, as Claude Code does, and names the
point it counts to. The 5-hour and 7-day limits (a plan may report only one) show the time left until they
reset; these and the context bar are green, amber from 60% and red from 85%. Then the folder (when it is not
the project's root), the branch in the second accent as the prompt has it, its pull request and checks (from
`gh`, cached two minutes and fetched in the background), and the lines the session added and removed.
A Python virtualenv shows when one is active. Labels are in the muted ink.
It detects the theme on every redraw, so it follows a light/dark switch at once. For Claude Code's own
text, pick a "(ANSI colors only)" theme in `/theme`: Claude Code then draws in the terminal's 16
colours, which are the Juansync ones.

## Fallbacks

| When | What happens |
| --- | --- |
| No 24-bit colour | It uses the nearest xterm-256 colour. With only 16 colours it uses the ANSI slots, which match once a Juansync profile is installed. With `NO_COLOR` or `TERM=dumb` it prints no colour. |
| Not UTF-8, or the Linux console | It draws ASCII frames (`+-|`, `o o o`) The lettering is ASCII anyway. |
| Fonts missing | The installer tries to download them, then apt (`--apt`). The stack then falls back to Ubuntu Mono or DejaVu Sans Mono, and Ubuntu or Cantarell. |
| No `bat` (Ubuntu names it `batcat`, and either name works) | It uses Pygments in the same palette. Without Pygments it uses a small awk highlighter, and failing that, plain text. |
| Text sizing | Larger headings need kitty 0.40 or later, which is checked, not guessed. Anywhere else, size shows as weight and rules. |
| Claude Code status line | ASCII glyphs (`o`, `=====---`, `|`) without UTF-8, plain text with `NO_COLOR`, one plain word without `jq`; a field Claude Code does not send is left out, never shown empty. |
| A setting not set | Every setting has its default in `share/defaults.sh`; your `config.sh` or the environment only overrides. |
| Detection is wrong | Set `JS_COLOR_DEPTH`, `JS_THEME` or `JS_ASCII` in `~/.config/juansync/config.sh`. `js doctor` shows what it found. |

## Settings

Every setting the kit reads is in `share/defaults.sh`, with its default and a comment. That covers
thresholds, timeouts, benchmark sizes, the hosts the network check uses, font sizes and the font
download address. Set any of them in `~/.config/juansync/config.sh` (`config.example.sh` shows a
few), or in the environment, and that value wins.

## Health checks

| Run | Time | What it checks |
| --- | --- | --- |
| **The daily report** | Under a second | It runs by itself in the first terminal you open each day. If two terminals open at once, a lock lets only one run it. It checks CPU load and how busy the CPU is, memory, swap, every real disk and its inodes, the hottest sensor, the GPU (`nvidia-smi`), battery health, failed systemd units, pending and security updates, whether a reboot is needed, errors logged since boot, the heaviest processes, the network, and how long since the last full check. Each check that can hang has a timeout. |
| **The full check** (`js health`) | A few minutes | Everything in the daily report, plus CPU and memory benchmarks, disk write and read speed, SMART and NVMe wear (through `sudo -n` only, so it never prompts), the largest folders and files in `~`, caches, journal, Docker, broken links, apt, snap, flatpak and firmware updates, autoremovable packages, kernels, OOM kills, top errors, failed SSH logins, latency, DNS, download speed, listening ports, clock sync and the firewall. |

Reports are saved as plain text in `~/.local/state/juansync/reports/` for `JS_REPORT_KEEP_DAYS`
days. A tool that does not answer within its timeout (`JS_T_*`) shows as a warning, not a gap.
`js-health` exits 0 when the verdict is all clear or worth a look, 1 when something needs attention,
and 2 on a wrong option. To add your own checks, put `NAME.daily.sh` or `NAME.full.sh` in
`~/.config/juansync/checks.d/`. `examples/checks.d.example.sh` shows the functions they use. A crit
from one of your checks counts in the verdict.

## VS Code

`vscode/juansync-theme` is the same theme as a VS Code extension. It has Juansync Night and Day,
the terminal's ANSI colours, the syntax roles, and a Markdown preview stylesheet with headings at
the site's scale. The installer packs it as a `.vsix` and installs it with `code
--install-extension`. It then merges `vscode/settings.json` into your settings, keeping a backup.
If your `settings.json` has comments, copy the settings over by hand.

## Changing it

- **Tests.** `bash os-theme/test/run.sh` runs the tests, and so does `npm run check` in `astro/`
  (as `os-theme:check`). Each test runs in its own temporary home folder. They cover:
  - the generator and contrast;
  - that no setting is typed outside `defaults.sh`;
  - that every colour is a palette colour and the logo orange is the exact signal;
  - colour and glyph detection;
  - each highlighter fallback, with empty input;
  - Markdown;
  - the banner's widths;
  - the daily report's once-a-day lock and exit codes, and a tool that hangs;
  - install, reinstall, uninstall and dry run.

- **Colours, fonts and sizes.** Change the token in `astro/src/styles/tokens/`, then run
  `node os-theme/generate.mjs`. `--check` fails when a generated file is out of date, or when a text
  colour drops under 4.5:1.
- **Generated files.** These are `shell/palette.sh`, `share/palette.json`, `themes/`, `vscode/` and
  `desktop/`. Never edit them by hand.
- **Hand-written files.** These are `shell/*.sh` (apart from the palette), `bin/`, `share/*.awk`,
  `share/hl.py`, `share/health/` and `install.sh`.
