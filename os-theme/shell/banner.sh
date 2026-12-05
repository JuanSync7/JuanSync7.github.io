# shellcheck shell=bash
# The startup window: a macOS-style title bar (three dots), the site's SJ monogram in half blocks, and a few
# facts about the machine. Falls back to a one-line banner on narrow terminals, and to plain
# ASCII frames when the locale is not UTF-8.

# shellcheck source=logo.sh
. "${BASH_SOURCE[0]%/*}/logo.sh"

# One text row of the mark: two pixel rows in half blocks, the upper in the foreground and the lower in
# the background. In ASCII or without colour, the ASCII mark.
# _js_logo_px <var> <pixel>: the colour of a pixel into <var> (none for the ground); no subshell, as
# the banner asks this some five hundred times.
_js_logo_px() {
  local c=''
  case $2 in S) c=$JS_F_strong ;; J) c=$JS_F_signalFill ;; t) c=$JS_F_line ;; P) c=$JS_F_muted ;; esac
  printf -v "$1" '%s' "$c"
}

_js_logo_line() {
  local row=$1
  if ((!JS_UNICODE || JS_DEPTH == 0)); then
    local line=${JS_LOGO[$row]}
    line=${line//#/"$JS_F_strong#"}
    line=${line//@/"$JS_F_signalFill@"}
    line=${line//-/"$JS_F_line-"}
    printf '%s%s' "${line//o/"$JS_F_muted"o}" "$JS_RST"
    return
  fi
  local up=${JS_LOGO_PX[row * 2]} down=${JS_LOGO_PX[row * 2 + 1]} out='' i fa fb
  for ((i = 0; i < ${#up}; i++)); do
    _js_logo_px fa "${up:i:1}"
    _js_logo_px fb "${down:i:1}"
    if [[ -z $fa && -z $fb ]]; then out+="$JS_RST "
    elif [[ -z $fa ]]; then out+="$JS_RST$fb▄"
    elif [[ -z $fb ]]; then out+="$JS_RST$fa▀"
    elif [[ $fa == "$fb" ]]; then out+="$JS_RST$fa█"
    else out+="$JS_RST$fa${fb/\[38/\[48}▀"
    fi
  done
  printf '%s%s' "$out" "$JS_RST"
}

_js_greeting() {
  local h
  printf -v h '%(%H)T' -1
  h=$((10#$h))
  if ((h < 5)); then echo 'Up late'; elif ((h < 12)); then echo 'Good morning'
  elif ((h < 18)); then echo 'Good afternoon'; else echo 'Good evening'; fi
}

_js_facts() {
  local os='' kernel up load days hrs mins secs depth
  if [[ -r /etc/os-release ]]; then
    while IFS='=' read -r k v; do [[ $k == PRETTY_NAME ]] && os=${v//\"/}; done </etc/os-release
  fi
  read -r kernel </proc/sys/kernel/osrelease 2>/dev/null || kernel=$(uname -r)
  read -r secs _ </proc/uptime 2>/dev/null || secs=0
  secs=${secs%.*}
  days=$((secs / 86400)) hrs=$((secs % 86400 / 3600)) mins=$((secs % 3600 / 60))
  if ((days > 0)); then up="${days}d ${hrs}h"; elif ((hrs > 0)); then up="${hrs}h ${mins}m"; else up="${mins}m"; fi
  read -r load _ </proc/loadavg 2>/dev/null || load='?'
  case $JS_DEPTH in 24) depth=truecolor ;; 256) depth='256 colours' ;; 16) depth='16 colours' ;; *) depth='no colour' ;; esac
  local date
  printf -v date '%(%a %-d %b %Y  %H:%M)T' -1
  # Each fact: plain text, then the colour it is printed in.
  JS_FACTS=(
    "juansync  ${USER:-$(id -un)}@${HOSTNAME%%.*}" "$JS_BOLD$JS_F_strong"
    "" ""
    "$(_js_greeting), ${JS_NAME:-${USER:-friend}}." "$JS_F_fg"
    "$date" "$JS_F_muted"
    "" ""
    "${os:-$(uname -s)}" "$JS_F_fg"
    "kernel ${kernel}" "$JS_F_muted"
    "up ${up}  load ${load}" "$JS_F_muted"
    "bash ${BASH_VERSION%%(*}  ${depth}  ${JS_THEME_NOW}" "$JS_F_muted"
    "" ""
    "$(_js_tagline)" "$JS_ITAL$JS_F_signal2"
  )
}

_js_tagline() {
  local -a lines=("${JS_TAGLINES[@]}")
  if ((${#lines[@]} == 0)); then
    lines=('Make it work, make it right, make it fast.' 'Read the error message twice.'
      'Measure before you optimise.' 'Small commits, clear messages.' 'Leave it cleaner than you found it.'
      'If there is code, it goes in a terminal window.')
  fi
  local doy
  printf -v doy '%(%j)T' -1
  echo "${lines[$((10#$doy % ${#lines[@]}))]}"
}

# _js_rule <width> <char>
_js_rule() {
  local s
  printf -v s '%*s' "$1" ''
  printf '%s' "${s// /$2}"
}

js_banner() {
  local cols=${COLUMNS:-$(tput cols 2>/dev/null || echo 80)}
  local G0=${JS_G[0]} G1=${JS_G[1]} G2=${JS_G[2]} G3=${JS_G[3]} H=${JS_G[4]} V=${JS_G[5]} DOT=${JS_G[6]}
  local frame=$JS_F_line
  _js_facts
  if ((cols < JS_BANNER_MIN_COLS)); then
    printf '%s%s%s %s%sjuansync%s %s%s%s\n' "$JS_F_signal" "${JS_G[10]}" "$JS_RST" "$JS_BOLD" "$JS_F_strong" "$JS_RST" \
      "$JS_F_muted" "${JS_FACTS[6]}" "$JS_RST"
    return
  fi
  local width=$((cols > JS_BANNER_MAX_COLS ? JS_BANNER_MAX_COLS : cols - 1))
  local inner=$((width - 2))
  local title=" ${USER:-me}@${HOSTNAME%%.*} "
  local dots="$JS_F_dot1$DOT $JS_F_dot2$DOT $JS_F_dot3$DOT$JS_RST"
  local pad=$((inner - 7 - ${#title}))
  local left=$((pad / 2))
  # Title bar
  printf '%s%s%s%s\n' "$frame" "$G0" "$(_js_rule "$inner" "$H")" "$G1$JS_RST"
  printf '%s%s%s %s%*s%s%s%s%*s%s%s%s\n' "$frame" "$V" "$JS_RST" "$dots" "$left" '' "$JS_F_muted" "$title" "$JS_RST" \
    "$((pad - left + 1))" '' "$frame" "$V" "$JS_RST"
  printf '%s%s%s%s%s\n' "$frame" "${JS_G[11]}" "$(_js_rule "$inner" "$H")" "${JS_G[12]}" "$JS_RST"
  # Body: logo on the left, facts on the right
  local i n=${#JS_LOGO[@]} text color avail=$((inner - 2 - ${#JS_LOGO[0]} - 2)) fi
  for ((i = -1; i <= n; i++)); do
    printf '%s%s%s ' "$frame" "$V" "$JS_RST"
    if ((i < 0 || i == n)); then
      printf '%*s' "$((inner - 2))" ''
    else
      _js_logo_line "$i"
      fi=$(((i - 2) * 2))
      text='' color=''
      if ((i >= 2 && fi < ${#JS_FACTS[@]})); then text=${JS_FACTS[fi]} color=${JS_FACTS[fi + 1]}; fi
      ((${#text} > avail)) && text=${text:0:avail-3}...
      printf '  %s%s%s%*s' "$color" "$text" "$JS_RST" "$((avail - ${#text}))" ''
    fi
    printf ' %s%s%s\n' "$frame" "$V" "$JS_RST"
  done
  printf '%s%s%s%s%s\n' "$frame" "$G2" "$(_js_rule "$inner" "$H")" "$G3" "$JS_RST"
}
