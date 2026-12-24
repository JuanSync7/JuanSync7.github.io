# shellcheck shell=bash
# Colour, glyph and theme detection, then one escape string per palette role:
#   JS_F_<role> (foreground), JS_K_<role> (background), JS_RST, JS_BOLD, JS_DIM, JS_ITAL, JS_ULINE.
# Every fallback lands somewhere readable: 24-bit -> xterm-256 -> the 16 ANSI slots -> no colour.

_js_depth() {
  if [[ -n ${NO_COLOR-} || ${TERM-} == dumb ]]; then echo 0; return; fi
  if [[ -n ${JS_COLOR_DEPTH-} ]]; then echo "$JS_COLOR_DEPTH"; return; fi
  case ${COLORTERM-} in truecolor | 24bit) echo 24; return ;; esac
  case ${TERM_PROGRAM-} in vscode | iTerm.app | WezTerm | ghostty | Apple_Terminal) echo 24; return ;; esac
  if [[ -n ${KITTY_WINDOW_ID-}${WT_SESSION-}${ALACRITTY_SOCKET-}${KONSOLE_VERSION-} || ${TERM-} == *-direct ]]; then
    echo 24; return
  fi
  if [[ -n ${VTE_VERSION-} ]] && ((VTE_VERSION >= 3600)); then echo 24; return; fi
  local n
  n=$(tput colors 2>/dev/null) || n=8
  if ((n >= 256)); then echo 256; elif ((n >= 8)); then echo 16; else echo 0; fi
}

_js_unicode() {
  if [[ -n ${JS_ASCII-} || ${TERM-} == linux || ${TERM-} == vt* ]]; then echo 0; return; fi
  local loc=${LC_ALL:-${LC_CTYPE:-${LANG-}}}
  loc=${loc^^}
  if [[ $loc == *UTF-8* || $loc == *UTF8* ]]; then echo 1; else echo 0; fi
}

# _js_setting <dconf key> <gsettings schema> <key>: a desktop setting, fast (dconf reads its file directly).
_js_setting() {
  if command -v dconf >/dev/null; then dconf read "$1" 2>/dev/null
  elif command -v gsettings >/dev/null; then timeout 1 gsettings get "$2" "$3" 2>/dev/null
  fi
}

_js_theme() {
  local want=$JS_THEME
  if [[ $want == night || $want == day ]]; then echo "$want"; return; fi
  if [[ -z ${SSH_CONNECTION-} && -n ${DISPLAY-}${WAYLAND_DISPLAY-} ]]; then
    # Ptyxis has its own light/dark choice in its main menu; it wins unless it follows the system.
    if [[ -n ${PTYXIS_VERSION-} ]]; then
      case $(_js_setting /org/gnome/Ptyxis/interface-style org.gnome.Ptyxis interface-style) in
        *light*) echo day; return ;;
        *dark*) echo night; return ;;
      esac
    fi
    case $(_js_setting /org/gnome/desktop/interface/color-scheme org.gnome.desktop.interface color-scheme) in
      *prefer-light* | *default*) echo day; return ;;
      *prefer-dark*) echo night; return ;;
    esac
  fi
  case ${COLORFGBG-} in *';15' | *';7') echo day; return ;; esac
  echo night
}

# _js_sgr_into <var> <role> [bg]: put the escape for a role, at the detected depth, in <var>
_js_sgr_into() {
  local out=$1 role=$2 layer=${3:-fg} hex code=38
  [[ $layer == bg ]] && code=48
  case $JS_DEPTH in
    24)
      local -n _h="JS_HEX_$role"
      hex=$_h
      printf -v "$out" '\e[%s;2;%d;%d;%dm' "$code" $((16#${hex:0:2})) $((16#${hex:2:2})) $((16#${hex:4:2}))
      ;;
    256)
      local -n _i="JS_256_$role"
      printf -v "$out" '\e[%s;5;%sm' "$code" "$_i"
      ;;
    16)
      local -n _c="JS_16_$role"
      code=${_c:-39}
      [[ $layer == bg ]] && code=$((code + 10))
      printf -v "$out" '\e[%sm' "$code"
      ;;
    *) printf -v "$out" '' ;;
  esac
}

# js_sgr <role> [bg]: print the escape (for scripts; the shell itself uses the JS_F_/JS_K_ variables)
js_sgr() {
  local s
  _js_sgr_into s "$@"
  printf '%s' "$s"
}

# js_colors_init [inherit]: with "inherit", a tool started from a themed shell keeps that shell's
# depth and theme (it may be writing into a pipe that ends at the same terminal).
js_colors_init() {
  if [[ ${1-} == inherit && -n ${JS_DEPTH-} && -n ${JS_THEME_NOW-} && -n ${JS_UNICODE-} ]]; then
    :
  else
    JS_DEPTH=$(_js_depth)
    JS_UNICODE=$(_js_unicode)
    JS_THEME_NOW=$(_js_theme)
  fi
  "_js_palette_${JS_THEME_NOW}"
  local r
  for r in bg panel line selection fg strong muted signal signalFill signalShade onSignal signal2 red amber green \
    cyan violet dot1 dot2 dot3 h1 h2 h3 h4 link syn_comment syn_keyword syn_function syn_string syn_number syn_type \
    syn_operator syn_tag syn_attribute; do
    _js_sgr_into "JS_F_$r" "$r"
    _js_sgr_into "JS_K_$r" "$r" bg
  done
  # The main ink is the terminal's own foreground, not a fixed colour: when the terminal switches
  # between light and dark, text already on screen in it is recoloured too (a fixed colour never is).
  if ((JS_DEPTH > 0)); then JS_F_fg=$'\e[39m' JS_F_strong=$'\e[39m'; fi
  if ((JS_DEPTH > 0)); then
    JS_RST=$'\e[0m' JS_BOLD=$'\e[1m' JS_DIM=$'\e[2m' JS_ITAL=$'\e[3m' JS_ULINE=$'\e[4m'
  else
    JS_RST='' JS_BOLD='' JS_DIM='' JS_ITAL='' JS_ULINE=''
  fi
  if ((JS_UNICODE)); then
    JS_G=(╭ ╮ ╰ ╯ ─ │ ● ━ • ❯ ▌ ├ ┤ █ ░ ✓ ! ✗)
  else
    JS_G=(+ + + + - '|' o = '*' '>' '|' + + '#' . ok ! x)
  fi
  export JS_DEPTH JS_UNICODE JS_THEME_NOW
}
