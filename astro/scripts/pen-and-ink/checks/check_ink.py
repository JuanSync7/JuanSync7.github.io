"""Checks for the pen-and-ink playbook. Judges the SVG a drawing wrote, never the code that wrote it.

python3 checks/check_ink.py DRAWING.svg --brief BRIEF.json

H1 tone sets the ink: ink coverage per hatched face rises with its tone, and a lit face stays bare.
H2 ink from the palette: every colour is a palette colour or a blend of its soft and strong inks, and stroke
   contrast with the paper rises with tone (the default palette is warm ink on cream; a site passes its own).
H3 no pattern hatching: no <pattern> fills, which hatch across the screen instead of along each face.
H4 fasteners seated: every fastener sits inside its host surface, clear of the edge.
H5 layers share the outline: every layer of a body has the body's plan.
H6 edges declared: every body says bevel, round, or sharp with a reason.
H7 openings have depth: every opening has a dark back and at least one inner wall.
H8 detail level met: the brief names a level, the identity features and references, and the drawing carries every
   pass that level needs.
H9 tubes do not twist: no tube outline crosses itself.

Exit 0 when every line passes, 1 when any fails, 2 on a bad input.
"""
import argparse
import json
import math
import os
import re
import sys
import xml.etree.ElementTree as ET

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from kernel.detail import LEVELS  # noqa: E402  (the level table is data the brief is judged against)

NS = "{http://www.w3.org/2000/svg}"
TRI = re.compile(r"M(-?[\d.]+),(-?[\d.]+) L(-?[\d.]+),(-?[\d.]+) L(-?[\d.]+),(-?[\d.]+) Z")
RGB = re.compile(r"rgb\((\d+),(\d+),(\d+)\)")
HEX = re.compile(r"#([0-9A-Fa-f]{6})\b")


def _rank(xs):
    order = sorted(range(len(xs)), key=lambda i: xs[i])
    r = [0.0] * len(xs)
    i = 0
    while i < len(order):
        j = i
        while j + 1 < len(order) and xs[order[j + 1]] == xs[order[i]]:
            j += 1
        for k in range(i, j + 1):
            r[order[k]] = (i + j) / 2.0
        i = j + 1
    return r


def spearman(a, b):
    ra, rb = _rank(a), _rank(b)
    n = len(a)
    ma, mb = sum(ra) / n, sum(rb) / n
    num = sum((ra[i] - ma) * (rb[i] - mb) for i in range(n))
    den = math.sqrt(sum((x - ma) ** 2 for x in ra) * sum((x - mb) ** 2 for x in rb)) or 1.0
    return num / den


def _pts(s):
    out = []
    for tok in (s or "").split():
        x, y = tok.split(",")
        out.append((float(x), float(y)))
    return out


def _inside(pt, poly, margin):
    x, y = pt
    hit = False
    n = len(poly)
    for i in range(n):
        (x1, y1), (x2, y2) = poly[i], poly[(i + 1) % n]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            hit = not hit
    if not hit:
        return False
    for i in range(n):
        (x1, y1), (x2, y2) = poly[i], poly[(i + 1) % n]
        ex, ey = x2 - x1, y2 - y1
        L2 = ex * ex + ey * ey or 1.0
        t = max(0.0, min(1.0, ((x - x1) * ex + (y - y1) * ey) / L2))
        if math.hypot(x - (x1 + ex * t), y - (y1 + ey * t)) < margin:
            return False
    return True


def _near(pt, poly, d):
    n = len(poly)
    for i in range(n):
        (x1, y1), (x2, y2) = poly[i], poly[(i + 1) % n]
        ex, ey = x2 - x1, y2 - y1
        L2 = ex * ex + ey * ey or 1.0
        t = max(0.0, min(1.0, ((pt[0] - x1) * ex + (pt[1] - y1) * ey) / L2))
        if math.hypot(pt[0] - (x1 + ex * t), pt[1] - (y1 + ey * t)) < d:
            return True
    return False


def _crosses(a, b, c, d):
    def o(p, q, r):
        return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
    return (o(a, b, c) * o(a, b, d) < 0) and (o(c, d, a) * o(c, d, b) < 0)


def _lum(rgb):
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]


def _data(el, key):
    return el.get("data-" + key)


