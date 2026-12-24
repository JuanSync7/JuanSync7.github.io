# shellcheck shell=bash
# Copy to ~/.config/juansync/checks.d/backups.daily.sh (or NAME.full.sh for the full check).
# js_row STATUS LABEL TEXT prints one line; STATUS is ok, warn, crit or info.
# js_level VALUE WARN CRIT turns a number into a status; js_bar PERCENT STATUS draws a bar.

last=$(find "$HOME/Backups" -maxdepth 1 -type f -printf '%T@\n' 2>/dev/null | sort -n | tail -1)
if [[ -z $last ]]; then
  js_row warn backups 'none found in ~/Backups'
else
  days=$((($(printf '%(%s)T' -1) - ${last%.*}) / 86400))
  js_row "$(js_level "$days" 2 7)" backups "newest is ${days} days old"
fi
