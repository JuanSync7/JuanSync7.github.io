# shellcheck shell=bash
# The daily checks: each reads /proc, /sys or a cached file, so the whole report takes well under a
# second on a normal machine. Anything that can hang (df on a network mount, journalctl) has a timeout.

chk_cpu() {
  local model='' cores=0 line l1 l5 l15 pct
  while IFS= read -r line; do
    case $line in
      'model name'*) [[ -z $model ]] && model=${line#*: } ;;
      processor*) cores=$((cores + 1)) ;;
    esac
  done </proc/cpuinfo
  ((cores == 0)) && cores=$(getconf _NPROCESSORS_ONLN 2>/dev/null || echo 1)
  read -r l1 l5 l15 _ </proc/loadavg
  # load as a share of the cores, from the 5-minute average
  pct=$(((10#${l5%.*} * 100 + 10#${l5#*.}) / cores))
  local busy
  busy=$(_js_cpu_busy)
  js_row "$(js_level "$pct" "$JS_WARN_LOAD" "$JS_CRIT_LOAD")" cpu \
    "$(js_bar "$((pct > 100 ? 100 : pct))" "$(js_level "$pct" "$JS_WARN_LOAD" "$JS_CRIT_LOAD")") ${busy}% busy  load $l1 $l5 $l15  ${cores} threads"
  [[ -n $model ]] && js_row info '' "${model//  / }"
}

# CPU time spent busy over a fifth of a second
_js_cpu_busy() {
  local a b
  read -r -a a </proc/stat
  sleep "$JS_CPU_SAMPLE_S"
  read -r -a b </proc/stat
  local ta=0 tb=0 i
  for i in 1 2 3 4 5 6 7 8; do ta=$((ta + a[i])) tb=$((tb + b[i])); done
  local idle=$(((b[4] + b[5]) - (a[4] + a[5]))) total=$((tb - ta))
  ((total > 0)) && echo $(((total - idle) * 100 / total)) || echo 0
}

_js_meminfo() {
  local k v _u
  while read -r k v _u; do
    case $k in
      MemTotal:) MEM_TOTAL=$v ;; MemAvailable:) MEM_AVAIL=$v ;;
      SwapTotal:) SWAP_TOTAL=$v ;; SwapFree:) SWAP_FREE=$v ;;
    esac
  done </proc/meminfo
}

chk_memory() {
  _js_meminfo
  local used=$((MEM_TOTAL - MEM_AVAIL)) pct st
  pct=$((used * 100 / MEM_TOTAL))
  st=$(js_level "$pct" "$JS_WARN_MEM" "$JS_CRIT_MEM")
  js_row "$st" memory "$(js_bar "$pct" "$st") $(js_gib "$used") of $(js_gib "$MEM_TOTAL")  (${pct}%)"
  if ((SWAP_TOTAL > 0)); then
    used=$((SWAP_TOTAL - SWAP_FREE)) pct=$(((SWAP_TOTAL - SWAP_FREE) * 100 / SWAP_TOTAL))
    st=$(js_level "$pct" "$JS_WARN_SWAP" "$JS_CRIT_SWAP")
    js_row "$st" swap "$(js_bar "$pct" "$st") $(js_gib "$used") of $(js_gib "$SWAP_TOTAL")  (${pct}%)"
  else
    js_row info swap 'none'
  fi
}

