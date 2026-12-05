# shellcheck shell=bash
# The full check: benchmarks, drive health, what fills the disk, packages, logs and the network.
# It takes minutes. Nothing here prompts for a password: checks that need root run through
# `sudo -n` when that works, and otherwise say how to run them.

_js_time() { # _js_time <command...> -> seconds with one decimal, the command's output dropped
  local t0
  t0=$(js_now)
  "$@" >/dev/null 2>&1
  js_since "$t0"
}

full_cpu_bench() {
  local cores t one all
  cores=$(getconf _NPROCESSORS_ONLN 2>/dev/null || echo 1)
  local one_b=$((JS_BENCH_CPU_MIB * 1048576)) each_b=$((JS_BENCH_CPU_EACH_MIB * 1048576))
  one=$(_js_time sh -c "head -c $one_b /dev/zero | sha256sum")
  t=${one%s}
  js_row info 'cpu 1x' "sha256 of ${JS_BENCH_CPU_MIB} MiB in ${one}  ($(awk -v t="$t" -v m="$JS_BENCH_CPU_MIB" 'BEGIN{printf "%.0f", m/t}') MiB/s, one core)"
  all=$(_js_time sh -c "for i in \$(seq $cores); do head -c $each_b /dev/zero | sha256sum & done; wait")
  t=${all%s}
  js_row info "cpu ${cores}x" "${cores} x ${JS_BENCH_CPU_EACH_MIB} MiB in ${all}  ($(awk -v t="$t" -v n="$cores" -v m="$JS_BENCH_CPU_EACH_MIB" 'BEGIN{printf "%.0f", m*n/t}') MiB/s, all cores)"
}

full_memory_bench() {
  local out
  out=$(LC_ALL=C dd if=/dev/zero of=/dev/null bs=1M count="$JS_BENCH_MEM_MIB" 2>&1 | tail -1)
  js_row info 'mem copy' "${out##*, }  (${JS_BENCH_MEM_MIB} MiB through dd)"
}

full_disk_bench() {
  local dir=${JS_BENCH_DIR:-$JS_STATE} avail f w r
  mkdir -p "$dir"
  avail=$(df -Pk "$dir" | awk 'NR==2{print $4}')
  if ((avail < JS_BENCH_MIN_FREE_GIB * 1048576)); then
    js_row warn 'disk io' "skipped: under ${JS_BENCH_MIN_FREE_GIB} GiB free in $dir"
    return
  fi
  f=$dir/.bench.$$
  w=$(LC_ALL=C dd if=/dev/zero of="$f" bs=1M count="$JS_BENCH_DISK_MIB" oflag=direct conv=fdatasync 2>&1 | tail -1)
  r=$(LC_ALL=C dd if="$f" of=/dev/null bs=1M iflag=direct 2>&1 | tail -1)
  rm -f "$f"
  js_row info 'disk io' "write ${w##*, }  read ${r##*, }  (${JS_BENCH_DISK_MIB} MiB, direct, on $(df -P "$dir" | awk 'NR==2{print $6}'))"
}

full_smart() {
  local disks d out
  disks=$(lsblk -dno NAME,TYPE 2>/dev/null | awk '$2=="disk"{print $1}')
  [[ -z $disks ]] && return
  if ! command -v smartctl >/dev/null; then
    js_row info smart 'smartctl not installed (sudo apt install smartmontools)'
    return
  fi
  if ! js_can_sudo; then
    js_row info smart 'needs root: run sudo js-health --full, or allow smartctl in sudoers'
    return
  fi
  for d in $disks; do
    out=$(sudo -n smartctl -H "/dev/$d" 2>/dev/null | grep -Ei 'overall-health|SMART Health Status' | sed 's/.*: *//')
    [[ -z $out ]] && continue
    if [[ $out == PASSED || $out == OK ]]; then js_row ok smart "/dev/$d $out"; else js_row crit smart "/dev/$d $out"; fi
    if [[ $d == nvme* ]]; then
      local wear
      wear=$(sudo -n smartctl -A "/dev/$d" 2>/dev/null | awk -F: '/Percentage Used/{gsub(/ /,"",$2); print $2}')
      [[ -n $wear ]] && js_row "$(js_level "${wear%\%}" "$JS_WARN_WEAR" "$JS_CRIT_WEAR")" wear "/dev/$d ${wear} of rated endurance used"
    fi
  done
}

