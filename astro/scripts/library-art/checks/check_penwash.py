"""Checks for the pen-and-wash playbook.

python3 checks/check_penwash.py LIGHT.svg DARK.svg --tile-width 760
python3 checks/check_penwash.py --selftest LIGHT.svg   (a drawing with a pen picture: P5 and P8 to P11 each catch a planted fault)

P1 monoline weights: every stroke-width sits in the tiers WEIGHTS spans (hairline, line, accent).
P2 palette: every colour a mark, a style sheet, a filter or an animation names is a hex of the kernel palettes or mask white;
   a colour written any other way (a name, rgb(), hsl()) is off the palette.
P3 shadow + hatching: every hatched shape is masked by its own shadow and has a soft tone just before it.
P4 tile-safe hatching: the spacing of the patterns and of the ruled lines drawn for a tile makes them meet exactly at
the tile edges.
P5 shadows behind: every offset drop shadow is drawn before the shape that casts it.
P6 seamless tile: rendered right edge continues into the left edge like any interior column.
P7 theme parity: light and dark exports have the same structure.
P8 tone tiers: every explicit hatch group draws at its tier's line width, and the tiers run
   from light to deep as closer and never thicker lines (hatching kernel TONES).
P9 hatch or wash: no hatch group carries a wash of its own; a shadow is hatched or washed, never both
   (R-BAKE-1). The room's washes are the soft forms with no hatching on them; a curved path the
   kernel still shades the old way, a soft tone under a masked pattern, is held by P3 instead. A
   wash drawn as a shape of its own under a hatch is not seen here: it is read on the sheet.
P10 hand by scene: groups and outlines inside a picture are free hand (bowed lines); groups in
   the room are ruled (straight two-point lines).
P8 to P10 read both drawings.
P11 picture depth: in each pen picture the far band sits closer to the paper than the near band.

Exit 0 when every line passes, 1 when any fails, 2 when a drawing, the tokens or the renderer is missing or unreadable.
"""
import argparse
import math
import os
import re
import sys
import tempfile
import types
import xml.etree.ElementTree as ET

import numpy as np


def assemble():
    """`kernel` and `checks` are one package each, spread over three playbook folders here and copied into one folder on
    the site: this folder's files come first, then those of the other two beside it."""
    own = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    roots = [own] + [os.path.join(os.path.dirname(own), p) for p in ("art_render", "pen_and_wash", "graphite_pencil")]
    for name in ("kernel", "checks"):
        package = types.ModuleType(name)
        package.__path__ = [os.path.join(r, name) for r in roots if os.path.isdir(os.path.join(r, name))]
        sys.modules[name] = package


def refuse(why):
    print(f"check_penwash: {why}", file=sys.stderr)
    sys.exit(2)


assemble()
try:
    from checks.common import Report, read, render, luminance, judge
    from kernel.hatching import TONES
    from kernel.penwash import LIGHT, DARK
    from kernel.tokens import palette
except ModuleNotFoundError as e:
    if (e.name or "").split(".")[0] not in ("kernel", "checks"):
        raise
    refuse(f"{e.name} is missing; keep the playbooks art_render, pen_and_wash and graphite_pencil side by side")
except (OSError, KeyError, ValueError) as e:
    refuse(f"the colour tokens cannot be read ({e}); set PLATE_TOKENS to the site's tokens CSS file")

WEIGHTS = (0.5, 2.2)      # P1: the thinnest hairline and the thickest accent
EDGE_TIMES = 3            # P6: how many times the step between interior columns the step at the edge may be
EDGE_SLACK = 0.01         # P6: and this much luminance on top, for a tile with a flat interior
PARITY = (3, 0.01)        # P7: the elements the themes may differ by, or this share of them when that is more
SAME_WIDTH = 1e-6         # P8: how far a line's width may sit from its tier's
LIGHTEST = (2, 1)         # P8: the lightest tier's spacing is at most this many times the deepest's, plus this
BOWED = 0.9               # P10: the least share of a picture's free lines that bow
FAR_NEAR = ((0, 0.35, 1, 0.48), (0, 0.88, 1, 1.0))  # P11: the far and near bands of a picture that names none
PICTURE_ZOOM = 2.0        # P11: the zoom a picture's bands are read at

PICTURE_IDS = re.compile(r'id="pp\d+')

