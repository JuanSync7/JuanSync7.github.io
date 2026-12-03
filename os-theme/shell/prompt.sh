# shellcheck shell=bash
# The prompt: path in strong ink, the git branch in the second accent, the arrow in the signal
# orange (red with the exit code when the last command failed). user@host only over SSH.

_js_git_branch() {
  local dir=$PWD head
  while [[ -n $dir ]]; do
    if [[ -f $dir/.git/HEAD ]]; then
      read -r head <"$dir/.git/HEAD"
      [[ $head == ref:* ]] && echo "${head##*/}" || echo "${head:0:7}"
      return
    elif [[ -f $dir/.git ]]; then
      # a worktree or submodule: .git is a file naming the real git dir
      local gd
      read -r gd <"$dir/.git"
      gd=${gd#gitdir: }
      [[ $gd != /* ]] && gd=$dir/$gd
      [[ -r $gd/HEAD ]] && { read -r head <"$gd/HEAD"; [[ $head == ref:* ]] && echo "${head##*/}" || echo "${head:0:7}"; }
      return
    fi
    [[ $dir == / ]] && return
    dir=${dir%/*}
    [[ -z $dir ]] && dir=/
  done
}

_js_prompt() {
  local code=$? b='' p host='' venv='' arrow
  local o='\[' c='\]'
  p=${PWD/#$HOME/\~}
  b=$(_js_git_branch)
  [[ -n ${SSH_CONNECTION-} ]] && host="$o$JS_F_muted$c${USER}@${HOSTNAME%%.*} "
  [[ -n ${VIRTUAL_ENV-} ]] && venv="$o$JS_F_muted$c(${VIRTUAL_ENV##*/}) "
  if ((code == 0)); then
    arrow="$o$JS_F_signal$c${JS_G[9]}"
  else
    arrow="$o$JS_F_red$c${code} ${JS_G[9]}"
  fi
  PS1="${venv}${host}$o$JS_BOLD$JS_F_strong$c${p}$o$JS_RST$c"
  [[ -n $b ]] && PS1+=" $o$JS_F_signal2$c${b}"
  PS1+=" ${arrow}$o$JS_RST$c "
  PS2="$o$JS_F_muted$c${JS_G[4]} $o$JS_RST$c"
  return "$code"
}

js_prompt_init() {
  [[ ${JS_PROMPT:-1} == 1 ]] || return 0
  case ";${PROMPT_COMMAND-};" in
    *";_js_prompt;"*) ;;
    *) PROMPT_COMMAND="_js_prompt${PROMPT_COMMAND:+;$PROMPT_COMMAND}" ;;
  esac
}
