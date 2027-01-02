#!/usr/bin/env bash
# os-theme tests: run from anywhere; `npm run os-theme:check` in astro/ runs it inside `npm run check`.
# Each test runs in its own HOME under a temporary root, so nothing touches the real account.
# Exit 0 when every test passes, 1 when one fails, 2 when the tests could not run.
set -u
HERE=$(cd "$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")/.." && pwd)
# The tests count characters, not bytes, whatever locale the caller has.
export LC_ALL=C.UTF-8
command -v node >/dev/null || { echo 'os-theme tests: node is needed (exit 2, could not run)'; exit 2; }
ROOT=$(mktemp -d "${TMPDIR:-/tmp}/os-theme-test.XXXXXX") || exit 2
trap 'rm -rf "$ROOT"' EXIT
# shellcheck source=../share/defaults.sh
[[ -r $HERE/share/defaults.sh ]] && . "$HERE/share/defaults.sh"

pass=0 fail=0 failed=()
ok() { pass=$((pass + 1)); printf '  ok    %s\n' "$1"; }
no() { fail=$((fail + 1)); failed+=("$1"); printf '  FAIL  %s\n        %s\n' "$1" "$2"; }
# check NAME CONDITION-COMMAND... : passes when the command exits 0
check() { local n=$1; shift; if "$@"; then ok "$n"; else no "$n" "$*"; fi; }
newhome() { local h; h=$(mktemp -d "$ROOT/home.XXXXXX"); touch "$h/.bashrc"; echo "$h"; }
strip() { sed -E $'s/\e\\[[0-9;]*m//g'; }
# A clean environment: no colour hints from the machine running the tests.
clean() { env -i PATH="$PATH" HOME="$1" TERM=xterm-256color LANG=C.UTF-8 "${@:2}"; }

echo 'generator'
check 'generated files match the tokens and every text colour meets AA' node "$HERE/generate.mjs" --check

