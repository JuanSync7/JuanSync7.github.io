# shellcheck shell=bash
# cat with colours, md to read Markdown, and the js command.

# cat stays cat for pipes, flags and stdin; a file shown on the terminal is coloured by its language,
# and a Markdown file is rendered (JS_CAT_MD=source shows it highlighted instead).
cat() {
  if [[ ! -t 1 || $# -eq 0 || $JS_DEPTH == 0 || ${JS_CAT:-1} != 1 ]]; then command cat "$@"; return; fi
  local a
  for a in "$@"; do
    if [[ $a == -* || ! -f $a ]]; then command cat "$@"; return; fi
  done
  if (($# == 1)) && [[ $1 == *.md || $1 == *.markdown ]] && [[ ${JS_CAT_MD:-render} == render ]]; then
    JS_MD_PAGER=0 js-md "$1"
  else
    js-hl "$@"
  fi
}

md() { js-md "$@"; }
hl() { js-hl "$@"; }

js() {
  case ${1-help} in
    banner) js_banner ;;
    report | daily) js-health --daily ;;
    health | full) shift; js-health --full "$@" ;;
    theme)
      case ${2-} in
        night | day | auto) export JS_THEME=$2; js_colors_init; js_env_init ;;
        *) echo "js theme night|day|auto (now: $JS_THEME_NOW)"; return 1 ;;
      esac ;;
    colors | colours) _js_swatches ;;
    doctor) js-doctor ;;
    *)
      printf '%s\n' 'js banner          the startup window again' \
        'js report          today'"'"'s report now (it also runs once a day by itself)' \
        'js health          the full check (takes minutes)' \
        'js theme night|day|auto' 'js colours         the palette at this colour depth' \
        'js doctor          what was detected: colours, fonts, tools' \
        'md FILE            read Markdown       hl FILE   highlight a file'
      ;;
  esac
}

_js_swatches() {
  local r
  for r in fg strong muted signal signal2 red amber green cyan violet h1 h2 h3 h4; do
    local -n _f="JS_F_$r"
    printf '  %s%s%s  %-8s %s%s\n' "$_f" "${JS_G[13]}${JS_G[13]}${JS_G[13]}" "$JS_RST" "$r" "$_f" "The quick brown fox$JS_RST"
  done
  printf '  ANSI '
  local i
  for i in {0..15}; do printf '\e[48;5;%dm  ' "$i"; done
  printf '%s\n' "$JS_RST"
}
