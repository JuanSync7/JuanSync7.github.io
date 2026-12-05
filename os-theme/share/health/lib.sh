# shellcheck shell=bash
# The report's building blocks. A check calls js_row with a status (ok, warn, crit, info), a short
# label and the text; js_bar draws a usage bar. Your own checks in ~/.config/juansync/checks.d use
# the same two functions (see examples/checks.d.example.sh). Thresholds are in share/defaults.sh.

JS_WORST=0 # 0 ok, 1 warn, 2 crit

js_row() {
  local status=$1 label=$2 text=$3 glyph color
  case $status in
    ok) glyph=${JS_G[15]} color=$JS_F_green ;;
    warn) glyph=${JS_G[16]} color=$JS_F_amber; ((JS_WORST < 1)) && JS_WORST=1 ;;
    crit) glyph=${JS_G[17]} color=$JS_F_red; JS_WORST=2 ;;
    *) glyph=${JS_G[8]} color=$JS_F_muted ;;
  esac
  printf '  %s%s%s %s%-10s%s %s\n' "$color" "$glyph" "$JS_RST" "$JS_F_muted" "$label" "$JS_RST" "$text"
}

# js_level <value> <warn> <crit> -> ok|warn|crit
js_level() {
  if (($1 >= $3)); then echo crit; elif (($1 >= $2)); then echo warn; else echo ok; fi
}

# js_bar <percent> <status> [width]
js_bar() {
  local pct=$1 status=$2 w=${3:-16} fill color s1 s2
  ((pct > 100)) && pct=100
  fill=$(((pct * w + 50) / 100))
  case $status in warn) color=$JS_F_amber ;; crit) color=$JS_F_red ;; *) color=$JS_F_signal ;; esac
  printf -v s1 '%*s' "$fill" ''
  printf -v s2 '%*s' "$((w - fill))" ''
  printf '%s%s%s%s%s' "$color" "${s1// /${JS_G[13]}}" "$JS_F_line" "${s2// /${JS_G[14]}}" "$JS_RST"
}

# js_gib <kib> -> "12.3 GiB"
js_gib() {
  local k=$1
  if ((k >= 1048576)); then
    printf '%d.%d GiB' $((k / 1048576)) $((k % 1048576 * 10 / 1048576))
  else
    printf '%d MiB' $((k / 1024))
  fi
}

js_section() {
  local title=$1 cols=${COLUMNS:-80} n
  n=$((cols > 78 ? 78 : cols - 1))
  n=$((n - ${#title} - 6))
  ((n < 3)) && n=3
  local rule
  printf -v rule '%*s' "$n" ''
  printf '\n  %s%s%s %s%s%s %s%s%s\n' "$JS_F_signal" "${JS_G[7]}${JS_G[7]}" "$JS_RST" "$JS_BOLD$JS_F_strong" "$title" "$JS_RST" \
    "$JS_F_line" "${rule// /${JS_G[4]}}" "$JS_RST"
}

js_now() { printf '%s' "${EPOCHREALTIME:-$(date +%s.%N)}"; }
js_since() {
  local a=${1/./} b
  b=$(js_now)
  b=${b/./}
  local us=$((10#${b:0:16} - 10#${a:0:16}))
  printf '%d.%01ds' $((us / 1000000)) $((us % 1000000 / 100000))
}

# js_timed_out <exit code> <label> <tool>: true, after reporting it, when `timeout` stopped the tool.
# A check uses it so a tool that hangs shows as a warning instead of a silent gap (R-CODE-7).
js_timed_out() {
  (($1 == 124)) || return 1
  js_row warn "$2" "$3 did not answer in time"
  return 0
}

# js_can_sudo: true when sudo works without a password prompt (never prompts)
js_can_sudo() { ((EUID == 0)) || sudo -n true 2>/dev/null; }
