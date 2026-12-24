#!/usr/bin/env bash
# Juansync for Linux: install, update or remove the theme kit for the current user.
#
#   ./install.sh                 everything that applies to this machine
#   ./install.sh --shell-only    the terminal parts only (a server, a container, SSH)
#   ./install.sh --apt           also apt-install the helpers (bat, pygments, smartmontools, fonts)
#   ./install.sh --dry-run       say what would change, change nothing
#   ./install.sh --uninstall     undo it: shell line, profiles, desktop settings, files
#   ./install.sh --no-fonts --no-desktop --no-terminal --no-vscode --no-claude   leave a part out
#
# Nothing needs root unless you pass --apt. Settings it changes are saved first and put back by
# --uninstall. Run it again at any time to update.
set -euo pipefail

SRC=$(cd "$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")" && pwd)
DEST=${JS_INSTALL_DIR:-${XDG_DATA_HOME:-$HOME/.local/share}/juansync}
CONF=${XDG_CONFIG_HOME:-$HOME/.config}/juansync
STATE=${XDG_STATE_HOME:-$HOME/.local/state}/juansync
BACKUP=$STATE/install-backup.txt
FONT_DIR=${XDG_DATA_HOME:-$HOME/.local/share}/fonts/juansync
MARK_BEGIN='# >>> juansync >>>'
MARK_END='# <<< juansync <<<'
# shellcheck source=/dev/null
[[ -r $CONF/config.sh ]] && . "$CONF/config.sh"
# shellcheck source=share/defaults.sh
. "$SRC/share/defaults.sh"

do_fonts=1 do_desktop=1 do_terminal=1 do_vscode=1 do_claude=$JS_CLAUDE_STATUS do_apt=0 dry=0 uninstall=0
for a in "$@"; do
  case $a in
    --shell-only) do_fonts=0 do_desktop=0 do_terminal=0 do_vscode=0 do_claude=0 ;;
    --no-fonts) do_fonts=0 ;;
    --no-desktop) do_desktop=0 ;;
    --no-terminal) do_terminal=0 ;;
    --no-vscode) do_vscode=0 ;;
    --no-claude) do_claude=0 ;;
    --apt) do_apt=1 ;;
    --dry-run) dry=1 ;;
    --uninstall) uninstall=1 ;;
    -h | --help) sed -n '2,13p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *) echo "install.sh: unknown option $a (see --help)" >&2; exit 2 ;;
  esac
done

if [[ -t 1 && -z ${NO_COLOR-} ]]; then
  c_ok=$'\e[32m' c_warn=$'\e[33m' c_head=$'\e[1m' c_dim=$'\e[2m' c_off=$'\e[0m'
else
  c_ok='' c_warn='' c_head='' c_dim='' c_off=''
fi
step() { printf '\n%s%s%s\n' "$c_head" "$*" "$c_off"; }
ok() { printf '  %s✓%s %s\n' "$c_ok" "$c_off" "$*"; }
note() { printf '  %s!%s %s\n' "$c_warn" "$c_off" "$*"; }
skip() { printf '  %s-%s %s\n' "$c_dim" "$c_off" "$*"; }
run() {
  if ((dry)); then printf '  %swould run:%s %s\n' "$c_dim" "$c_off" "$*"; else "$@"; fi
}
have() { command -v "$1" >/dev/null 2>&1; }

# gsettings with a backup: the first value seen is kept, so running the installer twice still
# restores what was there before the first run.
gset() {
  local schema=$1 key=$2 value=$3 old
  have gsettings || return 0
  gsettings writable "$schema" "$key" >/dev/null 2>&1 || return 0
  old=$(gsettings get "$schema" "$key" 2>/dev/null) || return 0
  if ((!dry)); then
    mkdir -p "$STATE"
    grep -qF "$schema $key " "$BACKUP" 2>/dev/null || printf '%s %s %s\n' "$schema" "$key" "$old" >>"$BACKUP"
  fi
  run gsettings set "$schema" "$key" "$value"
}

