"""The palette the lab's pen-and-ink plate is drawn in, read from the site's own token file. The site's own file,
never synced.

    python3 tokens.py palette light|dark   prints the kernel palette as JSON
    palette(theme) -> {key: hex}            strong, soft, outline, deep, paper for "light" or "dark"
    digest()       -> str                   sha256 of the raw declarations read, as the plate audit computes it
    TOKENS                                  kernel key -> CSS token name (the only colour source)

Only declarations written `--name: light-dark(#light, #dark);` in the first :root block are read; any other
form is an error, never a guess.
"""
import hashlib
import json
import os
import re
import sys

TOKENS = {
    "strong": "--pp-art-ink",
    "outline": "--pp-art-ink",
    "soft": "--pp-art-hatch-deep",
    "deep": "--pp-art-shade",
    "paper": "--pp-art-paper",
}
_PAIR = re.compile(r"^light-dark\(\s*(#[0-9a-fA-F]{6})\s*,\s*(#[0-9a-fA-F]{6})\s*\)$")


def css_path():
    here = os.path.dirname(os.path.abspath(__file__))
    return os.environ.get("PLATE_TOKENS") or os.path.join(here, "..", "..", "src", "styles", "tokens", "paper.css")


def _declarations():
    text = open(css_path(), encoding="utf-8").read()
    start = text.index("{", text.index(":root {"))
    depth = 0
    for j in range(start, len(text)):
        depth += {"{": 1, "}": -1}.get(text[j], 0)
        if depth == 0:
            block = re.sub(r"/\*.*?\*/", "", text[start + 1 : j], flags=re.S)
            return {m.group(1): m.group(2).strip() for m in re.finditer(r"(--[\w-]+)\s*:\s*([^;]+);", block)}
    raise ValueError("unclosed :root block")


def raw():
    decl = _declarations()
    missing = [n for n in TOKENS.values() if n not in decl]
    if missing:
        raise KeyError("tokens missing from %s: %s" % (css_path(), ", ".join(missing)))
    return {n: decl[n] for n in sorted(set(TOKENS.values()))}


def digest():
    lines = "\n".join("%s=%s" % (n, v) for n, v in raw().items())
    return hashlib.sha256(lines.encode("utf-8")).hexdigest()


def palette(theme):
    values, out = raw(), {}
    for key, name in TOKENS.items():
        m = _PAIR.match(values[name])
        if not m:
            raise ValueError("%s is not light-dark(#hex, #hex): %s" % (name, values[name]))
        out[key] = (m.group(1) if theme == "light" else m.group(2)).upper()
    return out


if __name__ == "__main__" and len(sys.argv) == 3 and sys.argv[1] == "palette":
    print(json.dumps(palette(sys.argv[2])))