cursors() { # every theme file's cursor is the palette's, and it can be seen on the ground (3:1)
  node --input-type=module -e '
    import { readFileSync } from "node:fs";
    const [here, plant] = process.argv.slice(1);
    const { contrast } = await import(`${here}/gen/palette.mjs`);
    const p = JSON.parse(readFileSync(`${here}/share/palette.json`, "utf8"));
    let bad = 0;
    for (const [name, Name] of [["day", "Day"], ["night", "Night"]]) {
      const files = [`themes/kitty/juansync-${name}.conf`, `themes/alacritty/juansync-${name}.toml`, "themes/ptyxis/juansync.palette",
        `themes/wezterm/Juansync ${Name}.toml`, `themes/bat/Juansync ${Name}.tmTheme`, `vscode/juansync-theme/themes/juansync-${name}-color-theme.json`];
      const want = plant || p[name].cursor;
      for (const f of files) {
        let s = readFileSync(`${here}/${f}`, "utf8");
        if (f.includes("ptyxis")) s = s.split("[Dark]")[name === "day" ? 0 : 1];
        const got = [...s.matchAll(/(?:^cursor +|^cursor = "|cursor_bg = "|cursor_border = "|^Cursor=|Cursor\.foreground": "|<key>caret<\/key><string>)(#[0-9a-f]{6})/gm)].map((m) => m[1]);
        if (!got.length || got.some((h) => h !== want)) { console.log(`${f}: cursor ${got} is not ${want}`); bad = 1; }
      }
      if (contrast(want, p[name].bg) < 3) { console.log(`${name}: cursor ${want} is ${contrast(want, p[name].bg).toFixed(2)}:1`); bad = 1; }
    }
    process.exit(bad);' "$HERE" "$@"
}
check 'the cursor can be seen in every theme file (3:1)' cursors
raw_cursor() { cursors '#f04a0e' | grep -q '^day: cursor #f04a0e is 2\.8[0-9]:1'; }
check 'the site orange as the day cursor is refused' raw_cursor

links() { # a VS Code link reads at AA on every ground it is set on, at rest and while hovered or pressed
  node --input-type=module -e '
    import { readFileSync } from "node:fs";
    const [here, plant] = process.argv.slice(1);
    const { contrast } = await import(`${here}/gen/palette.mjs`);
    let bad = 0;
    for (const name of ["day", "night"]) {
      const c = JSON.parse(readFileSync(`${here}/vscode/juansync-theme/themes/juansync-${name}-color-theme.json`, "utf8")).colors;
      if (plant) c["textLink.activeForeground"] = plant;
      for (const link of ["textLink.foreground", "textLink.activeForeground"])
        for (const ground of ["editor.background", "editorWidget.background", "sideBar.background"]) {
          const r = contrast(c[link], c[ground]);
          if (!(r >= 4.5)) { console.log(`${name}: ${link} ${c[link]} on ${ground} is ${r.toFixed(2)}:1`); bad = 1; }
        }
    }
    process.exit(bad);' "$HERE" "$@"
}
check 'VS Code links read at AA, at rest and pressed' links
raw_link() { links '#f04a0e' | grep -q '^day: textLink.activeForeground #f04a0e on editor.background is 2\.8[0-9]:1'; }
check 'the site orange as the day link is refused' raw_link

buttons() { # the words on a VS Code button read at AA, at rest and hovered, and hovering changes the fill
  node --input-type=module -e '
    import { readFileSync } from "node:fs";
    const [here, plant] = process.argv.slice(1);
    const { contrast } = await import(`${here}/gen/palette.mjs`);
    let bad = 0;
    for (const name of ["day", "night"]) {
      const c = JSON.parse(readFileSync(`${here}/vscode/juansync-theme/themes/juansync-${name}-color-theme.json`, "utf8")).colors;
      if (plant) c["button.hoverBackground"] = plant === "same" ? c["button.background"] : plant;
      for (const fill of ["button.background", "button.hoverBackground"]) {
        const r = contrast(c["button.foreground"], c[fill]);
        if (!(r >= 4.5)) { console.log(`${name}: words on ${fill} ${c[fill]} are ${r.toFixed(2)}:1`); bad = 1; }
      }
      if (c["button.hoverBackground"] === c["button.background"]) { console.log(`${name}: hovering changes nothing`); bad = 1; }
    }
    process.exit(bad);' "$HERE" "$@"
}
check 'VS Code button words read at AA, at rest and hovered' buttons
dark_hover() { buttons '#a8340c' | grep -q '^day: words on button.hoverBackground #a8340c are 2\.9[0-9]:1'; }
check 'the dark orange under hovered button words is refused' dark_hover
still_hover() { buttons same | grep -q '^day: hovering changes nothing'; }
check 'a button that does not change when hovered is refused' still_hover

echo 'values live in one config file (R-CODE-3)'
literals() {
  grep -rnE '1\.1\.1\.1|example\.com|speed\.cloudflare\.com|github\.com/google/fonts|count=16384|-mmin \+10|-mtime \+60' \
    "$HERE/bin" "$HERE/shell" "$HERE/share/health" "$HERE/install.sh" | grep -v defaults.sh
}
no_literals() { ! literals; }
check 'no host, URL, size or age typed outside share/defaults.sh' no_literals
check 'defaults.sh sets every setting the health checks read' bash -c "
  . '$HERE/share/defaults.sh'
  for v in JS_PING_HOST JS_DNS_NAME JS_SPEED_URL JS_BENCH_CPU_MIB JS_BENCH_MEM_MIB JS_BENCH_DISK_MIB \
    JS_BENCH_MIN_FREE_GIB JS_REPORT_KEEP_DAYS JS_LOCK_STALE_MIN JS_FONT_URL JS_TERMINAL_PT JS_WARN_DISK; do
    [[ -n \${!v-} ]] || { echo missing \$v; exit 1; }
  done"

echo 'colours (R-COL-2, R-COL-4)'
allowed=$(node -e '
  const p = require(process.argv[1]); const s = new Set();
  for (const t of [p.night, p.day]) for (const [k, v] of Object.entries(t)) {
    if (typeof v === "string") s.add(v.toLowerCase());
    if (Array.isArray(v)) v.forEach((h) => s.add(h.toLowerCase()));
    if (v && typeof v === "object" && !Array.isArray(v)) Object.values(v).forEach((h) => typeof h === "string" && s.add(h.toLowerCase()));
  }
  console.log([...s].join(" "));' "$HERE/share/palette.json")
only_palette() { # every #rrggbb in the files is a palette colour (alpha suffixes allowed)
  local h
  for h in $(grep -ohiE '#[0-9a-f]{6}' "$@" | tr 'A-F' 'a-f' | sort -u); do
    [[ " $allowed " == *" $h "* ]] || { echo "not in the palette: $h"; return 1; }
  done
}
check 'VS Code themes use palette colours only' only_palette "$HERE"/vscode/juansync-theme/themes/*.json
signal_only() { # orange in the logo is the signal or its shadow, never a tint
  local th=$1 f=$2 fills
  fills=$(grep -oE '(fill|stroke)="#[0-9a-f]{6}"' "$f" | sort -u | cut -d'"' -f2)
  local sig shade
  sig=$(node -e "console.log(require('$HERE/share/palette.json').$th.signalFill)")
  shade=$(node -e "console.log(require('$HERE/share/palette.json').$th.signalShade)")
  for h in $fills; do
    [[ $h == "$sig" || $h == "$shade" ]] && continue
    # a non-orange fill (ground, strip, holes) is fine; an orange that is not the signal is not
    local r=$((16#${h:1:2})) g=$((16#${h:3:2})) b=$((16#${h:5:2}))
    ((r > 200 && g > 60 && g < 200 && b < 140)) && { echo "tinted orange $h in $f"; return 1; }
  done
  return 0
}
check 'logo orange is the exact signal' signal_only night "$HERE/desktop/juansync-logo.svg"
check 'night wallpaper orange is the exact signal' signal_only night "$HERE/desktop/wallpaper-night.svg"
check 'day wallpaper orange is the exact signal' signal_only day "$HERE/desktop/wallpaper-day.svg"

echo 'detection'
depth() { # depth EXPECTED ENV...
  local want=$1 got
  shift
  got=$(env -i PATH="$PATH" HOME="$ROOT" "$@" bash -c ". '$HERE/shell/color.sh'; _js_depth")
  [[ $got == "$want" ]] || { echo "want $want got $got for $*"; return 1; }
}
check 'NO_COLOR turns colour off' depth 0 TERM=xterm-256color COLORTERM=truecolor NO_COLOR=1
check 'TERM=dumb turns colour off' depth 0 TERM=dumb
check 'COLORTERM=truecolor gives 24-bit' depth 24 TERM=xterm-256color COLORTERM=truecolor
check 'a 256-colour TERM gives 256' depth 256 TERM=xterm-256color
check 'an 8-colour TERM gives 16' depth 16 TERM=xterm
check 'JS_COLOR_DEPTH overrides' depth 16 TERM=xterm-256color COLORTERM=truecolor JS_COLOR_DEPTH=16
check 'an old VTE without truecolor gives 256' depth 256 TERM=xterm-256color VTE_VERSION=3405
uni() {
  local want=$1 got
  shift
  got=$(env -i PATH="$PATH" "$@" bash -c ". '$HERE/shell/color.sh'; _js_unicode")
  [[ $got == "$want" ]] || { echo "want $want got $got for $*"; return 1; }
}
check 'a UTF-8 locale gives Unicode' uni 1 LANG=en_US.UTF-8 TERM=xterm
check 'the C locale gives ASCII' uni 0 LANG=C TERM=xterm
check 'the Linux console gives ASCII' uni 0 LANG=en_US.UTF-8 TERM=linux

theme_with() { # theme_with PTYXIS-STYLE GNOME-SCHEME: what auto picks inside Ptyxis, via a stand-in dconf
  local bin; bin=$(mktemp -d "$ROOT/bin.XXXXXX")
  printf '#!/bin/sh\ncase $2 in *Ptyxis*) echo "%s" ;; *) echo "%s" ;; esac\n' "'$1'" "'$2'" >"$bin/dconf"
  chmod +x "$bin/dconf"
  env -i PATH="$bin:$PATH" HOME="$ROOT" DISPLAY=:0 PTYXIS_VERSION=50 JS_THEME=auto bash -c ". '$HERE/shell/color.sh'; _js_theme"
}
check "Ptyxis's light style wins over a dark desktop" test "$(theme_with light prefer-dark)" = day
check "Ptyxis's dark style wins over a light desktop" test "$(theme_with dark prefer-light)" = night
check 'Ptyxis following the system follows the desktop' test "$(theme_with system prefer-light)" = day

echo 'highlighting'
H=$(newhome)
printf 'if x then\n  return "s" # c\nfi\n' >"$ROOT/a.sh"
: >"$ROOT/empty.txt"
check 'no colour: output is the input, byte for byte' bash -c \
  "cmp <(env -i TERM=xterm-256color PATH='$PATH' HOME='$H' JS_COLOR_DEPTH=0 '$HERE/bin/js-hl' --color '$ROOT/a.sh') '$ROOT/a.sh'"
check 'built-in highlighter colours a keyword' bash -c \
  "env -i TERM=xterm-256color PATH='$PATH' HOME='$H' COLORTERM=truecolor JS_HL_ENGINE=awk '$HERE/bin/js-hl' --color '$ROOT/a.sh' | grep -q $'\e\\[38;2;[0-9;]*mif'"
check 'built-in highlighter keeps the text' bash -c \
  "cmp <(env -i TERM=xterm-256color PATH='$PATH' HOME='$H' COLORTERM=truecolor JS_HL_ENGINE=awk '$HERE/bin/js-hl' --color '$ROOT/a.sh' | sed -E \$'s/\\e\\\\[[0-9;]*m//g') '$ROOT/a.sh'"
check 'an empty file prints nothing and exits 0' bash -c \
  "[[ -z \$(env -i TERM=xterm-256color PATH='$PATH' HOME='$H' COLORTERM=truecolor JS_HL_ENGINE=awk '$HERE/bin/js-hl' --color '$ROOT/empty.txt') ]]"
check 'stdin is highlighted' bash -c \
  "printf 'return 1\n' | env -i TERM=xterm-256color PATH='$PATH' HOME='$H' COLORTERM=truecolor JS_HL_ENGINE=awk '$HERE/bin/js-hl' --color | grep -q return"

echo 'markdown'
cat >"$ROOT/a.md" <<'EOF'
# Title

Body with `code`.

## Second

```mermaid
graph TD
```

```bash
if true; then echo hi; fi
```
EOF
md() { env -i TERM=xterm-256color PATH="$PATH" HOME="$H" COLORTERM=truecolor LANG=C.UTF-8 COLUMNS=80 JS_MD_FORCE=1 JS_MD_PAGER=0 JS_HL_ENGINE=awk "$@"; }
out=$(md "$HERE/bin/js-md" "$ROOT/a.md" | strip)
check 'h1 is printed with its heavy rule' grep -qE '^  Title$' <<<"$out"
check 'h1 rule runs the measure, less the indent' grep -q '━\{76\}' <<<"$out"
check 'a fence opens a window with its language' grep -q 'bash ─╮' <<<"$out"
check 'an unknown language still prints its code' grep -q 'graph TD' <<<"$out"
check 'code inside a fence is kept' grep -q 'echo hi' <<<"$out"
check 'an empty Markdown file prints nothing' bash -c "[[ -z \$(env -i TERM=xterm-256color PATH='$PATH' HOME='$H' COLORTERM=truecolor JS_MD_FORCE=1 JS_MD_PAGER=0 '$HERE/bin/js-md' '$ROOT/empty.txt' | tr -d '\n') ]]"
check 'not a terminal: plain cat' bash -c "cmp <(env -i TERM=xterm-256color PATH='$PATH' HOME='$H' COLORTERM=truecolor '$HERE/bin/js-md' '$ROOT/a.md') '$ROOT/a.md'"

echo 'banner'
width_ok() { # every line of the window has one width, and it fits the terminal
  local cols=$1 line n=0 w=''
  while IFS= read -r line; do
    n=$((n + 1))
    w=${w:-${#line}}
    ((${#line} == w)) || { echo "line $n is ${#line} wide, line 1 is $w"; return 1; }
    ((${#line} < cols)) || { echo "line $n is ${#line} wide in $cols columns"; return 1; }
  done < <(env -i TERM=xterm-256color PATH="$PATH" HOME="$H" COLORTERM=truecolor LANG=C.UTF-8 COLUMNS="$cols" bash -c \
    ". '$HERE/share/standalone.sh'; . '$HERE/shell/banner.sh'; js_banner" | strip)
  ((n > 1))
}
check 'the window is one width and fits 120 columns' width_ok 120
check 'the window is one width and fits 70 columns' width_ok 70
check 'the window is one width and fits 64 columns' width_ok 64
check 'a narrow terminal gets one line' bash -c "[[ \$(env -i TERM=xterm-256color PATH='$PATH' HOME='$H' COLORTERM=truecolor LANG=C.UTF-8 COLUMNS=50 bash -c \". '$HERE/share/standalone.sh'; . '$HERE/shell/banner.sh'; js_banner\" | wc -l) == 1 ]]"
check 'ASCII mode prints ASCII only' bash -c "! env -i PATH='$PATH' HOME='$H' LANG=C COLUMNS=90 TERM=xterm bash -c \". '$HERE/share/standalone.sh'; . '$HERE/shell/banner.sh'; js_banner\" | sed -E \$'s/\\e\\\\[[0-9;]*m//g' | LC_ALL=C grep -q '[^ -~]'"

echo 'health'
H=$(newhome)
hl() { clean "$H" JS_COLOR_DEPTH=0 "$HERE/bin/js-health" "$@"; }
daily_in_time() { # exit 124 is timeout's; any other code is the report's verdict
  timeout "$JS_DAILY_TIMEOUT" env -i PATH="$PATH" HOME="$H" TERM=xterm-256color "$HERE/bin/js-health" --daily >/dev/null
  [[ $? != 124 ]]
}
check 'the daily report finishes within the daily timeout' daily_in_time
H=$(newhome)
first=$(hl --daily --if-due)
second=$(hl --daily --if-due)
check 'first terminal of the day runs it' grep -q 'Daily report' <<<"$first"
check 'the second terminal is silent' test -z "$second"
check 'the report is kept as plain text' bash -c "ls '$H'/.local/state/juansync/reports/daily-*.txt >/dev/null && ! grep -q $'\e' '$H'/.local/state/juansync/reports/daily-*.txt"
H=$(newhome)
mkdir -p "$H/.local/state/juansync/daily.lock"
check 'a held lock makes a second run leave quietly' bash -c "[[ -z \$(env -i TERM=xterm-256color PATH='$PATH' HOME='$H' JS_COLOR_DEPTH=0 '$HERE/bin/js-health' --daily --if-due) ]]"
touch -d '1 hour ago' "$H/.local/state/juansync/daily.lock"
hl --daily --if-due >/dev/null
check 'a stale lock from a killed run is cleared' test ! -d "$H/.local/state/juansync/daily.lock"
H=$(newhome)
mkdir -p "$H/.config/juansync/checks.d"
echo "js_row crit planted 'a planted failure'" >"$H/.config/juansync/checks.d/planted.daily.sh"
hl --daily >"$ROOT/planted.out"
rc=$?
check 'a crit from your own check reaches the verdict' grep -q 'needs attention' "$ROOT/planted.out"
check 'a crit makes js-health exit 1' test "$rc" = 1
H=$(newhome)
mkdir -p "$ROOT/stub"
printf '#!/bin/sh\nsleep 30\n' >"$ROOT/stub/journalctl"
chmod +x "$ROOT/stub/journalctl"
check 'a journal that does not answer is reported, not skipped' bash -c \
  "env -i PATH='$ROOT/stub:$PATH' HOME='$H' JS_COLOR_DEPTH=0 '$HERE/bin/js-health' --daily | grep -E '^  ! errors .*(did not answer|not readable)'"
for tool in systemctl nvidia-smi; do
  rm -f "$ROOT/stub/"*
  printf '#!/bin/sh\nsleep 30\n' >"$ROOT/stub/$tool"
  chmod +x "$ROOT/stub/$tool"
  check "a $tool that does not answer is reported, not skipped" bash -c \
    "env -i PATH='$ROOT/stub:$PATH' HOME='$H' JS_COLOR_DEPTH=0 '$HERE/bin/js-health' --daily | grep -E 'did not answer'"
done
check 'a wrong option is a usage error (exit 2)' bash -c "env -i TERM=xterm-256color PATH='$PATH' HOME='$H' '$HERE/bin/js-health' --nope 2>/dev/null; [[ \$? == 2 ]]"

echo 'installer'
H=$(newhome)
inst() { clean "$H" "$HERE/install.sh" "$@" >/dev/null 2>&1; }
inst --shell-only
inst --shell-only
check 'two installs leave one block in .bashrc' test "$(grep -c '# >>> juansync >>>' "$H/.bashrc")" = 1
echo "JS_NAME='kept'" >"$H/.config/juansync/config.sh"
inst --shell-only
check 'a reinstall keeps your config' grep -q "JS_NAME='kept'" "$H/.config/juansync/config.sh"
check 'the installed shell loads in an interactive bash' bash -c \
  "env -i TERM=xterm-256color PATH='$PATH' HOME='$H' TERM=xterm-256color JS_BANNER=0 bash -ic 'type -t js' 2>/dev/null | grep -q function"
inst --uninstall
check 'uninstall removes the block' bash -c "! grep -q juansync '$H/.bashrc'"
check 'uninstall removes the kit' test ! -d "$H/.local/share/juansync"
H=$(newhome)
printf 'alias ls="eza --git"\neval "$(starship init bash)"\n' >"$H/.bashrc"
check 'the installer names a prompt tool that would hide the Juansync prompt' bash -c \
  "env -i PATH='$PATH' HOME='$H' TERM=xterm-256color '$HERE/install.sh' --shell-only 2>&1 | grep -q 'starts Starship on line 2'"
check 'an ls alias you set (eza) stays yours' bash -c \
  "env -i TERM=xterm-256color PATH='$PATH' HOME='$H' JS_BANNER=0 bash -ic 'alias ls' 2>/dev/null | grep -q eza"
check 'eza gets the palette for permissions, sizes and git' bash -c \
  "env -i TERM=xterm-256color COLORTERM=truecolor PATH='$PATH' HOME='$H' JS_BANNER=0 bash -ic 'echo \$EZA_COLORS' 2>/dev/null | grep -q 'ux=1;38;2;.*gm='"
sed -i 's/^eval/# eval/' "$H/.bashrc"
check 'a commented-out prompt tool is not reported' bash -c \
  "! env -i PATH='$PATH' HOME='$H' TERM=xterm-256color '$HERE/install.sh' --shell-only 2>&1 | grep -q 'draws over'"

echo 'prompt'
branch_of() { # branch_of HEAD-CONTENT: what the prompt shows
  local d; d=$(mktemp -d "$ROOT/repo.XXXXXX"); mkdir "$d/.git"; echo "$1" >"$d/.git/HEAD"
  (cd "$d" && bash -c ". '$HERE/shell/prompt.sh'; _js_git_branch")
}
check 'a branch with a slash shows in full' test "$(branch_of 'ref: refs/heads/claude/linux-theme')" = claude/linux-theme
check 'a plain branch shows as is' test "$(branch_of 'ref: refs/heads/main')" = main
check 'a detached HEAD shows the short hash' test "$(branch_of 3d3b3e9a1b2c3d4e5f60718293a4b5c6d7e8f901)" = 3d3b3e9

echo 'claude status line'
SJ='{"model":{"id":"claude-opus-5-5"},"context_window":{"used_percentage":90,"context_window_size":200000,"current_usage":{"input_tokens":180000,"output_tokens":2000}},"cost":{"total_duration_ms":125000}}'
cs() { clean "$H" "$@" "$HERE/bin/js-claude-status" <<<"$SJ"; }
starts() { [[ $1 == "$2"* ]]; } # the python segment after it depends on the machine
check 'plain: model, bar, percent, tokens, uptime' starts "$(cs NO_COLOR=1)" '● opus-5-5 │ ━━━━━━━━━─ 90% 180k/200k │ up 2m'
check 'the C locale draws it in ASCII' starts "$(cs NO_COLOR=1 LANG=C)" 'o opus-5-5 | =========- 90% 180k/200k | up 2m'
CJ='{"context_window":{"used_percentage":37,"context_window_size":1000000,"current_usage":{"input_tokens":148000}},"cost":{"total_lines_added":12,"total_lines_removed":3}}'
check 'context counts to auto-compact and names that point' starts "$(clean "$H" NO_COLOR=1 "$HERE/bin/js-claude-status" <<<"$CJ")" '━━━━────── 37% 148k/400k compact │ +12 −3'
red_at() { cs COLORTERM=truecolor JS_THEME="$1" | grep -qF "$(printf '\e[38;2;%sm90%%' "$2")"; }
check 'a full context is red by night' red_at night '255;95;86'
check 'a full context is red by day' red_at day '169;69;65'
check 'empty or broken input prints a line and exits 0' bash -c "
  env -i PATH='$PATH' HOME='$H' '$HERE/bin/js-claude-status' <<<'not json' >/dev/null"
H=$(newhome)
mkdir -p "$H/.claude"
echo '{"model":"opus","statusLine":{"type":"command","command":"mine.sh"}}' >"$H/.claude/settings.json"
inst --no-fonts --no-desktop --no-terminal --no-vscode
check 'install sets the status line and keeps other settings' bash -c "
  jq -e '.statusLine.command == \"~/.local/share/juansync/bin/js-claude-status\" and .model == \"opus\"' '$H/.claude/settings.json' >/dev/null"
inst --no-fonts --no-desktop --no-terminal --no-vscode
inst --uninstall
check 'uninstall puts the old status line back, even after two installs' bash -c "
  jq -e '.statusLine.command == \"mine.sh\" and .model == \"opus\"' '$H/.claude/settings.json' >/dev/null"

H=$(newhome)
before=$(find "$H" | sort)
inst --dry-run --shell-only
check 'a dry run changes nothing' test "$before" = "$(find "$H" | sort)"

echo
printf '%d passed, %d failed\n' "$pass" "$fail"
((pass > 0)) || { echo 'no test ran (exit 2, could not run)'; exit 2; }
if ((fail)); then printf 'failed: %s\n' "${failed[@]}"; echo 'exit 1: a test failed'; exit 1; fi
echo 'exit 0: every test passed'