# Palette values from the generated shell palette: pal night bg -> #0f1216
pal() {
  (
    # shellcheck source=shell/palette.sh
    . "$SRC/shell/palette.sh"
    "_js_palette_$1"
    if [[ $2 == ansi ]]; then printf '#%s ' "${JS_ANSI[@]}"; else local -n v="JS_HEX_$2"; printf '#%s' "$v"; fi
  )
}

font_has() { have fc-list && fc-list : family 2>/dev/null | grep -qiF "$1"; }

# Claude Code's status line, in ~/.claude/settings.json. The statusLine it had before the first install is
# kept in $STATE/claude-statusline.json and put back by --uninstall; every other setting is left alone.
CLAUDE_SETTINGS=${CLAUDE_CONFIG_DIR:-$HOME/.claude}/settings.json
claude_settings() { # claude_settings set COMMAND | restore
  python3 -I - "$1" "$CLAUDE_SETTINGS" "$STATE/claude-statusline.json" "${2-}" <<'PY'
import json, os, sys
op, path, saved, command = sys.argv[1:5]
try:
    cur = json.load(open(path, encoding="utf-8")) if os.path.exists(path) else {}
except ValueError:
    sys.exit(3)  # not plain JSON: leave it to the person
if op == "set":
    if not os.path.exists(saved):
        json.dump({"statusLine": cur.get("statusLine")}, open(saved, "w", encoding="utf-8"))
    cur["statusLine"] = {"type": "command", "command": command, "padding": 0}
elif os.path.exists(saved):
    old = json.load(open(saved, encoding="utf-8")).get("statusLine")
    if old is None:
        cur.pop("statusLine", None)
    else:
        cur["statusLine"] = old
    os.remove(saved)
else:
    sys.exit(4)  # nothing of ours to put back
os.makedirs(os.path.dirname(path), exist_ok=True)
tmp = path + ".juansync-tmp"
json.dump(cur, open(tmp, "w", encoding="utf-8"), indent=2)
os.replace(tmp, path)
PY
}
claude_status_restore() {
  [[ -f $STATE/claude-statusline.json ]] && have python3 || return 0
  if ((dry)); then echo "  would put back the Claude Code status line"; return 0; fi
  claude_settings restore && ok 'Claude Code status line put back' || note "could not edit $CLAUDE_SETTINGS; set statusLine back by hand"
}

# ---------------------------------------------------------------------------------------- remove
if ((uninstall)); then
  step 'Removing Juansync'
  for rc in "$HOME/.bashrc"; do
    if [[ -f $rc ]] && grep -qF "$MARK_BEGIN" "$rc"; then
      run sed -i "/$MARK_BEGIN/,/$MARK_END/d" "$rc"
      ok "removed the line from ${rc/#$HOME/\~}"
    fi
  done
  if [[ -f $BACKUP ]] && have gsettings; then
    while read -r schema key value; do
      run gsettings set "$schema" "$key" "$value" 2>/dev/null || true
    done <"$BACKUP"
    ok 'desktop and terminal settings put back'
    run rm -f "$BACKUP"
  fi
  if [[ -f $STATE/gnome-terminal-profiles ]] && have gsettings; then
    list=$(gsettings get org.gnome.Terminal.ProfilesList list 2>/dev/null || echo '@as []')
    while read -r uuid; do
      run gsettings reset-recursively "org.gnome.Terminal.Legacy.Profile:/org/gnome/terminal/legacy/profiles:/:$uuid/" 2>/dev/null || true
      list=$(sed "s/, '$uuid'//; s/'$uuid', //; s/'$uuid'//" <<<"$list")
    done <"$STATE/gnome-terminal-profiles"
    [[ $list == '[]' ]] && list='@as []'
    run gsettings set org.gnome.Terminal.ProfilesList list "$list" 2>/dev/null || true
    run rm -f "$STATE/gnome-terminal-profiles" "$STATE/gnome-terminal-ids"
    ok 'GNOME Terminal profiles removed'
  fi
  run rm -f "${XDG_DATA_HOME:-$HOME/.local/share}/org.gnome.Ptyxis/palettes/juansync.palette"
  gtk4=${XDG_CONFIG_HOME:-$HOME/.config}/gtk-4.0
  if [[ -f $gtk4/gtk.css ]] && grep -qF 'juansync.css' "$gtk4/gtk.css"; then
    run sed -i '/>>> juansync >>>/,/<<< juansync <<</d' "$gtk4/gtk.css"
    ok 'GNOME app colours removed'
  fi
  run rm -f "$gtk4/juansync.css"
  for b in "${XDG_CONFIG_HOME:-$HOME/.config}/bat/themes/Juansync Night.tmTheme" "${XDG_CONFIG_HOME:-$HOME/.config}/bat/themes/Juansync Day.tmTheme"; do
    [[ -f $b ]] && run rm -f "$b"
  done
  claude_status_restore
  for c in code codium code-insiders; do have "$c" && run "$c" --uninstall-extension juansync7.juansync-theme >/dev/null 2>&1 || true; done
  run rm -rf "$DEST" "$FONT_DIR" "${XDG_DATA_HOME:-$HOME/.local/share}/backgrounds/juansync" \
    "${XDG_DATA_HOME:-$HOME/.local/share}/icons/hicolor/scalable/apps/juansync.svg"
  have fc-cache && run fc-cache -f >/dev/null 2>&1 || true
  ok "files removed (your config in ${CONF/#$HOME/\~} and reports in ${STATE/#$HOME/\~} are kept)"
  exit 0