full_space() {
  js_row info 'home' 'largest folders in ~:'
  timeout "$JS_T_DU" du -xk --max-depth=1 "$HOME" 2>/dev/null | sort -rn | sed -n '2,9p' |
    while read -r k p; do printf '  %14s %s  %s\n' '' "$(js_gib "$k")" "${p/#$HOME/\~}"; done
  local big
  big=$(timeout "$JS_T_FIND" find "$HOME" -xdev -type f -size "$JS_BIG_FILE" -printf '%s %p\n' 2>/dev/null | sort -rn | head -5)
  if [[ -n $big ]]; then
    js_row info 'big files' "over ${JS_BIG_FILE#+}:"
    while read -r s p; do printf '  %14s %s  %s\n' '' "$(js_gib $((s / 1024)))" "${p/#$HOME/\~}"; done <<<"$big"
  fi
  local d k
  for d in "$HOME/.cache" "$HOME/.local/share/Trash" /var/cache/apt/archives; do
    [[ -d $d ]] || continue
    k=$(timeout "$JS_T_DU" du -sk "$d" 2>/dev/null | cut -f1)
    [[ -n $k ]] && js_row "$( ((k > JS_CACHE_WARN_GIB * 1048576)) && echo warn || echo info)" cache "$(js_gib "$k")  ${d/#$HOME/\~}"
  done
  command -v journalctl >/dev/null && js_row info journal "$(journalctl --disk-usage 2>/dev/null | grep -o '[0-9.]*[KMGT]\?B\?' | head -1) of logs"
  if command -v docker >/dev/null && timeout 10 docker info >/dev/null 2>&1; then
    js_row info docker "$(timeout 30 docker system df --format '{{.Type}} {{.Size}} ({{.Reclaimable}} reclaimable)' | tr '\n' ' ')"
  fi
  local broken
  broken=$(timeout "$JS_T_FIND" find "$HOME" -xdev -maxdepth "$JS_SYMLINK_DEPTH" -xtype l -not -path '*/.cache/*' 2>/dev/null | wc -l)
  ((broken > 0)) && js_row info symlinks "${broken} broken links under ~ (find ~ -xtype l)"
}

full_packages() {
  if command -v apt >/dev/null; then
    local up auto audit
    up=$(apt list --upgradable 2>/dev/null | grep -c upgradable)
    js_row "$( ((up > 0)) && echo warn || echo ok)" apt "${up} upgradable (from the last apt update)"
    ((up > 0)) && apt list --upgradable 2>/dev/null | grep upgradable | head -8 | cut -d/ -f1 | sed 's/^/                 /'
    auto=$(apt-get -s autoremove 2>/dev/null | grep -c '^Remv')
    ((auto > 0)) && js_row info autoremove "${auto} packages no longer needed (sudo apt autoremove)"
    audit=$(dpkg --audit 2>/dev/null | wc -l)
    ((audit > 0)) && js_row crit dpkg 'half-installed packages: sudo dpkg --configure -a'
    local kernels
    kernels=$(dpkg -l 'linux-image-[0-9]*' 2>/dev/null | grep -c '^ii')
    ((kernels > JS_KERNELS_KEEP)) && js_row info kernels "${kernels} kernels installed"
  fi
  if command -v snap >/dev/null; then
    local s old
    s=$(timeout "$JS_T_PKG" snap refresh --list 2>/dev/null | tail -n +2 | wc -l)
    old=$(snap list --all 2>/dev/null | grep -c disabled)
    js_row info snap "${s} refreshes waiting, ${old} old revisions kept"
  fi
  if command -v flatpak >/dev/null; then
    local f
    f=$(timeout "$JS_T_PKG" flatpak remote-ls --updates 2>/dev/null | wc -l)
    js_row info flatpak "${f} updates"
  fi
  if command -v fwupdmgr >/dev/null; then
    local fw
    fw=$(timeout "$JS_T_PKG" fwupdmgr get-updates --no-unreported-check 2>/dev/null | grep -c 'New version')
    ((fw > 0)) && js_row warn firmware "${fw} firmware updates (fwupdmgr update)"
  fi
  [[ -r /etc/apt/apt.conf.d/20auto-upgrades ]] && grep -q 'Unattended-Upgrade "1"' /etc/apt/apt.conf.d/20auto-upgrades &&
    js_row ok security 'unattended upgrades on'
}

