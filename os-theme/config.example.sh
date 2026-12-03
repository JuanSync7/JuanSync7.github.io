# shellcheck shell=bash
# ~/.config/juansync/config.sh: read by every new shell and by the js-* tools. Everything is optional.

JS_NAME=''               # the name in the greeting (install.sh fills it from your account)
# JS_THEME=auto          # night | day | auto (follows GNOME's light/dark setting)
# JS_COLOR_DEPTH=        # force 24, 256, 16 or 0 when detection gets it wrong
# JS_ASCII=1             # plain ASCII frames even on a UTF-8 terminal
# JS_BANNER=1            # the startup window
# JS_DAILY=1             # the once-a-day report
# JS_DAILY_TIMEOUT=8     # seconds before the daily report gives up
# JS_PROMPT=1            # the themed prompt
# JS_CAT=1               # colour `cat FILE` on the terminal
# JS_CAT_MD=render       # render | source: what `cat notes.md` shows
# JS_MD_MEASURE=100      # widest line js-md draws, in columns
# JS_TEXT_SIZING=auto    # 1 | 0 | auto: larger headings on kitty 0.40+
# JS_HYPERLINKS=auto     # clickable links in js-md
# JS_HL_ENGINE=auto      # auto | bat | pygments | awk
# JS_TAGLINES=('First line' 'Second line')

# Thresholds (percent, or °C for temperature): warn, then crit.
# JS_WARN_DISK=80 JS_CRIT_DISK=90 JS_WARN_MEM=80 JS_CRIT_MEM=92 JS_WARN_SWAP=50 JS_CRIT_SWAP=80
# JS_WARN_LOAD=100 JS_CRIT_LOAD=200 JS_WARN_TEMP=80 JS_CRIT_TEMP=92
# JS_SKIP_CHECKS='chk_gpu full_disk_bench'   # any check by name
# JS_FULL_EVERY_DAYS=7   # the daily report reminds you after this long
# JS_SPEEDTEST=1         # the 50 MB download in the full check
