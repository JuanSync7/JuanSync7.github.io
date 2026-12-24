"""Pygments highlighting in the Juansync palette, at the terminal's colour depth.

Usage: hl.py PALETTE.json night|day DEPTH LANG [FILE...]
Exits 3 when Pygments is missing, so js-hl can fall back to its own highlighter.
"""
import json
import sys

try:
    from pygments import lex
    from pygments.lexers import get_lexer_by_name, get_lexer_for_filename, guess_lexer, TextLexer
    from pygments.token import Token
    from pygments.util import ClassNotFound
except ImportError:
    sys.exit(3)

palette_path, theme, depth, lang, *files = sys.argv[1:]
pal = json.load(open(palette_path, encoding="utf-8"))
th = pal[theme]
syn = th["syntax"]
depth = int(depth)
ANSI16 = {"comment": 90, "keyword": 91, "storage": 91, "function": 94, "string": 32, "number": 33,
          "constant": 33, "type": 36, "variable": 39, "parameter": 39, "property": 97, "operator": 90,
          "punctuation": 90, "tag": 91, "attribute": 35, "regex": 35, "escape": 35, "invalid": 31,
          "heading": 97, "link": 91, "inserted": 32, "deleted": 31, "changed": 33}


def sgr(role):
    if depth == 24:
        h = syn[role].lstrip("#")
        return "\x1b[38;2;%d;%d;%dm" % (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))
    if depth == 256:
        return "\x1b[38;5;%dm" % th["syntax256"][role]
    return "\x1b[%dm" % ANSI16.get(role, 39)


ROLE = [
    (Token.Comment, "comment", "\x1b[3m"),
    (Token.Keyword.Type, "type", ""),
    (Token.Keyword.Constant, "constant", ""),
    (Token.Keyword, "keyword", ""),
    (Token.Name.Function, "function", ""),
    (Token.Name.Class, "type", ""),
    (Token.Name.Builtin.Pseudo, "constant", ""),
    (Token.Name.Builtin, "function", ""),
    (Token.Name.Decorator, "attribute", ""),
    (Token.Name.Tag, "tag", ""),
    (Token.Name.Attribute, "attribute", ""),
    (Token.Name.Constant, "constant", ""),
    (Token.Name.Exception, "type", ""),
    (Token.Name.Namespace, "type", ""),
    (Token.Name.Property, "property", ""),
    (Token.Name.Variable, "variable", ""),
    (Token.Literal.String.Escape, "escape", ""),
    (Token.Literal.String.Regex, "regex", ""),
    (Token.Literal.String, "string", ""),
    (Token.Literal.Number, "number", ""),
    (Token.Operator.Word, "keyword", ""),
    (Token.Operator, "operator", ""),
    (Token.Punctuation, "punctuation", ""),
    (Token.Generic.Heading, "heading", "\x1b[1m"),
    (Token.Generic.Subheading, "heading", "\x1b[1m"),
    (Token.Generic.Inserted, "inserted", ""),
    (Token.Generic.Deleted, "deleted", ""),
    (Token.Generic.Strong, "heading", "\x1b[1m"),
    (Token.Error, "invalid", ""),
]
cache = {}


def style(tok):
    if tok not in cache:
        cache[tok] = ""
        for parent, role, extra in ROLE:
            if tok in parent:
                cache[tok] = extra + sgr(role)
                break
    return cache[tok]


def lexer_for(name, text):
    try:
        if lang:
            return get_lexer_by_name(lang, stripnl=False)
        if name:
            return get_lexer_for_filename(name, text, stripnl=False)
        return guess_lexer(text, stripnl=False)
    except ClassNotFound:
        return TextLexer(stripnl=False)


def show(name, text):
    out = sys.stdout
    for tok, val in lex(text, lexer_for(name, text)):
        st = style(tok)
        if not st:
            out.write(val)
            continue
        # keep colours from bleeding across lines (less, tmux and pagers start each line clean)
        out.write("\n".join(st + part + "\x1b[0m" if part else part for part in val.split("\n")))


try:
    if not files:
        show(None, sys.stdin.read())
    for f in files:
        with open(f, encoding="utf-8", errors="replace") as fh:
            show(f, fh.read())
except BrokenPipeError:
    sys.exit(0)
except OSError as e:
    print(f"js-hl: {e}", file=sys.stderr)
    sys.exit(1)