full_logs() {
  command -v journalctl >/dev/null || return 0
  local oom
  oom=$(timeout 60 journalctl -k -b -q --no-pager -o cat 2>/dev/null | grep -ci 'out of memory')
  ((oom > 0)) && js_row warn oom "${oom} out-of-memory kills this boot"
  js_row info 'top errors' 'this boot:'
  timeout 60 journalctl -b -p 3 -q --no-pager -o cat 2>/dev/null | cut -c1-90 | sort | uniq -c | sort -rn | head -6 |
    sed 's/^/               /'
  local ssh
  ssh=$(timeout 30 journalctl -u ssh -u sshd --since -7d -q --no-pager -o cat 2>/dev/null | grep -c 'Failed password')
  ((ssh > 0)) && js_row warn ssh "${ssh} failed password logins in 7 days"
}

full_network() {
  local ping dns t0 speed
  ping=$(LC_ALL=C timeout "$JS_T_NET" ping -c "$JS_PING_COUNT" -q "$JS_PING_HOST" 2>/dev/null | awk -F/ '/rtt|round-trip/{print $5}')
  if [[ -n $ping ]]; then js_row ok latency "${ping} ms to ${JS_PING_HOST} (${JS_PING_COUNT} pings)"
  else js_row warn latency "no reply from ${JS_PING_HOST}"; fi
  t0=$(js_now)
  if timeout "$JS_T_NET" getent hosts "$JS_DNS_NAME" >/dev/null; then js_row ok dns "lookup in $(js_since "$t0")"
  else js_row crit dns "${JS_DNS_NAME} did not resolve"; fi
  if command -v curl >/dev/null && [[ $JS_SPEEDTEST == 1 ]]; then
    speed=$(timeout "$JS_T_NET" curl -s -o /dev/null -w '%{speed_download}' "$JS_SPEED_URL")
    if [[ ${speed%.*} =~ ^[0-9]+$ ]] && ((${speed%.*} > 0)); then
      js_row info download "$(awk -v s="$speed" 'BEGIN{printf "%.0f Mbit/s", s*8/1e6}') (${JS_SPEED_MB} MB from ${JS_SPEED_URL#https://})"
    else
      js_row warn download "no answer from ${JS_SPEED_URL%%/__*}"
    fi
  fi
  command -v ss >/dev/null && js_row info listening "$(ss -tulnH 2>/dev/null | awk '{split($5,a,":"); print a[length(a)]}' | sort -un | tr '\n' ' ')"
  if command -v timedatectl >/dev/null; then
    [[ $(timedatectl show -p NTPSynchronized --value 2>/dev/null) == yes ]] && js_row ok clock 'synchronised' ||
      js_row warn clock 'not synchronised (timedatectl)'
  fi
  if command -v ufw >/dev/null && js_can_sudo; then js_row info firewall "$(sudo -n ufw status 2>/dev/null | head -1)"; fi
}

JS_FULL_SECTIONS=('Benchmarks:full_cpu_bench full_memory_bench full_disk_bench' 'Drives:full_smart'
  'Space:full_space' 'Packages:full_packages' 'Logs:full_logs' 'Network:full_network')
