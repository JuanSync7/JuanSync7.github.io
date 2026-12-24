"""Draws the lab's pen-and-ink plate in both themes and writes its images and manifest. The site's own file.

    python3 plate.py WORK_DIR PUBLIC_DIR PLATES_DIR

For each theme it draws the playbook's worked card (examples/gpu_card.py) in the site's art tokens, renders it
with rsvg-convert at 1x and 2x, saves WebP into PUBLIC_DIR/lab/, and writes PLATES_DIR/lab-pen-and-ink.json.
The SVGs it drew stay in WORK_DIR for build.sh to check.
"""
import json
import os
import re
import subprocess
import sys

from PIL import Image

from examples.gpu_card import draw
from tokens import TOKENS, digest, palette

ID = "lab-pen-and-ink"
STEM = "pen-and-ink-card"
WIDTH = 720
WEB = "/lab"


def main(work, public_dir, plates_dir):
    out_dir = os.path.join(public_dir, WEB.strip("/"))
    os.makedirs(out_dir, exist_ok=True)
    sources, sizes, size = {}, {}, None
    for theme in ("light", "dark"):
        svg = draw(palette(theme))
        path = os.path.join(work, "%s-%s.svg" % (STEM, theme))
        with open(path, "w") as f:
            f.write(svg)
        vb = [float(v) for v in re.search(r'viewBox="([^"]+)"', svg).group(1).split()]
        size = [WIDTH, int(round(WIDTH * vb[3] / vb[2]))]
        sources[theme] = {}
        for k in (1, 2):
            png = os.path.join(work, "%s-%s@%d.png" % (STEM, theme, k))
            subprocess.check_call(["rsvg-convert", "-w", str(size[0] * k), "-h", str(size[1] * k), path, "-o", png])
            name = "%s-%s-%dx.webp" % (STEM, theme, k)
            Image.open(png).save(os.path.join(out_dir, name), "WEBP", quality=82, method=6)
            sources[theme]["%dx" % k] = "%s/%s" % (WEB, name)
            sizes["%s-%dx" % (theme, k)] = os.path.getsize(os.path.join(out_dir, name))
    manifest = {
        "schema": "plate/1",
        "id": ID,
        "title": "Graphics card in pen and ink",
        "alt": "A dual-fan graphics card drawn in isometric pen and ink: two fans sunk in a raised frame, heat pipes "
               "bending into the fins, the slot connector's gold teeth and the port bracket, all shaded by hatching.",
        "group": "lab",
        "style": "pen-and-ink",
        "playbooks": ["pen-and-ink"],
        "kernel": "scripts/pen-and-ink",
        "sources": sources,
        "bytes": sizes,
        "tokens": sorted(set(TOKENS.values())),
        "palette": digest(),
        "anchors": {"size": size},
    }
    with open(os.path.join(plates_dir, ID + ".json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)


if __name__ == "__main__":
    main(*sys.argv[1:4])