PAINTS = ("fill", "stroke", "stop-color", "flood-color", "lighting-color")
TIMED = ("animate", "animateColor", "set")  # here `fill` says what stays at the end, and the colours are the values
NO_PAINT = ("", "none", "inherit", "transparent", "context-fill", "context-stroke")
NOT_A_VALUE = re.compile(r"/\*.*?(?:\*/|\Z)|url\([^)]*(?:\)|\Z)|!\s*important", re.S | re.I)
DROP_SHADOW = re.compile(r"drop-shadow\(((?:[^()]|\([^()]*\))*)\)", re.I)
SHADOW_PART = re.compile(r"[^\s()]+\([^()]*\)|\S+")
LENGTH = re.compile(r"[-+]?[\d.]+[a-z]*", re.I)


def declared(css):
    """-> [(property, value)] of CSS text, a style attribute or a style sheet; a url() is no part of a value."""
    parts = [p.partition(":") for p in re.split("[{};]", NOT_A_VALUE.sub(" ", css))]
    return [(name.strip().lower(), value.strip()) for name, _, value in parts]


def paints(el):
    """-> [(property, colour)] for every colour one element names, as written: its attributes, then its style, which
    wins; a style sheet's rules; the values an animation gives a colour; the colour of a drop shadow."""
    name = str(el.tag).split("}")[-1]
    if name in TIMED:
        found = [(el.get("attributeName"), v.strip()) for k in ("from", "to", "by", "values") for v in (el.get(k) or "").split(";")]
    else:
        found = [d for k in PAINTS + ("filter",) for d in declared("%s:%s" % (k, el.get(k) or ""))]
        found += declared(el.get("style") or "") + declared(el.text or "" if name == "style" else "")
    shadows = [SHADOW_PART.findall(s) for prop, value in found if prop == "filter" for s in DROP_SHADOW.findall(value)]
    cast = [" ".join(p for p in parts if not LENGTH.fullmatch(p)) or "currentColor" for parts in shadows]
    return [(p, v) for p, v in found if p in PAINTS and v.lower() not in NO_PAINT] + [("filter", c) for c in cast]
# end of the colour reader


def colours(svg):
    """Every colour an SVG names, upper case, a three-digit hex as six."""
    found = {v.upper() for el in ET.fromstring(svg).iter() for _prop, v in paints(el)}
    return {"#" + "".join(2 * d for d in v[1:]) if re.fullmatch("#[0-9A-F]{3}", v) else v for v in found}


def strip_pictures(svg):
    """Remove graphite picture blocks; they follow the graphite playbook, not this one."""
    out, i = [], 0
    for m in re.finditer(r'<g clip-path="url\(#pp\d+c\)">', svg):
        if m.start() < i:
            continue
        depth, j = 0, m.start()
        for t in re.finditer(r"<g\b|</g>", svg[m.start():]):
            depth += 1 if t.group(0) == "<g" else -1
            if depth == 0:
                j = m.start() + t.end()
                break
        out.append(svg[i:m.start()])
        i = j
    out.append(svg[i:])
    return "".join(out)


def hatch_groups(svg):
    """Every explicit hatch group the hatching kernel wrote, with its tier, hand, line widths,
    points per line, whether a wash lies under it and whether it sits inside a picture."""
    pics = [(m.start(), _close(svg, m.start())) for m in re.finditer(r'<g [^>]*data-picture="pn\d+"', svg)]
    out = []
    for m in re.finditer(r'<g data-hatch="([^"]+)" data-hand="([^"]+)" data-group="(h\d+)">', svg):
        end = svg.index("</g>", m.end())
        inner = svg[m.end():end]
        if m.group(1) != "scumble" and m.group(1) not in map(str, TONES):
            raise ValueError(f"hatch group {m.group(3)} names a tier that does not exist: {m.group(1)}")
        out.append({
            "id": m.group(3), "tier": m.group(1), "hand": m.group(2),
            "widths": sorted({float(w) for w in re.findall(r'<(?:polyline|path)[^>]*stroke-width="([\d.]+)"', inner)}),
            "periods": [float(v) for v in re.findall(r'<path [^>]*data-period="([\d.]+)"', inner)],
            "unmeasured": sum("data-period=" not in tag for tag in re.findall(r"<(?:polyline|path)\b[^>]*>", inner)),
            "points": [len(p.split()) for p in re.findall(r'<polyline points="([^"]+)"', inner)]
                      + [len(sub.split("L")) for dd in re.findall(r'<path d="([^"]+)"', inner) for sub in dd.split("M") if sub],
            "wash": f'data-wash="{m.group(3)}"' in inner,
            "picture": any(a <= m.start() < b for a, b in pics),
        })
    written = len(re.findall(r"<g\b[^>]*\bdata-hatch=", svg))
    if written != len(out):
        raise ValueError(f"{written - len(out)} of {written} hatch groups are not written as the hatching kernel writes them")
    return out