def _hex(h):
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


def default_palette():
    here = os.path.dirname(os.path.abspath(__file__))
    with open(os.path.join(here, "..", "kernel", "palette.json")) as f:
        return json.load(f)


def _on_blend(c, a, b, tol=3.0):
    """True when colour c lies on the straight blend from a to b, within tol per channel."""
    d = [b[i] - a[i] for i in range(3)]
    dd = sum(x * x for x in d) or 1.0
    t = max(0.0, min(1.0, sum((c[i] - a[i]) * d[i] for i in range(3)) / dd))
    return all(abs(c[i] - (a[i] + d[i] * t)) <= tol for i in range(3))


def run(svg_text, brief, min_area=300.0, min_rho=0.6, min_faces=4, palette=None):
    """Every check as (name, passed, detail)."""
    pal = dict(default_palette())
    pal.update(palette or {})
    paper = _hex(pal["paper"])
    root = ET.fromstring(svg_text)
    els = list(root.iter())
    by_id = dict((e.get("id"), e) for e in els if e.get("id"))
    res = []

    faces = [e for e in els if _data(e, "part") == "hatch" and _data(e, "kind") == "face"]
    rows = []
    for g in faces:
        area = float(_data(g, "area") or 0)
        if area < min_area:
            continue
        ink, shades = 0.0, []
        for p in g.iter(NS + "path"):
            m = RGB.match(p.get("fill") or "")
            for t in TRI.findall(p.get("d") or ""):
                a = [float(v) for v in t]
                ink += abs((a[2] - a[0]) * (a[5] - a[1]) - (a[3] - a[1]) * (a[4] - a[0])) / 2.0
                c = tuple(int(v) for v in m.groups()) if m else (_hex(p.get("fill")) if HEX.match(p.get("fill") or "") else None)
                if c:
                    shades.append(abs(_lum(c) - _lum(paper)))
        rows.append((float(_data(g, "tone")), ink / area, sum(shades) / len(shades) if shades else None))
    if len(rows) < min_faces:
        res.append(("H1 tone sets the ink", False, "only %d hatched face(s) over %.0f px2, need %d" % (len(rows), min_area, min_faces)))
    else:
        rho = spearman([r[0] for r in rows], [r[1] for r in rows])
        lit_inked = [r for r in rows if r[0] < 0.15 and r[1] > 0.02]
        res.append(("H1 tone sets the ink", rho >= min_rho and not lit_inked,
                    "%d faces, rank correlation tone to ink %.2f (need %.2f), lit faces carrying ink: %d"
                    % (len(rows), rho, min_rho, len(lit_inked))))

    named = set(_hex(pal[k]) for k in ("paper", "outline", "deep", "strong", "soft"))
    soft, strong = _hex(pal["soft"]), _hex(pal["strong"])
    stray = set()
    for e in els:
        for attr in ("fill", "stroke"):
            v = e.get(attr) or ""
            m = RGB.match(v)
            if m:
                c = tuple(int(x) for x in m.groups())
            elif HEX.match(v):
                c = _hex(v)
            else:
                continue
            if c not in named and not _on_blend(c, soft, strong):
                stray.add(v)
    shaded = [(r[0], r[2]) for r in rows if r[2] is not None]
    rho2 = spearman([s_[0] for s_ in shaded], [s_[1] for s_ in shaded]) if len(shaded) >= min_faces else 0.0
    res.append(("H2 ink from the palette", not stray and rho2 >= min_rho,
                "colours off the palette: %s; rank correlation tone to stroke contrast %.2f (need %.2f)"
                % (sorted(stray) or "none", rho2, min_rho)))

    pats = [e for e in els if e.tag == NS + "pattern"]
    res.append(("H3 no pattern hatching", not pats, "%d <pattern> element(s)" % len(pats)))

    bad = []
    fas = [e for e in els if _data(e, "part") == "fastener"]
    for e in fas:
        host = by_id.get(_data(e, "host"))
        at = _pts(_data(e, "at"))[0]
        r = float(_data(e, "r") or 0)
        holes = [_pts(h) for h in (_data(host, "holes") or "").split("|") if h.strip()] if host is not None else []
        if host is None or not _inside(at, _pts(_data(host, "plan")), r) or any(
                _inside(at, h, 0) or _near(at, h, r) for h in holes):
            bad.append("%s on %s" % (_data(e, "at"), _data(e, "host")))
    res.append(("H4 fasteners seated", not bad, "%d fastener(s), off their host: %s" % (len(fas), bad or "none")))

    bad = []
    layers = [e for e in els if _data(e, "part") == "layer"]
    for e in layers:
        body = by_id.get(_data(e, "body"))
        a, b = _pts(_data(e, "plan")), _pts(_data(body, "plan")) if body is not None else []
        if len(a) != len(b) or any(math.hypot(p[0] - q[0], p[1] - q[1]) > 0.5 for p, q in zip(a, b)):
            bad.append(_data(e, "body"))
    res.append(("H5 layers share the outline", not bad, "%d layer(s), off their body's plan: %s" % (len(layers), bad or "none")))

    bodies = [e for e in els if _data(e, "part") == "body"]
    bad = [e.get("id") for e in bodies
           if not (_data(e, "edges") in ("bevel", "round") or ((_data(e, "edges") or "").startswith("sharp:")
                                                                and len(_data(e, "edges")) > 10))]
    res.append(("H6 edges declared", bool(bodies) and not bad,
                "%d bod(ies), undeclared or sharp with no reason: %s" % (len(bodies), bad or ("none" if bodies else "no body declared"))))

    ops = [e for e in els if _data(e, "part") == "opening"]
    bad = []
    for i, e in enumerate(ops):
        kinds = [_data(x, "part") for x in e.iter()]
        if "back" not in kinds or "inner-wall" not in kinds:
            bad.append(i)
    res.append(("H7 openings have depth", not bad, "%d opening(s), missing a back or a wall: %s" % (len(ops), bad or "none")))

    passes = (root.get("data-passes") or "").split()
    if brief is None:
        res.append(("H8 detail level met", False, "no brief given (--brief)"))
    else:
        level = brief.get("level")
        miss = [p for p in LEVELS[level]["passes"] if p not in passes] if level in LEVELS else ["unknown level %r" % (level,)]
        if not brief.get("identity"):
            miss.append("identity features")
        if level in ("illustration", "showcase") and not brief.get("references"):
            miss.append("references")
        res.append(("H8 detail level met", not miss, "level %s, passes carried: %s; missing: %s" % (level, " ".join(passes), miss or "none")))

    bad = []
    tubes = [e for e in els if _data(e, "part") == "tube"]
    for k, e in enumerate(tubes):
        pts = _pts(_data(e, "outline"))
        n = len(pts)
        segs = [(pts[i], pts[(i + 1) % n]) for i in range(n)]
        hit = False
        for i in range(n):
            for j in range(i + 2, n):
                if i == 0 and j == n - 1:
                    continue
                if _crosses(segs[i][0], segs[i][1], segs[j][0], segs[j][1]):
                    hit = True
                    break
            if hit:
                break
        if hit:
            bad.append(k)
    res.append(("H9 tubes do not twist", not bad, "%d tube(s), crossing themselves: %s" % (len(tubes), bad or "none")))
    return res


def main(argv=None):
    ap = argparse.ArgumentParser(description="pen-and-ink checks")
    ap.add_argument("svg")
    ap.add_argument("--brief")
    ap.add_argument("--min-area", type=float, default=300.0, help="smallest hatched face H1 and H2 judge, in screen px2")
    ap.add_argument("--min-rho", type=float, default=0.6, help="rank correlation H1 and H2 require")
    ap.add_argument("--palette", help="JSON of the palette the drawing was made in (default: kernel/palette.json)")
    a = ap.parse_args(argv)
    try:
        text = open(a.svg).read()
        brief = json.load(open(a.brief)) if a.brief else None
        palette = json.load(open(a.palette)) if a.palette else None
    except (IOError, ValueError) as e:
        print("check_ink: cannot read input: %s" % e)
        return 2
    res = run(text, brief, a.min_area, a.min_rho, palette=palette)
    for name, ok, detail in res:
        print("%s %s: %s" % ("PASS" if ok else "FAIL", name, detail))
    failed = sum(1 for _, ok, _ in res if not ok)
    print("check_ink: %d check(s), %d failed" % (len(res), failed))
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
