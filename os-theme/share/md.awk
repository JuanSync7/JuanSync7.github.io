# Markdown for the terminal, set to the site's reading scale (POSIX awk; mawk works).
# Title (h1) and h2 take the strong ink with a rule under them; on kitty 0.40+ they are also set
# larger (OSC 66), at the site's ratios. Fenced code sits in a macOS-style window and is coloured
# by js-hl. Inputs (-v): colour escapes, W the measure, U 1 for Unicode glyphs, SIZE, LINKS,
# HL the highlighter, TMP a scratch file.
BEGIN {
  if (U) { TL="╭"; TR="╮"; BL="╰"; BR="╯"; HZ="─"; VT="│"; DOT="●"; HEAVY="━"; BUL="•"; BAR="▌"; IMG="▣" }
  else { TL="+"; TR="+"; BL="+"; BR="+"; HZ="-"; VT="|"; DOT="o"; HEAVY="="; BUL="*"; BAR="|"; IMG="[img]" }
  if (W < 30) W = 30
  infence = 0; front = 0; ncode = 0
}
function rep(ch, n,   s) { s = ""; while (n-- > 0) s = s ch; return s }
function vis(s) { gsub(/\033\[[0-9;]*m/, "", s); gsub(/\033\]8;;[^\033]*\033\\/, "", s); return length(s) }
function osc66(text, s, n, d) {
  if (!SIZE) return text
  return "\033]66;s=" s (n ? ":n=" n ":d=" d : "") ";" text "\007"
}
# Inline marks. Code spans are lifted out first so nothing inside them is read as a mark.
function inline(s, base,   out, k, t, txt, url, alt) {
  ncode = 0
  while (match(s, /`[^`]+`/)) {
    code[++ncode] = CODEBG CODEFG substr(s, RSTART + 1, RLENGTH - 2) RST base
    s = substr(s, 1, RSTART - 1) "\001" ncode "\002" substr(s, RSTART + RLENGTH)
  }
  while (match(s, /!\[[^\]]*\]\([^)]*\)/)) {
    t = substr(s, RSTART, RLENGTH); alt = t; sub(/^!\[/, "", alt); sub(/\]\(.*$/, "", alt)
    s = substr(s, 1, RSTART - 1) MUTED IMG " " alt RST base substr(s, RSTART + RLENGTH)
  }
  while (match(s, /\[[^\]]+\]\([^)]+\)/)) {
    t = substr(s, RSTART, RLENGTH); txt = t; sub(/^\[/, "", txt); sub(/\]\(.*$/, "", txt)
    url = t; sub(/^\[[^\]]*\]\(/, "", url); sub(/\)$/, "", url); sub(/ +".*"$/, "", url)
    if (LINKS) t = "\033]8;;" url "\033\\" LINK UL txt RST "\033]8;;\033\\" base
    else t = LINK UL txt RST base " " MUTED "(" url ")" RST base
    s = substr(s, 1, RSTART - 1) t substr(s, RSTART + RLENGTH)
  }
  while (match(s, /\*\*[^*]+\*\*/) || match(s, /__[^_]+__/))
    s = substr(s, 1, RSTART - 1) BOLD STRONG substr(s, RSTART + 2, RLENGTH - 4) RST base substr(s, RSTART + RLENGTH)
  while (match(s, /\*[^* ][^*]*\*/))
    s = substr(s, 1, RSTART - 1) ITAL substr(s, RSTART + 1, RLENGTH - 2) RST base substr(s, RSTART + RLENGTH)
  while (match(s, /~~[^~]+~~/))
    s = substr(s, 1, RSTART - 1) MUTED "\033[9m" substr(s, RSTART + 2, RLENGTH - 4) RST base substr(s, RSTART + RLENGTH)
  for (k = 1; k <= ncode; k++) {
    match(s, "\001" k "\002"); s = substr(s, 1, RSTART - 1) code[k] substr(s, RSTART + RLENGTH)
  }
  return base s RST
}
function fence_open(lang,   label, n) {
  label = lang == "" ? "" : " " lang " "
  n = W - 2 - 9 - length(label)
  if (n < 1) n = 1
  print ""
  print "  " LINE TL HZ " " DOT1 DOT " " DOT2 DOT " " DOT3 DOT LINE " " rep(HZ, n) MUTED label LINE HZ TR RST
  printf "" > TMP
}
function fence_close(lang,   cmd, l, pad) {
  close(TMP)
  cmd = HL " --color" (lang == "" ? "" : " --lang '" lang "'") " '" TMP "'"
  while ((cmd | getline l) > 0) {
    pad = W - 4 - vis(l)
    print "  " LINE VT RST " " l (pad >= 0 ? rep(" ", pad) " " LINE VT RST : "")
  }
  close(cmd)
  print "  " LINE BL rep(HZ, W - 2) BR RST
  print ""
}
NR == 1 && /^---[ \t]*$/ { front = 1; print "  " MUTED $0 RST; next }
front { print "  " MUTED $0 RST; if (/^---[ \t]*$/ || /^\.\.\.[ \t]*$/) front = 0; next }
infence {
  if ($0 ~ "^[ \t]*" fencemark "[ \t]*$") { infence = 0; fence_close(fencelang); next }
  line = $0; gsub(/\t/, "    ", line); print line > TMP; next
}
/^[ \t]*(```|~~~)/ {
  fencemark = $0; sub(/^[ \t]*/, "", fencemark); fencemark = substr(fencemark, 1, 3)
  fencelang = $0; sub(/^[ \t]*(```|~~~)[ \t]*/, "", fencelang); sub(/[ \t{].*$/, "", fencelang)
  gsub(/[^A-Za-z0-9_+#.-]/, "", fencelang)
  infence = 1; fence_open(fencelang); next
}
/^#[ \t]/ {
  t = $0; sub(/^#[ \t]+/, "", t); sub(/[ \t]+#*[ \t]*$/, "", t)
  print ""; print "  " BOLD H1 osc66(inline(t, BOLD H1), SIZE ? 3 : 0) RST
  print "  " SIGNAL rep(HEAVY, W - 2) RST; print ""; next
}
/^##[ \t]/ {
  t = $0; sub(/^##[ \t]+/, "", t); sub(/[ \t]+#*[ \t]*$/, "", t)
  print ""; print "  " BOLD H2 osc66(inline(t, BOLD H2), SIZE ? 2 : 0, SIZE ? 3 : 0, 4) RST
  print "  " LINE rep(HZ, W - 2) RST; next
}
/^###[ \t]/ { t = $0; sub(/^###[ \t]+/, "", t); print ""; print "  " inline(t, BOLD H3); next }
/^####[ \t]/ { t = $0; sub(/^####[ \t]+/, "", t); print ""; print "  " inline(t, BOLD H4); next }
/^#####+[ \t]/ { t = $0; sub(/^#+[ \t]+/, "", t); print ""; print "  " inline(t, BOLD MUTED); next }
/^[ \t]*[-*_][ \t]*[-*_][ \t]*[-*_][-*_ \t]*$/ { print "  " LINE rep(HZ, W - 2) RST; next }
/^[ \t]*>/ { t = $0; sub(/^[ \t]*>[ \t]?/, "", t); print "  " SIGNAL BAR RST " " inline(t, ITAL MUTED); next }
/^[ \t]*[-*+][ \t]+\[[ xX]\][ \t]/ {
  ind = $0; sub(/[^ \t].*$/, "", ind); t = $0; sub(/^[ \t]*[-*+][ \t]+/, "", t)
  box = substr(t, 2, 1) == " " ? "[ ]" : "[x]"; sub(/^\[[ xX]\][ \t]*/, "", t)
  print "  " ind SIGNAL box RST " " inline(t, BODY); next
}
/^[ \t]*[-*+][ \t]+/ {
  ind = $0; sub(/[^ \t].*$/, "", ind); t = $0; sub(/^[ \t]*[-*+][ \t]+/, "", t)
  print "  " ind SIGNAL BUL RST " " inline(t, BODY); next
}
/^[ \t]*[0-9]+[.)][ \t]+/ {
  ind = $0; sub(/[^ \t].*$/, "", ind); t = $0; sub(/^[ \t]*/, "", t)
  num = t; sub(/[ \t].*$/, "", num); sub(/^[0-9]+[.)][ \t]+/, "", t)
  print "  " ind SIGNAL num RST " " inline(t, BODY); next
}
/^[ \t]*\|.*\|[ \t]*$/ {
  t = $0
  if (t ~ /^[ \t|:-]+$/) { gsub(/-/, HZ, t); gsub(/\|/, (U ? "┼" : "+"), t); print "  " LINE t RST; thead = 0; next }
  n = split(t, cell, "|"); out = ""
  for (k = 2; k < n; k++) out = out LINE VT RST inline(cell[k], (prevtable ? BODY : BOLD STRONG))
  print "  " out LINE VT RST; prevtable = 1; next
}
{ prevtable = 0 }
/^<!--/ { print "  " MUTED $0 RST; next }
/^[ \t]*$/ { print ""; next }
{ print "  " inline($0, BODY) }
END { if (infence) fence_close(fencelang) }
