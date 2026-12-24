# shellcheck shell=bash
# Juansync for the terminal. Source it from ~/.bashrc (install.sh adds the line):
#   [ -r ~/.local/share/juansync/shell/juansync.sh ] && . ~/.local/share/juansync/shell/juansync.sh
# Settings live in ~/.config/juansync/config.sh (see config.example.sh).

[[ $- == *i* ]] || return 0
[[ -n ${BASH_VERSION-} ]] || return 0
((BASH_VERSINFO[0] > 4 || (BASH_VERSINFO[0] == 4 && BASH_VERSINFO[1] >= 3))) || return 0

JS_ROOT=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
JS_CONFIG=${XDG_CONFIG_HOME:-$HOME/.config}/juansync
JS_STATE=${XDG_STATE_HOME:-$HOME/.local/state}/juansync
export JS_ROOT
# shellcheck source=/dev/null
[[ -r $JS_CONFIG/config.sh ]] && . "$JS_CONFIG/config.sh"
# shellcheck source=../share/defaults.sh
. "$JS_ROOT/share/defaults.sh"
for _js_f in palette color banner prompt env view; do
  # shellcheck source=/dev/null
  . "$JS_ROOT/shell/$_js_f.sh"
done
unset _js_f

js_colors_init
js_env_init
js_prompt_init
case ":$PATH:" in *":$JS_ROOT/bin:"*) ;; *) PATH=$JS_ROOT/bin:$PATH ;; esac

if [[ -t 1 && $JS_BANNER == 1 && -z ${JS_BANNER_SHOWN-} ]]; then
  export JS_BANNER_SHOWN=1
  js_banner
  # The daily report: the first terminal of the day runs it, every other one skips in a few ms.
  [[ $JS_DAILY == 1 ]] && timeout "$JS_DAILY_TIMEOUT" "$JS_ROOT/bin/js-health" --daily --if-due
fi
true