def _close(svg, start):
    depth = 0
    for t in re.finditer(r"<g\b[^>]*>|</g>", svg[start:]):
        depth += -1 if t.group(0) == "</g>" else 1
        if depth == 0:
            return start + t.end()
    return len(svg)


def bands(svg, pid):
    """-> the far and the near band a picture names, or FAR_NEAR when it names none; one that is not a box with
    some area inside the picture cannot be judged."""
    m = re.search(rf'data-picture="{pid}"[^>]*data-far="([^"]*)" data-near="([^"]*)"', svg)
    named = tuple(tuple(map(float, g.split(","))) for g in m.groups()) if m else FAR_NEAR
    for box in named:
        if len(box) != 4 or not (0 <= box[0] < box[2] <= 1 and 0 <= box[1] < box[3] <= 1):
            raise ValueError(f"picture {pid} names a band that is not a box inside it: {box}")
    return named


def picture_depth(path, svg, theme):
    """For each pen picture: mean distance from the paper colour of its far band and of its near
    band, rendered at 2x. A picture names them as boxes (data-far, data-near: x0,y0,x1,y1 in
    fractions of the picture); one that names none is read at FAR_NEAR."""
    rects = [(m.group(1), *map(float, m.groups()[1:])) for m in re.finditer(
        r'<clipPath id="(pn\d+)c"><rect x="([\d.\-]+)" y="([\d.\-]+)" width="([\d.]+)" height="([\d.]+)"/>', svg)]
    if not rects:
        return []
    named = {r[0]: bands(svg, r[0]) for r in rects}
    pal = palette(theme)
    img = luminance(render(path, PICTURE_ZOOM, background=pal["ground"]))
    paper = luminance(np.array([[int(pal["paper"][i:i + 2], 16) / 255 for i in (1, 3, 5)]], dtype=np.float32))[0]
    out = []
    for pid, x, y, w, h in rects:
        far, near = named[pid]

        def band(x0, y0, x1, y1):
            edges = zip((y + h * y0, y + h * y1, x + w * x0, x + w * x1), (img.shape[0],) * 2 + (img.shape[1],) * 2)
            top, bottom, left, right = (max(0, min(int(PICTURE_ZOOM * v), size)) for v, size in edges)
            if top >= bottom or left >= right:
                raise ValueError(f"picture {pid} has a band with no pixel inside the drawing")
            r = img[top:bottom, left:right]
            return float(np.abs(r - paper).mean())
        out.append((pid, theme, band(*far), band(*near)))
    return out


