# The last-resort highlighter (POSIX awk, so mawk on Ubuntu works): line comments, strings,
# numbers and the keywords most languages share. Variables K S C N R are the escapes.
BEGIN {
  n = split("if else elif fi then for while do done case esac in return function def class import from " \
    "export const let var fn pub struct enum match break continue not and or try catch except finally " \
    "raise throw new async await yield with as use mod impl trait type interface package local static " \
    "public private protected void int char bool float double string true false null None nil True False " \
    "self this super module end begin always assign wire reg logic input output parameter", kw, " ")
  for (i = 1; i <= n; i++) isk[kw[i]] = 1
}
function word(c) { return c ~ /[A-Za-z0-9_]/ }
{
  line = $0; out = ""; i = 1; L = length(line)
  while (i <= L) {
    c = substr(line, i, 1); two = substr(line, i, 2)
    if (c == "#" || two == "//" || two == "--" && i == 1) {
      out = out C substr(line, i) R; break
    }
    if (c == "\"" || c == "'" || c == "`") {
      j = i + 1
      while (j <= L && substr(line, j, 1) != c) { if (substr(line, j, 1) == "\\") j++; j++ }
      out = out S substr(line, i, j - i + 1) R; i = j + 1; continue
    }
    if (c ~ /[0-9]/ && (i == 1 || !word(substr(line, i - 1, 1)))) {
      j = i; while (j <= L && substr(line, j, 1) ~ /[0-9A-Fa-fxX._]/) j++
      out = out N substr(line, i, j - i) R; i = j; continue
    }
    if (c ~ /[A-Za-z_]/) {
      j = i; while (j <= L && word(substr(line, j, 1))) j++
      w = substr(line, i, j - i)
      out = out (w in isk ? K w R : w); i = j; continue
    }
    out = out c; i++
  }
  print out
}
