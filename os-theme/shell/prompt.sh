# shellcheck shell=bash
# The prompt: path in strong ink, the git branch in the second accent, the arrow in the signal
# orange (red with the exit code when the last command failed). user@host only over SSH.

# the branch as git names it (feat/x keeps its folder), or the short hash when detached
_js_head_name() {
  if [[ $1 == ref:* ]]; then echo "${1#ref: refs/heads/}"; else echo "${1:0:7}"; fi
}

_js_git_branch() {
  local dir=$PWD head
  while [[ -n $dir ]]; do
    if [[ -f $dir/.git/HEAD ]]; then
      read -r head <"$dir/.git/HEAD"
      _js_head_name "$head"
      return
    elif [[ -f $dir/.git ]]; then
      # a worktree or submodule: .git is a file naming the real git dir
      local gd
      read -r gd <"$dir/.git"
      gd=${gd#gitdir: }
      [[ $gd != /* ]] && gd=$dir/$gd
      [[ -r $gd/HEAD ]] && { read -r head <"$gd/HEAD"; _js_head_name "$head"; }
      return
    fi
    [[ $dir == / ]] && return
    dir=${dir%/*}
    [[ -z $dir ]] && dir=/
  done
}

_js_prompt() {
  local code=$? b='' p host='' venv='' arrow
  # Follow a light/dark switch made while this shell is open (the terminal's menu or the desktop's).
  if [[ $JS_THEME == auto ]] && [[ $(_js_theme) != "$JS_THEME_NOW" ]]; then
    js_colors_init
    js_env_init
  fi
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
  [[ $JS_PROMPT == 1 ]] || return 0
  case ";${PROMPT_COMMAND-};" in
    *";_js_prompt;"*) ;;
    *) PROMPT_COMMAND="_js_prompt${PROMPT_COMMAND:+;$PROMPT_COMMAND}" ;;
  esac
}

# js_prompt_rival [rc]: "LINE TOOL" for the first prompt tool the rc file starts (Starship, Oh My Posh,
# oh-my-bash, bash-it, liquidprompt, powerline). Each draws its PS1 after ours, so ours would never show.
js_prompt_rival() {
  local rc=${1:-$HOME/.bashrc} n line
  [[ -r $rc ]] || return 1
  n=0
  while IFS= read -r line || [[ -n $line ]]; do
    n=$((n + 1))
    line=${line%%#*}
    case $line in
      *'starship init'*) echo "$n Starship"; return 0 ;;
      *'oh-my-posh'*) echo "$n Oh My Posh"; return 0 ;;
      *'oh-my-bash.sh'*) echo "$n oh-my-bash"; return 0 ;;
      *'bash_it.sh'*) echo "$n bash-it"; return 0 ;;
      *liquidprompt*) echo "$n liquidprompt"; return 0 ;;
      *'powerline'*'.sh'*) echo "$n powerline"; return 0 ;;
    esac
  done <"$rc"
  return 1
}
