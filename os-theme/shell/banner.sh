# shellcheck shell=bash
# The startup window: a macOS-style title bar (three dots), SJ in ANSI Shadow lettering, and a few
# facts about the machine. Falls back to a one-line banner on narrow terminals, and to plain
# ASCII frames when the locale is not UTF-8.

# SJ in figlet's ANSI Shadow lettering: solid blocks with a box-drawn shadow. The S is in strong ink
# and the J in the signal, as on the site's mark; each shadow is a shade darker than its letter.
JS_LOGO_BLOCK=(
'███████╗     ██╗'
'██╔════╝     ██║'
'███████╗     ██║'
'╚════██║██   ██║'
'███████║╚█████╔╝'
'╚══════╝ ╚════╝ '
)
# The same in plain ASCII, for a terminal that is not UTF-8.
JS_LOGO_ASCII=(
' ____           _____    '
'/\  _`\        /\___ \   '
'\ \,\L\_\      \/__/\ \  '
' \/_\__ \         _\ \ \ '
'   /\ \L\ \      /\ \_\ \'
'   \ `\____\     \ \____/'
'    \/_____/      \/___/ '
)

# One row of the banner's left column: the lettering, centred on the rows the facts take. The J
# starts at column _js_split; _js_logo, _js_split and _js_top are js_banner's.
_js_logo_line() {
  local row=$(($1 - _js_top)) line out='' i ch face shade last=''
  if ((row < 0 || row >= ${#_js_logo[@]})); then
    printf '%*s' "${#_js_logo[0]}" ''
    return
  fi
  line=${_js_logo[row]}
  for ((i = 0; i < ${#line}; i++)); do
    ch=${line:i:1}
    if ((i < _js_split)); then face=$JS_BOLD$JS_F_strong shade=$JS_F_muted; else face=$JS_F_signalFill shade=$JS_F_signalShade; fi
    [[ $ch == '█' || ! $JS_UNICODE == 1 ]] || face=$shade
    [[ $ch == ' ' ]] || [[ $face == "$last" ]] || { out+=$JS_RST$face; last=$face; }
    out+=$ch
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
  # Each fact: plain text, then the colour it is printed in. One beside each row of the lettering.
  JS_FACTS=(
    "$(_js_greeting), ${JS_NAME:-${USER:-friend}}." "$JS_BOLD$JS_F_strong"
    "$date" "$JS_F_muted"
    "${os:-$(uname -s)}" "$JS_F_fg"
    "kernel ${kernel}" "$JS_F_muted"
    "up ${up}  load ${load}" "$JS_F_muted"
    "bash ${BASH_VERSION%%(*}  ${depth}  ${JS_THEME_NOW}" "$JS_F_muted"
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

# _js_row <inner> <text> <visible width>: one body row of the window, padded to its inside width.
_js_row() {
  printf '%s%s%s%s%*s%s%s%s\n' "$JS_F_muted" "${JS_G[5]}" "$JS_RST" "$2" "$(($1 - $3))" '' "$JS_F_muted" "${JS_G[5]}" "$JS_RST"
}

# The startup window: rounded frame, a title bar with the three dots and the host, the
# lettering with the facts beside it, and the day's line under them. As wide as its content.
js_banner() {
  local cols=${COLUMNS:-$(tput cols 2>/dev/null || echo 80)}
  # The frame is in muted ink: the line colour is a hairline on the site and all but vanishes here (1.5:1).
  local H=${JS_G[4]} DOT=${JS_G[6]} frame=$JS_F_muted
  local tagline
  tagline=$(_js_tagline)
  _js_facts
  if ((cols < JS_BANNER_MIN_COLS)); then
    printf '%s%s%s %s%sjuansync%s %s%s%s\n' "$JS_F_signal" "${JS_G[10]}" "$JS_RST" "$JS_BOLD" "$JS_F_strong" "$JS_RST" \
      "$JS_F_muted" "${JS_FACTS[0]}" "$JS_RST"
    return
  fi
  local -n _js_logo=JS_LOGO_ASCII
  local _js_split=14
  ((JS_UNICODE)) && { local -n _js_logo=JS_LOGO_BLOCK; _js_split=8; }
  local lw=${#_js_logo[0]} i fw=0 text color
  for ((i = 0; i < ${#JS_FACTS[@]}; i += 2)); do ((${#JS_FACTS[i]} > fw)) && fw=${#JS_FACTS[i]}; done
  # Inside: two spaces, the lettering, three, the facts, two. The tagline and the title must fit too.
  local title="juansync ${JS_G[8]} ${USER:-me}@${HOSTNAME%%.*}"
  local inner=$((2 + lw + 3 + fw + 2)) most=$(((cols > JS_BANNER_MAX_COLS ? JS_BANNER_MAX_COLS : cols - 1) - 2))
  ((${#tagline} + 4 > inner)) && inner=$((${#tagline} + 4))
  ((${#title} + 16 > inner)) && inner=$((${#title} + 16))
  ((inner > most)) && inner=$most
  local avail=$((inner - 2 - lw - 3 - 2))
  ((${#tagline} > inner - 4)) && tagline=${tagline:0:inner-7}...
  ((${#title} > inner - 16)) && title=${title:0:inner-19}...
  # Title bar
  local left=$(((inner - ${#title}) / 2))
  printf '%s%s%s%s%s\n' "$frame" "${JS_G[0]}" "$(_js_rule "$inner" "$H")" "${JS_G[1]}" "$JS_RST"
  printf '%s%s%s %s%s %s%s %s%s%s%*s%s%s%*s%s%s%s%s\n' "$frame" "${JS_G[5]}" "$JS_RST" \
    "$JS_F_dot1" "$DOT" "$JS_F_dot2" "$DOT" "$JS_F_dot3" "$DOT" "$JS_RST" "$((left - 6))" '' \
    "$JS_F_muted" "$title" "$((inner - left - ${#title}))" '' "$JS_RST" "$frame" "${JS_G[5]}" "$JS_RST"
  printf '%s%s%s%s%s\n' "$frame" "${JS_G[11]}" "$(_js_rule "$inner" "$H")" "${JS_G[12]}" "$JS_RST"
  # Body
  local n=${#_js_logo[@]} _js_top=0
  ((${#JS_FACTS[@]} / 2 > n)) && n=$((${#JS_FACTS[@]} / 2)) _js_top=$(((n - ${#_js_logo[@]}) / 2))
  _js_row "$inner" '' 0
  for ((i = 0; i < n; i++)); do
    text=${JS_FACTS[i * 2]-} color=${JS_FACTS[i * 2 + 1]-}
    ((${#text} > avail)) && text=${text:0:avail-3}...
    _js_row "$inner" "  $(_js_logo_line "$i")   $color$text$JS_RST" $((2 + lw + 3 + ${#text}))
  done
  _js_row "$inner" '' 0
  _js_row "$inner" "  $JS_ITAL$JS_F_signal2$tagline$JS_RST" $((2 + ${#tagline}))
  _js_row "$inner" '' 0
  printf '%s%s%s%s%s\n' "$frame" "${JS_G[2]}" "$(_js_rule "$inner" "$H")" "${JS_G[3]}" "$JS_RST"
}
