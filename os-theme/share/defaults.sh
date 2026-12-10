# shellcheck shell=bash
# Every setting the kit reads, with its default: the one config file the code and the tests read
# (R-CFG-1). Your ~/.config/juansync/config.sh is read first, so a value set there wins; so does one
# set in the environment. config.example.sh lists the ones you are likely to change.

# The terminal
: "${JS_THEME:=auto}" "${JS_BANNER:=1}" "${JS_PROMPT:=1}" "${JS_CAT:=1}" "${JS_CAT_MD:=render}"
: "${JS_MD_MEASURE:=100}" "${JS_TEXT_SIZING:=auto}" "${JS_HYPERLINKS:=auto}" "${JS_HL_ENGINE:=auto}"
: "${JS_BANNER_MAX_COLS:=78}" "${JS_BANNER_MIN_COLS:=64}"

# The daily report
: "${JS_DAILY:=1}" "${JS_DAILY_TIMEOUT:=8}" "${JS_LOCK_STALE_MIN:=10}" "${JS_REPORT_KEEP_DAYS:=60}"
: "${JS_FULL_EVERY_DAYS:=7}" "${JS_CPU_SAMPLE_S:=0.2}"
# Seconds each outside tool may take before the check reports that it did not answer
: "${JS_T_DF:=2}" "${JS_T_SYSTEMCTL:=2}" "${JS_T_JOURNAL:=3}" "${JS_T_GPU:=3}"

# Thresholds (percent, or °C for temperature): warn, then crit
: "${JS_WARN_DISK:=80}" "${JS_CRIT_DISK:=90}" "${JS_WARN_MEM:=80}" "${JS_CRIT_MEM:=92}"
: "${JS_WARN_SWAP:=50}" "${JS_CRIT_SWAP:=80}" "${JS_WARN_LOAD:=100}" "${JS_CRIT_LOAD:=200}"
: "${JS_WARN_TEMP:=80}" "${JS_CRIT_TEMP:=92}" "${JS_WARN_INODE:=80}" "${JS_CRIT_INODE:=90}"
: "${JS_WARN_BATTERY_HEALTH:=70}" "${JS_WARN_ERRORS:=50}" "${JS_WARN_WEAR:=70}" "${JS_CRIT_WEAR:=90}"

# The full check
: "${JS_BENCH_CPU_MIB:=1024}" "${JS_BENCH_CPU_EACH_MIB:=512}" "${JS_BENCH_MEM_MIB:=16384}"
: "${JS_BENCH_DISK_MIB:=1024}" "${JS_BENCH_MIN_FREE_GIB:=4}"
: "${JS_BIG_FILE:=+1G}" "${JS_CACHE_WARN_GIB:=10}" "${JS_KERNELS_KEEP:=3}" "${JS_SYMLINK_DEPTH:=5}"
: "${JS_PING_HOST:=1.1.1.1}" "${JS_PING_COUNT:=5}" "${JS_DNS_NAME:=example.com}"
: "${JS_SPEEDTEST:=1}" "${JS_SPEED_MB:=50}"
: "${JS_SPEED_URL:=https://speed.cloudflare.com/__down?bytes=$((JS_SPEED_MB * 1000000))}"
: "${JS_T_DU:=180}" "${JS_T_FIND:=120}" "${JS_T_NET:=40}" "${JS_T_PKG:=90}"

# The installer
: "${JS_FONT_URL:=https://github.com/google/fonts/raw/main/ofl}"
# 16 px, the site's body size (--nt-fs-body), is 12 pt on a 96 dpi screen.
: "${JS_TERMINAL_PT:=12}" "${JS_UI_PT:=11}"
# Claude Code: install.sh sets its status line to bin/js-claude-status (0 leaves it alone)
: "${JS_CLAUDE_STATUS:=1}"