chk_disks() {
  local fs size used avail pct mnt st shown=0
  while read -r fs size used avail pct mnt; do
    [[ $fs == Filesystem ]] && continue
    case $mnt in /snap/* | /boot/efi | /var/lib/docker/* | /run/*) continue ;; esac
    pct=${pct%\%}
    st=$(js_level "$pct" "$JS_WARN_DISK" "$JS_CRIT_DISK")
    js_row "$st" "disk" "$(js_bar "$pct" "$st") $(js_gib "$used") of $(js_gib "$size")  ${mnt}"
    shown=$((shown + 1))
  done < <(timeout "$JS_T_DF" df -Pk -x tmpfs -x devtmpfs -x squashfs -x overlay -x efivarfs -x fuse.snapfuse -x nsfs 2>/dev/null)
  ((shown == 0)) && js_row warn disk "df did not answer in ${JS_T_DF} s"
  local ipct imnt
  while read -r _ _ _ _ ipct imnt; do
    ipct=${ipct%\%}
    [[ $ipct =~ ^[0-9]+$ ]] || continue
    ((ipct >= JS_WARN_INODE)) && js_row "$(js_level "$ipct" "$JS_WARN_INODE" "$JS_CRIT_INODE")" inodes "${ipct}% used on ${imnt}"
  done < <(timeout "$JS_T_DF" df -Pi -x tmpfs -x devtmpfs -x squashfs -x overlay -x efivarfs 2>/dev/null)
}

chk_temperature() {
  local f t max=0 where=''
  for f in /sys/class/hwmon/hwmon*/temp*_input /sys/class/thermal/thermal_zone*/temp; do
    [[ -r $f ]] || continue
    read -r t <"$f" 2>/dev/null || continue
    [[ $t =~ ^[0-9]+$ ]] || continue
    t=$((t / 1000))
    if ((t > max && t < 150)); then
      max=$t
      if [[ $f == */hwmon/* ]]; then read -r where <"${f%/*}/name" 2>/dev/null; else read -r where <"${f%/*}/type" 2>/dev/null; fi
    fi
  done
  ((max == 0)) && return
  js_row "$(js_level "$max" "$JS_WARN_TEMP" "$JS_CRIT_TEMP")" temp "${max} °C  hottest sensor (${where:-?})"
}

chk_gpu() {
  command -v nvidia-smi >/dev/null || return 0
  local out rc name util memu memt temp
  out=$(timeout "$JS_T_GPU" nvidia-smi --query-gpu=name,utilization.gpu,memory.used,memory.total,temperature.gpu \
    --format=csv,noheader,nounits 2>/dev/null)
  rc=$?
  js_timed_out "$rc" gpu nvidia-smi && return
  if ((rc != 0)); then js_row warn gpu "nvidia-smi failed (exit $rc)"; return; fi
  while IFS=, read -r name util memu memt temp; do
    js_row "$(js_level "${temp// /}" "$JS_WARN_TEMP" "$JS_CRIT_TEMP")" gpu \
      "${name# }  ${util// /}% busy  ${memu// /}/${memt// /} MiB  ${temp// /} °C"
  done <<<"$out"
}

chk_battery() {
  local b cap status full design health
  for b in /sys/class/power_supply/BAT*; do
    [[ -r $b/capacity ]] || continue
    read -r cap <"$b/capacity"
    read -r status <"$b/status"
    health=''
    if [[ -r $b/energy_full && -r $b/energy_full_design ]]; then
      read -r full <"$b/energy_full"
      read -r design <"$b/energy_full_design"
    elif [[ -r $b/charge_full && -r $b/charge_full_design ]]; then
      read -r full <"$b/charge_full"
      read -r design <"$b/charge_full_design"
    fi
    if ((${design:-0} > 0)); then
      health=$((full * 100 / design))
      local st=ok
      ((health < JS_WARN_BATTERY_HEALTH)) && st=warn
      js_row "$st" battery "${cap}% ${status,,}  health ${health}% of design"
    else
      js_row info battery "${cap}% ${status,,}"
    fi
  done
}

chk_services() {
  command -v systemctl >/dev/null || return 0
  local sys user rc
  sys=$(timeout "$JS_T_SYSTEMCTL" systemctl --failed --no-legend --plain 2>/dev/null)
  rc=$?
  js_timed_out "$rc" services systemctl && return
  # --user has no manager outside a login session; its silence there is not a failure
  user=$(timeout "$JS_T_SYSTEMCTL" systemctl --user --failed --no-legend --plain 2>/dev/null)
  local all
  all=$(printf '%s\n%s\n' "$sys" "$user" | awk 'NF {print $1}' | tr '\n' ' ')
  if [[ -z ${all// /} ]]; then js_row ok services 'no failed units'
  else js_row crit services "failed: ${all% }"
  fi
}

chk_updates() {
  local f=/var/lib/update-notifier/updates-available n=0 sec=0 line
  if [[ -r $f ]]; then
    while IFS= read -r line; do
      [[ $line =~ ^([0-9]+)\ updates?\ can ]] && n=${BASH_REMATCH[1]}
      [[ $line =~ ^([0-9]+)\ (of\ these\ updates|additional\ security) ]] && sec=$((sec + BASH_REMATCH[1]))
    done <"$f"
    if ((n == 0)); then js_row ok updates 'up to date (as of the last apt check)'
    elif ((sec > 0)); then js_row warn updates "${n} packages, ${sec} security"
    else js_row info updates "${n} packages"
    fi
  fi
  if [[ -f /var/run/reboot-required ]]; then
    local pk=''
    [[ -r /var/run/reboot-required.pkgs ]] && pk=$(sort -u /var/run/reboot-required.pkgs | head -3 | tr '\n' ' ')
    js_row warn reboot "required${pk:+ (${pk% })}"
  fi
}

chk_errors() {
  command -v journalctl >/dev/null || return 0
  local out rc n
  out=$(timeout "$JS_T_JOURNAL" journalctl -b -p 3 -q --no-pager -o cat 2>/dev/null)
  rc=$?
  js_timed_out "$rc" errors journalctl && return
  if ((rc != 0)); then js_row warn errors "journal not readable (journalctl exit $rc)"; return; fi
  n=0
  [[ -n $out ]] && n=$(wc -l <<<"$out")
  if ((n == 0)); then js_row ok errors 'none logged since boot'
  else js_row "$( ((n > JS_WARN_ERRORS)) && echo warn || echo info)" errors "${n} logged since boot  (journalctl -b -p 3)"
  fi
}

chk_processes() {
  local z top
  z=$(ps -eo stat= 2>/dev/null | grep -c '^Z')
  top=$(ps -eo comm=,rss= --sort=-rss 2>/dev/null | head -3 | awk '{ if ($2 >= 1048576) printf "%s %.1fG  ", $1, $2/1048576; else printf "%s %dM  ", $1, $2/1024 }')
  if ((z > 0)); then js_row warn processes "${top} zombies ${z}"; else js_row info processes "$top"; fi
}

chk_network() {
  local route ip dev
  route=$(ip -o route get "$JS_PING_HOST" 2>/dev/null) || { js_row warn network 'no default route'; return; }
  [[ $route =~ dev\ ([^ ]+) ]] && dev=${BASH_REMATCH[1]}
  [[ $route =~ src\ ([^ ]+) ]] && ip=${BASH_REMATCH[1]}
  js_row info network "${dev:-?}  ${ip:-?}"
}

chk_last_full() {
  local f=$JS_STATE/last-full last days
  if [[ -r $f ]]; then
    read -r last <"$f"
    days=$((($(printf '%(%s)T' -1) - last) / 86400))
    ((days >= $JS_FULL_EVERY_DAYS)) && js_row warn full "last full check ${days} days ago: js health"
  else
    js_row info full 'no full check yet: js health (takes a few minutes)'
  fi
}

JS_DAILY_CHECKS=(chk_cpu chk_memory chk_disks chk_temperature chk_gpu chk_battery chk_services chk_updates
  chk_errors chk_processes chk_network chk_last_full)
