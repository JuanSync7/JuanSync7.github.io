# shellcheck shell=bash
# Colours for the tools that read them from the environment: ls, grep, less/man, gcc, bat.

_js_ls_colors() {
  local -a parts
  local d=$JS_F_signal2 l=$JS_F_cyan x=$JS_F_green z=$JS_F_amber m=$JS_F_violet doc=$JS_F_strong dim=$JS_F_muted
  _s() { local v=$1; v=${v//$'\e['/}; v=${v//m/}; printf '%s' "$v"; } # escape -> bare SGR parameters
  parts=("di=1;$(_s "$d")" "ln=$(_s "$l")" "ex=1;$(_s "$x")" "or=$(_s "$JS_F_red")" "mi=$(_s "$JS_F_red")"
    "pi=$(_s "$z")" "so=$(_s "$m")" "bd=$(_s "$z")" "cd=$(_s "$z")" "su=$(_s "$JS_F_red")" "sg=$(_s "$JS_F_red")"
    "tw=1;$(_s "$d")" "ow=1;$(_s "$d")" "st=1;$(_s "$d")")
  local e
  for e in tar tgz zip gz bz2 xz zst 7z rar deb rpm iso img; do parts+=("*.$e=$(_s "$z")"); done
  for e in png jpg jpeg gif svg webp bmp ico mp4 mkv webm mov mp3 flac ogg wav; do parts+=("*.$e=$(_s "$m")"); done
  for e in md markdown txt rst pdf adoc org; do parts+=("*.$e=$(_s "$doc")"); done
  for e in log bak tmp swp lock '~' orig; do parts+=("*.$e=$(_s "$dim")"); done
  local IFS=:
  LS_COLORS="${parts[*]}"
  unset -f _s
}

# eza (and exa) read LS_COLORS for file kinds and EZA_COLORS for the long-listing columns: permissions
# read amber, write red, execute green; sizes in strong ink with muted units; you in strong ink, other
# owners amber; dates muted; git new green, modified amber, deleted red, renamed in the second accent.
_js_eza_colors() {
  _p() { local v=$1; v=${v//$'\e['/}; printf '%s' "${v//m/}"; }
  local r w x m s a2 st am v c
  r=$(_p "$JS_F_amber") w=$(_p "$JS_F_red") x=$(_p "$JS_F_green") m=$(_p "$JS_F_muted")
  s=$(_p "$JS_F_signal") a2=$(_p "$JS_F_signal2") st=$(_p "$JS_F_strong") am=$(_p "$JS_F_amber")
  v=$(_p "$JS_F_violet") c=$(_p "$JS_F_cyan")
  local -a k=(
    "ur=$r" "gr=$r" "tr=$r" "uw=$w" "gw=$w" "tw=$w" "ux=1;$x" "ue=1;$x" "gx=$x" "tx=$x"
    "su=$v" "sf=$v" "xa=$m" "xx=$m"
    "sn=$st" "sb=$m" "df=$st" "ds=$m"
    "uu=$st" "uR=1;$s" "un=$am" "gu=$st" "gR=1;$s" "gn=$am"
    "da=$m" "in=$m" "bl=$m" "hd=4;$st" "lp=$c" "cc=$w" "bO=$m"
    "ga=$x" "gm=$am" "gd=$w" "gv=$a2" "gt=$v" "gi=$m" "gc=1;$w"
    "Gm=$a2" "Go=$am" "Gc=$x" "Gd=$am"
  )
  local IFS=:
  export EZA_COLORS="${k[*]}" EXA_COLORS="${k[*]}"
  unset -f _p
}

js_env_init() {
  if ((JS_DEPTH == 0)); then
    unset LS_COLORS GREP_COLORS EZA_COLORS EXA_COLORS
    return
  fi
  _js_ls_colors
  export LS_COLORS
  local sg=${JS_F_signal//$'\e['/} s2=${JS_F_signal2//$'\e['/} mu=${JS_F_muted//$'\e['/} gr=${JS_F_green//$'\e['/}
  export GREP_COLORS="mt=1;${sg%m}:fn=${s2%m}:ln=${mu%m}:bn=${mu%m}:se=${mu%m}"
  export GCC_COLORS="error=01;${JS_F_red//[!0-9;]/}:warning=01;${JS_F_amber//[!0-9;]/}:note=01;${s2%m}:caret=01;${gr%m}:locus=01:quote=01"
  # man pages through less: bold in orange, underline in the second accent, the status line on the panel.
  export LESS_TERMCAP_md=$JS_BOLD$JS_F_signal LESS_TERMCAP_me=$JS_RST
  export LESS_TERMCAP_us=$JS_ULINE$JS_F_signal2 LESS_TERMCAP_ue=$JS_RST
  export LESS_TERMCAP_so=$JS_K_panel$JS_F_strong LESS_TERMCAP_se=$JS_RST
  export GROFF_NO_SGR=1 LESS=${LESS:--R}
  local theme_dir=${XDG_CONFIG_HOME:-$HOME/.config}/bat/themes
  if ((JS_DEPTH == 16)); then
    export BAT_THEME=ansi
  elif [[ -f "$theme_dir/Juansync Night.tmTheme" ]]; then
    [[ $JS_THEME_NOW == day ]] && export BAT_THEME='Juansync Day' || export BAT_THEME='Juansync Night'
  fi
  _js_eza_colors
  # an ls you set yourself (eza, lsd) stays yours: only a missing alias gets --color
  alias ls >/dev/null 2>&1 || alias ls='ls --color=auto'
  alias grep='grep --color=auto' diff='diff --color=auto' ip='ip -color=auto'
}