fi

# ----------------------------------------------------------------------------------------- files
step 'Shell'
if [[ $SRC != "$DEST" ]]; then
  run mkdir -p "$DEST"
  for d in bin shell share themes desktop vscode examples; do
    run rm -rf "${DEST:?}/$d"
    run cp -R "$SRC/$d" "$DEST/$d"
  done
  run cp "$SRC/config.example.sh" "$SRC/install.sh" "$SRC/README.md" "$DEST/"
  ok "kit copied to ${DEST/#$HOME/\~}"
fi
run mkdir -p "$CONF/checks.d" "$STATE/reports"
if [[ ! -f $CONF/config.sh ]]; then
  name=$(getent passwd "${USER:-$(id -un)}" 2>/dev/null | cut -d: -f5 | cut -d, -f1 | awk '{print $1}')
  name=${name:-${USER:-$(id -un)}}
  if ((!dry)); then sed "s/^JS_NAME=''/JS_NAME='${name//\'/}'/" "$SRC/config.example.sh" >"$CONF/config.sh"; fi
  ok "settings in ${CONF/#$HOME/\~}/config.sh (greeting name: $name)"
else
  skip "kept your ${CONF/#$HOME/\~}/config.sh"
fi
rc=$HOME/.bashrc
if ! grep -qF "$MARK_BEGIN" "$rc" 2>/dev/null; then
  # shellcheck disable=SC2016 # $HOME is written as text, so the line still works if the home moves
  [[ $DEST == "$HOME"/* ]] && at='$HOME'${DEST#"$HOME"} || at=$DEST
  if ((!dry)); then
    printf '\n%s\n[ -r "%s/shell/juansync.sh" ] && . "%s/shell/juansync.sh"\n%s\n' \
      "$MARK_BEGIN" "$at" "$at" "$MARK_END" >>"$rc"
  fi
  ok "added one line to ~/.bashrc"
else
  skip '~/.bashrc already loads it'
fi
# shellcheck source=shell/prompt.sh
. "$SRC/shell/prompt.sh"
if [[ $JS_PROMPT == 1 ]] && rival=$(js_prompt_rival "$rc"); then
  note "~/.bashrc starts ${rival#* } on line ${rival%% *}, which draws over the Juansync prompt."
  note "  To use the Juansync prompt, comment that line out. To keep ${rival#* }, set JS_PROMPT=0 in ${CONF/#$HOME/\~}/config.sh."
fi

# ------------------------------------------------------------------------------------------ apt
if ((do_apt)); then
  step 'Packages (apt)'
  if have apt-get; then
    pkgs=(bat python3-pygments smartmontools fonts-jetbrains-mono)
    run sudo apt-get install -y "${pkgs[@]}" || note 'apt-get failed; the kit falls back to what is there'
  else
    skip 'no apt-get here'
  fi
fi

# ---------------------------------------------------------------------------------------- syntax
step 'Syntax colours'
bat_bin=$(command -v bat || command -v batcat || true)
if [[ -n $bat_bin ]]; then
  bat_dir=$("$bat_bin" --config-dir 2>/dev/null || echo "${XDG_CONFIG_HOME:-$HOME/.config}/bat")
  run mkdir -p "$bat_dir/themes"
  run cp "$SRC/themes/bat/"*.tmTheme "$bat_dir/themes/"
  run "$bat_bin" cache --build >/dev/null
  ok "bat themes Juansync Night and Day (${bat_bin##*/})"
  [[ ${bat_bin##*/} == batcat ]] && note 'Ubuntu calls it batcat; the kit finds it under either name'
elif python3 -c 'import pygments' 2>/dev/null; then
  ok 'no bat; Pygments will colour files in the same palette'
else
  note 'neither bat nor Pygments: the small built-in highlighter is used (sudo apt install bat for the best one)'
fi

# ----------------------------------------------------------------------------------------- fonts
if ((do_fonts)); then
  step 'Fonts'
  if ! have fc-list; then
    skip 'no fontconfig (no desktop here); the terminal keeps its own font'
  else
    fetch() { # fetch URL FILE
      if have curl; then curl -fsSL --max-time 60 -o "$2" "$1"
      elif have wget; then wget -q -T 60 -O "$2" "$1"
      else return 1; fi
    }
    base=$JS_FONT_URL
    declare -A want=(
      ['JetBrains Mono']="jetbrainsmono/JetBrainsMono%5Bwght%5D.ttf jetbrainsmono/JetBrainsMono-Italic%5Bwght%5D.ttf"
      [Manrope]="manrope/Manrope%5Bwght%5D.ttf"
    )
    changed=0
    for fam in 'JetBrains Mono' Manrope; do
      if font_has "$fam"; then skip "$fam is installed"; continue; fi
      run mkdir -p "$FONT_DIR"
      got=1
      for path in ${want[$fam]}; do
        file=$FONT_DIR/$(basename "${path//%5B/[}")
        file=${file//%5D/]}
        if ((dry)); then echo "  would fetch $base/$path"; continue; fi
        fetch "$base/$path" "$file" || { got=0; rm -f "$file"; }
      done
      if ((got)); then ok "$fam"; changed=1; else note "$fam could not be downloaded; the fallbacks are used"; fi
    done
    ((changed)) && run fc-cache -f "$FONT_DIR" >/dev/null 2>&1
    if ! font_has 'JetBrains Mono' && have apt-get && ((!do_apt)); then
      note 'for the mono font offline: sudo apt install fonts-jetbrains-mono'
    fi
  fi
fi
MONO=$(font_has 'JetBrains Mono' && echo 'JetBrains Mono' || { font_has 'Ubuntu Mono' && echo 'Ubuntu Mono'; } || echo 'DejaVu Sans Mono')
SANS=$(font_has Manrope && echo Manrope || { font_has Ubuntu && echo Ubuntu; } || echo Cantarell)

# -------------------------------------------------------------------------------------- terminal
if ((do_terminal)); then
  step 'Terminal emulators'
  done_any=0
  # GNOME Terminal: a Night and a Day profile, Night as the default.
  if have gsettings && gsettings list-schemas 2>/dev/null | grep -qx org.gnome.Terminal.ProfilesList; then
    plist=org.gnome.Terminal.ProfilesList
    mkdir -p "$STATE"
    for theme in night day; do
      label="Juansync ${theme^}"
      uuid=$(grep -h "^$theme " "$STATE/gnome-terminal-ids" 2>/dev/null | cut -d' ' -f2 || true)
      if [[ -z $uuid ]]; then
        uuid=$(cat /proc/sys/kernel/random/uuid)
        ((dry)) || { echo "$theme $uuid" >>"$STATE/gnome-terminal-ids"; echo "$uuid" >>"$STATE/gnome-terminal-profiles"; }
      fi
      p="org.gnome.Terminal.Legacy.Profile:/org/gnome/terminal/legacy/profiles:/:$uuid/"
      ansi=$(pal "$theme" ansi)
      palette="[$(for h in $ansi; do printf "'%s', " "$h"; done | sed 's/, $//')]"
      run gsettings set "$p" visible-name "'$label'"
      run gsettings set "$p" use-theme-colors false
      run gsettings set "$p" background-color "'$(pal "$theme" bg)'"
      run gsettings set "$p" foreground-color "'$(pal "$theme" fg)'"
      run gsettings set "$p" palette "$palette"
      run gsettings set "$p" bold-is-bright false
      run gsettings set "$p" cursor-colors-set true
      run gsettings set "$p" cursor-background-color "'$(pal "$theme" signalFill)'"
      run gsettings set "$p" cursor-foreground-color "'$(pal "$theme" onSignal)'"
      run gsettings set "$p" highlight-colors-set true
      run gsettings set "$p" highlight-background-color "'$(pal "$theme" selection)'"
      run gsettings set "$p" highlight-foreground-color "'$(pal "$theme" strong)'"
      run gsettings set "$p" use-system-font false
      run gsettings set "$p" font "'$MONO $JS_TERMINAL_PT'"
      run gsettings set "$p" audible-bell false
      list=$(gsettings get "$plist" list)
      if [[ $list != *"$uuid"* ]]; then
        if [[ $list == *'[]'* ]]; then list="['$uuid']"; else list=${list%]}", '$uuid']"; fi
        run gsettings set "$plist" list "$list"
      fi
      [[ $theme == night ]] && gset "$plist" default "'$uuid'"
    done
    ok 'GNOME Terminal: profiles Juansync Night (default) and Juansync Day'
    done_any=1
  fi
  # Ptyxis (Ubuntu 25.10 on): one palette with a light and a dark half, so it follows the system.
  if have gsettings && gsettings list-schemas 2>/dev/null | grep -qx org.gnome.Ptyxis; then
    pdir=${XDG_DATA_HOME:-$HOME/.local/share}/org.gnome.Ptyxis/palettes
    run mkdir -p "$pdir"
    run cp "$SRC/themes/ptyxis/juansync.palette" "$pdir/"
    uuid=$(gsettings get org.gnome.Ptyxis default-profile-uuid 2>/dev/null | tr -d "'")
    if [[ -n $uuid ]]; then
      gset "org.gnome.Ptyxis.Profile:/org/gnome/Ptyxis/Profiles/$uuid/" palette "'juansync'"
    fi
    gset org.gnome.Ptyxis use-system-font false
    gset org.gnome.Ptyxis font-name "'$MONO $JS_TERMINAL_PT'"
    if ((dry)) || [[ -z $uuid ]] ||
      [[ $(gsettings get "org.gnome.Ptyxis.Profile:/org/gnome/Ptyxis/Profiles/$uuid/" palette 2>/dev/null) == "'juansync'" ]]; then
      ok 'Ptyxis: the Juansync palette (light and dark), font set'
      # Ptyxis reads palettes when it starts; a new window is the same running program.
      pgrep -x ptyxis >/dev/null 2>&1 && note 'Ptyxis is running: close every Ptyxis window and reopen it to load the palette'
    else
      note 'Ptyxis: font set, but the palette did not take; pick Juansync in Preferences > Profiles > Colors'
    fi
    done_any=1
  fi
  cfg=${XDG_CONFIG_HOME:-$HOME/.config}
  if [[ -d $cfg/kitty ]] || have kitty; then
    run mkdir -p "$cfg/kitty/themes"
    run cp "$SRC/themes/kitty/"*.conf "$cfg/kitty/themes/"
    if ! grep -qF 'themes/juansync-' "$cfg/kitty/kitty.conf" 2>/dev/null; then
      ((dry)) || printf '\n# Juansync (night; swap for juansync-day.conf)\ninclude themes/juansync-night.conf\n' >>"$cfg/kitty/kitty.conf"
    fi
    ok 'kitty: include added to kitty.conf'
    done_any=1
  fi
  if [[ -d $cfg/alacritty ]] || have alacritty; then
    run mkdir -p "$cfg/alacritty/themes"
    run cp "$SRC/themes/alacritty/"*.toml "$cfg/alacritty/themes/"
    note 'alacritty: add  [general] import = ["~/.config/alacritty/themes/juansync-night.toml"]  to alacritty.toml'
    done_any=1
  fi
  if [[ -d $cfg/wezterm ]] || have wezterm; then
    run mkdir -p "$cfg/wezterm/colors"
    run cp "$SRC/themes/wezterm/"*.toml "$cfg/wezterm/colors/"
    note "wezterm: set  config.color_scheme = 'Juansync Night'  in wezterm.lua"
    done_any=1
  fi
  ((done_any)) || skip 'no GNOME Terminal, Ptyxis, kitty, alacritty or wezterm found; theme files are in themes/'
fi

# --------------------------------------------------------------------------------------- desktop
if ((do_desktop)); then
  step 'Desktop'
  if have gsettings && gsettings list-schemas 2>/dev/null | grep -qx org.gnome.desktop.background &&
    [[ -n ${DISPLAY-}${WAYLAND_DISPLAY-}${DBUS_SESSION_BUS_ADDRESS-} ]]; then
    data=${XDG_DATA_HOME:-$HOME/.local/share}
    run mkdir -p "$data/backgrounds/juansync" "$data/icons/hicolor/scalable/apps"
    run cp "$SRC/desktop/wallpaper-night.svg" "$SRC/desktop/wallpaper-day.svg" "$data/backgrounds/juansync/"
    run cp "$SRC/desktop/juansync-logo.svg" "$data/icons/hicolor/scalable/apps/juansync.svg"
    gset org.gnome.desktop.background picture-uri "'file://$data/backgrounds/juansync/wallpaper-day.svg'"
    gset org.gnome.desktop.background picture-uri-dark "'file://$data/backgrounds/juansync/wallpaper-night.svg'"
    gset org.gnome.desktop.background picture-options "'zoom'"
    gset org.gnome.desktop.screensaver picture-uri "'file://$data/backgrounds/juansync/wallpaper-night.svg'"
    gset org.gnome.desktop.interface color-scheme "'prefer-dark'"
    [[ -d /usr/share/themes/Yaru-dark ]] && gset org.gnome.desktop.interface gtk-theme "'Yaru-dark'"
    # GNOME 47 and later have an accent colour; orange is the signal.
    gsettings range org.gnome.desktop.interface accent-color >/dev/null 2>&1 && gset org.gnome.desktop.interface accent-color "'orange'"
    # Ubuntu colours folders by icon theme, not by the accent: Yaru's plain variant is its orange one.
    [[ -d /usr/share/icons/Yaru-dark ]] && gset org.gnome.desktop.interface icon-theme "'Yaru-dark'"
    gset org.gnome.desktop.interface font-name "'$SANS $JS_UI_PT'"
    gset org.gnome.desktop.interface document-font-name "'$SANS $JS_TERMINAL_PT'"
    gset org.gnome.desktop.interface monospace-font-name "'$MONO $JS_TERMINAL_PT'"
    ok "wallpaper (day and night), dark scheme, orange accent and folders, fonts $SANS and $MONO"
    ok "logo: ${data/#$HOME/\~}/icons/hicolor/scalable/apps/juansync.svg (icon name: juansync)"
    # GNOME's own apps (libadwaita) read colours from ~/.config/gtk-4.0/gtk.css: the paper in light
    # mode, the night page in dark. One marked import line; whatever else gtk.css holds is kept.
    gtk4=${XDG_CONFIG_HOME:-$HOME/.config}/gtk-4.0
    run mkdir -p "$gtk4"
    run cp "$SRC/desktop/gtk4.css" "$gtk4/juansync.css"
    if ! grep -qF 'juansync.css' "$gtk4/gtk.css" 2>/dev/null; then
      if ((!dry)); then
        [[ -s $gtk4/gtk.css && -n $(tail -c1 "$gtk4/gtk.css") ]] && echo >>"$gtk4/gtk.css"
        printf '/* >>> juansync >>> */\n@import '"'"'juansync.css'"'"';\n/* <<< juansync <<< */\n' >>"$gtk4/gtk.css"
      fi
    fi
    ok 'GNOME apps: paper colours in light mode, the night page in dark (reopen an app to see it)'
  else
    skip 'no GNOME session here; the wallpapers and logo are in desktop/'
  fi
fi

# ---------------------------------------------------------------------------------------- vscode
if ((do_vscode)); then
  step 'VS Code'
  vsix=$STATE/juansync-theme.vsix
  installed=0
  for c in code codium code-insiders; do
    have "$c" || continue
    if have python3; then
      run python3 -I "$SRC/share/vsix.py" "$SRC/vscode/juansync-theme" "$vsix" >/dev/null
      run "$c" --install-extension "$vsix" --force >/dev/null && { ok "$c: theme installed"; installed=1; }
    fi
  done
  if ((!installed)); then
    for ext in "$HOME/.vscode/extensions" "$HOME/.vscode-oss/extensions" "$HOME/.vscode-server/extensions"; do
      [[ -d ${ext%/extensions} ]] || continue
      run mkdir -p "$ext"
      run rm -rf "$ext/juansync7.juansync-theme-1.0.0"
      run cp -R "$SRC/vscode/juansync-theme" "$ext/juansync7.juansync-theme-1.0.0"
      ok "copied into ${ext/#$HOME/\~}"
      installed=1
    done
  fi
  if ((installed)); then
    settings=${XDG_CONFIG_HOME:-$HOME/.config}/Code/User/settings.json
    if [[ -f $settings ]] && have python3; then
      if ((!dry)) && python3 -I - "$settings" "$SRC/vscode/settings.json" <<'PY'; then
import json, shutil, sys
path, ours = sys.argv[1], sys.argv[2]
try:
    cur = json.load(open(path, encoding="utf-8"))
except ValueError:
    sys.exit(1)  # has comments or trailing commas: leave it to the person
shutil.copy(path, path + ".juansync-backup")
cur.update(json.load(open(ours, encoding="utf-8")))
json.dump(cur, open(path, "w", encoding="utf-8"), indent=2)
PY
        ok 'settings merged (fonts, sizes, theme); the old file is settings.json.juansync-backup'
      else
        note "settings.json has comments; copy what you want from ${DEST/#$HOME/\~}/vscode/settings.json"
      fi
    else
      note "pick Juansync Night in VS Code (Ctrl+K Ctrl+T); settings to copy: vscode/settings.json"
    fi
  else
    skip 'VS Code not found; the extension is in vscode/juansync-theme'
  fi
fi

# ---------------------------------------------------------------------------------------- claude
if ((do_claude)); then
  step 'Claude Code'
  if [[ ! -d ${CLAUDE_SETTINGS%/*} ]] && ! have claude; then
    skip 'Claude Code not found'
  elif ! have jq || ! have python3; then
    note 'the status line needs jq (sudo apt install jq) and python3 to install; skipped'
  else
    # shellcheck disable=SC2016 # written as text, so it still works if the home moves
    [[ $DEST == "$HOME"/* ]] && cmd='~'${DEST#"$HOME"}/bin/js-claude-status || cmd=$DEST/bin/js-claude-status
    if ((dry)); then echo "  would set statusLine in $CLAUDE_SETTINGS to $cmd"
    elif mkdir -p "$STATE" && claude_settings set "$cmd"; then
      ok "status line: $cmd (the one before is kept; --uninstall puts it back)"
    else
      note "$CLAUDE_SETTINGS is not plain JSON; set statusLine.command to $cmd by hand"
    fi
    note 'for Claude Code itself in these colours, pick a "(ANSI colors only)" theme in /theme: it then uses the terminal palette'
  fi
fi

step 'Done'
ok 'open a new terminal to see it; js shows the commands, js doctor what was detected'
