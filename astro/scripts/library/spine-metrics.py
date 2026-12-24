"""The spine title's font, measured once: Manrope at the weight a binder's spine sets its title in,
its advance widths for every character a title may use, written to
src/components/library/archive/spine-metrics.json for the spine kernel (spine.ts).

    python3 scripts/library/spine-metrics.py            write the table
    python3 scripts/library/spine-metrics.py --check    compare, exit 1 when the table is stale

Needs fontTools and brotli (pip install fonttools brotli). The font is the one the page loads,
@fontsource-variable/manrope's latin file, pinned at the weight the spine uses (--pp-w-statement).
"""
import io
import json
import re
import sys
from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

APP = Path(__file__).resolve().parents[2]
FONT = APP / "node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2"
OUT = APP / "src/components/library/archive/spine-metrics.json"
TOKENS = APP / "src/styles/tokens/paper.css"
# Every character a title may use: printable ASCII and the typographic marks titles do use.
CHARS = [chr(c) for c in range(0x20, 0x7F)] + list("‘’“”–—…·é")


def weight() -> int:
    m = re.search(r"--pp-w-statement:\s*(\d+)", TOKENS.read_text())
    if not m:
        raise SystemExit("spine-metrics: --pp-w-statement not found in tokens/paper.css")
    return int(m.group(1))


def table() -> dict:
    w = weight()
    font = TTFont(io.BytesIO(FONT.read_bytes()))
    font = instancer.instantiateVariableFont(font, {"wght": w})
    cmap, hmtx = font.getBestCmap(), font["hmtx"]
    adv = {}
    for ch in CHARS:
        g = cmap.get(ord(ch))
        if g is not None:
            adv[ch] = hmtx[g][0]
    return {
        "font": "Manrope",
        "source": FONT.name,
        "weight": w,
        "unitsPerEm": font["head"].unitsPerEm,
        "advance": adv,
    }


def main() -> None:
    text = json.dumps(table(), ensure_ascii=False, indent=1, sort_keys=True) + "\n"
    if "--check" in sys.argv:
        if not OUT.exists() or OUT.read_text() != text:
            print("spine-metrics: the table is stale; run python3 scripts/library/spine-metrics.py")
            sys.exit(1)
        print(f"spine-metrics: {OUT.name} matches the font")
        return
    OUT.write_text(text)
    print(f"spine-metrics: wrote {len(table()['advance'])} advances to {OUT.relative_to(APP)}")


if __name__ == "__main__":
    main()