def tile_width(text):
    """An argparse type: a width a tile can have, or 0 for none."""
    width = float(text)
    if not 0 <= width < math.inf:
        raise ValueError(text)
    return width


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("light")
    ap.add_argument("dark", nargs="?")
    ap.add_argument("--tile-width", type=tile_width, default=0, help="width of a repeating tile; 0 = not tiled")
    ap.add_argument("--selftest", action="store_true", help="plant a fault for P5 and each of P8 to P11 in LIGHT and catch it")
    a = ap.parse_args()
    if a.selftest:
        selftest(a.light)
    if a.dark is None:
        ap.error("the dark drawing is missing")
    rep = Report(f"pen-and-wash checks: {os.path.basename(a.light)} / {os.path.basename(a.dark)}")
    L, Dk = read(a.light), read(a.dark)
    body = strip_pictures(L)
    body = re.sub(r'<g data-role="logo".*?</g>', "", body, flags=re.S)       # the logo keeps its own scaled weights

    widths = [float(w) for w in re.findall(r'stroke-width="([\d.]+)"', body)]
    bad = sorted({w for w in widths if not WEIGHTS[0] <= w <= WEIGHTS[1] and w != 0})
    rep.add("P1 monoline weights", not bad, f"{len(widths)} strokes, out of tier: {bad or 'none'}")

    allowed = {v.upper() for P in (LIGHT, DARK) for v in P.values() if isinstance(v, str) and v.startswith("#")}
    allowed |= {"#FFFFFF"}  # a mask stencil's white, not a colour
    used = colours(strip_pictures(L)) | colours(strip_pictures(Dk))
    stray = sorted(used - allowed)
    rep.add("P2 palette", not stray, f"{len(used)} colours used, off-palette: {stray or 'none'}")

    hatched = re.findall(r'<(?:rect|polygon|path)\b[^>]*fill="url\(#(?:hatch2?|xhatch)\)"[^>]*/>', body)
    unmasked = [h for h in hatched if 'mask="url(#hm' not in h]
    pairs = len(re.findall(r'<(?:rect|polygon|path)\b[^>]*filter="url\(#wash\)"[^>]*/><(?:rect|polygon|path)\b[^>]*fill="url\(#(?:hatch2?|xhatch)\)"', body))
    rep.add("P3 shadow + hatching", not unmasked and pairs == len(hatched),
            f"{len(hatched)} hatched shapes, {len(unmasked)} unmasked, {pairs} with a tone beneath")

    if a.tile_width:
        bad_p = []
        for pid, w, ang in re.findall(r'<pattern id="(hatch2?|xhatch)" width="([\d.]+)"[^>]*rotate\((\d+)\)', L):
            period = float(w) * math.sqrt(2) if ang == "45" else float(w)
            n = a.tile_width / period
            if abs(n - round(n)) > 1e-3:
                bad_p.append(f"{pid}: {n:.3f} periods")
        ruled = [g for g in hatch_groups(L) if g["hand"] == "ruled" and g["tier"] != "scumble"]
        drawn = [(g["id"], v) for g in ruled for v in g["periods"]]
        bad_p += [f"{gid}: {a.tile_width / v:.3f} periods" for gid, v in drawn if abs(a.tile_width / v - round(a.tile_width / v)) > 1e-3]
        bad_p += [f"{g['id']}: {g['unmeasured']} ruled sets not drawn for a tile" for g in ruled if g["unmeasured"]]
        rep.add("P4 tile-safe hatching", not bad_p,
                "; ".join(bad_p[:5]) or f"all hatch periods divide {a.tile_width:g}, {len(drawn)} ruled sets measured")
    else:
        rep.add("P4 tile-safe hatching", True, "not a tile, skipped")

    judged, late = drop_shadows(body)
    rep.add("P5 shadows behind", not late, f"{judged} drop shadows, {len(late)} without a later casting shape" if late
            else f"{judged} drop shadows, all precede their shape")

    if a.tile_width:
        img = luminance(render(a.light, 1.0, background=palette("light")["ground"]))
        edge = np.abs(img[:, -1] - img[:, 0]).mean()
        inner = np.mean([np.abs(img[:, x + 1] - img[:, x]).mean() for x in range(40, img.shape[1] - 41, 37)])
        rep.add("P6 seamless tile", edge <= EDGE_TIMES * inner + EDGE_SLACK, f"edge step {edge:.4f} vs interior {inner:.4f}")
    else:
        rep.add("P6 seamless tile", True, "not a tile, skipped")

    cl, cd = len(re.findall(r"<[a-zA-Z]", L)), len(re.findall(r"<[a-zA-Z]", Dk))
    rep.add("P7 theme parity", abs(cl - cd) <= max(PARITY[0], PARITY[1] * cl), f"light {cl} elements, dark {cd}")

    groups = [dict(g, id=f"{g['id']} ({theme})") for theme, svg in (("light", L), ("dark", Dk)) for g in hatch_groups(svg)]
    wrong = [f"{g['id']}: tier {g['tier']} at {w}" for g in groups if g["tier"] != "scumble"
             for w in off_tier(g)]
    order = all(TONES[k][0] > TONES[k + 1][0] and TONES[k][1] >= TONES[k + 1][1] for k in range(1, max(TONES)))
    order = order and TONES[1][0] <= LIGHTEST[0] * TONES[max(TONES)][0] + LIGHTEST[1]   # the lightest never far apart
    rep.add("P8 tone tiers", not wrong and order,
            f"{len(groups)} hatch groups, off-tier widths: {wrong[:3] or 'none'}; tiers closer and finer as they deepen: {order}")

    washed = [g["id"] for g in groups if g["wash"]]
    rep.add("P9 hatch or wash", not washed, f"{len(groups)} hatch groups, any over a wash: {washed[:3] or 'none'}")

    bad_hand = [g["id"] for g in groups if wrong_hand(g)]
    bent_rules = [g["id"] for g in groups if g["hand"] == "ruled" and max(g["points"], default=2) > 2]
    free = [n for g in groups if g["hand"] == "free" and g["tier"] != "scumble" for n in g["points"]]
    bowed = sum(1 for n in free if n >= 3) / max(1, len(free))
    rep.add("P10 hand by scene", not bad_hand and not bent_rules and (not free or bowed >= BOWED),
            f"in the wrong hand: {bad_hand[:3] or 'none'}; bent ruled lines: {bent_rules[:3] or 'none'}; free lines bowed {bowed:.0%}")

    depth = picture_depth(a.light, L, "light") + picture_depth(a.dark, Dk, "dark")
    flat = [f"{pid} ({th}): far {f:.3f} near {n:.3f}" for pid, th, f, n in depth if f >= n]
    rep.add("P11 picture depth", not flat, f"{len(depth)} pictures, far not closer to the paper: {flat or 'none'}")
    sys.exit(1 if rep.print() else 0)


