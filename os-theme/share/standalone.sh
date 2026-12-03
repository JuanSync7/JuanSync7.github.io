# shellcheck shell=bash
# Loaded by the tools in bin/: the palette and colour detection without the interactive shell parts.
JS_ROOT=${JS_ROOT:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}
JS_CONFIG=${XDG_CONFIG_HOME:-$HOME/.config}/juansync
JS_STATE=${XDG_STATE_HOME:-$HOME/.local/state}/juansync
# shellcheck source=/dev/null
[[ -r $JS_CONFIG/config.sh ]] && . "$JS_CONFIG/config.sh"
# shellcheck source=defaults.sh
. "$JS_ROOT/share/defaults.sh"
# shellcheck source=../shell/palette.sh
. "$JS_ROOT/shell/palette.sh"
# shellcheck source=../shell/color.sh
. "$JS_ROOT/shell/color.sh"
js_colors_init inherit