def drop_shadows(body):
    """-> (the drop shadows judged, the path starts of those whose casting shape is not drawn after them). A shadow is
    a translated group that opens with its path, behind the mask washify gives a hatched one."""
    judged, late = 0, []
    for m in re.finditer(r'<g transform="translate\([\d. ]+\)">(?:<mask\b.*?</mask>)?<path d="([^"]+)"', body, flags=re.S):
        judged += 1
        if body.find(f'd="{m.group(1)}"', _close(body, m.start())) == -1:
            late.append(m.group(1)[:24])
    return judged, late


def off_tier(g):
    """The line widths of a hatch group that are not its tier's."""
    return [w for w in g["widths"] if abs(w - TONES[int(g["tier"])][1]) > SAME_WIDTH]


def wrong_hand(g):
    return g["hand"] != ("free" if g["picture"] else "ruled")


def selftest(light):
    """P5 and P8 to P11 each still catch the drawing they exist to stop: a shadow drawn after its shape, a tier drawn at another width, a room hatch laid
    over a wash, a picture redrawn ruled, and a picture whose far band is its near one."""
    svg = read(light)
    lines = [g for g in hatch_groups(svg) if g["tier"] != "scumble"]
    pic, room = (next((g["id"] for g in lines if g["picture"] is inside), None) for inside in (True, False))
    if pic is None or room is None:
        refuse("the selftest needs a drawing with a pen picture and a hatched room round it")

    def groups(old, new, gid):
        """-> that group read from the drawing with the first `old` in it changed to `new`."""
        start = svg.rindex("<g ", 0, svg.index(f'data-group="{gid}"'))
        changed = svg[:start] + re.sub(old, new, svg[start:], count=1, flags=re.S)
        return next(g for g in hatch_groups(changed) if g["id"] == gid)

    swapped = re.sub(r'data-far="([^"]+)" data-near="([^"]+)"', r'data-far="\2" data-near="\1"', svg)
    with tempfile.TemporaryDirectory() as td:
        path = os.path.join(td, "swapped.svg")
        with open(path, "w", encoding="utf-8") as fh:
            fh.write(swapped)
        depth = picture_depth(path, swapped, "light")
    late = '<g transform="translate(4 4)"><mask id="late"><path d="M0,0 H1 V1Z"/></mask><path d="M0,0.5 H1.5 V1Z"/></g>'
    cases = {
        "P5 a shadow drawn after its shape": drop_shadows('<path d="M0,0.5 H1.5 V1Z"/>' + late)[1],
        "P8 a tier at another width": off_tier(groups(r'stroke-width="[\d.]+"', 'stroke-width="0.9"', pic)),
        "P9 a hatch laid over a wash": groups(">", f'><polygon points="0,0 1,0 1,1" data-wash="{room}"/>', room)["wash"],
        "P10 a picture drawn ruled": wrong_hand(groups('data-hand="free"', 'data-hand="ruled"', pic)),
        "P11 a far band darker than the near": [pid for pid, _theme, far, near in depth if far >= near],
    }
    for name, caught in cases.items():
        print(f"  [{'PASS' if caught else 'FAIL'}] selftest {name}: {'caught' if caught else 'NOT caught'}")
    sys.exit(0 if all(cases.values()) else 1)


if __name__ == "__main__":
    judge(main, refuse)
