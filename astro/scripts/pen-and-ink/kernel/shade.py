"""Tone-driven hatching: one light gives every surface a tone, and the tone sets the hatch spacing, the stroke shade
and the stroke weight. Strokes taper like a pen lifting off and are grouped per face, so a check can measure each
face's ink against its tone.
"""
import json
import math
import os
import random

# Mostly from above, a little from behind and to the right: in the 2:1 view the top reads lit (about 0.03), a +Y side
# dark (about 0.80), a +X end mid (about 0.53). A vector that made the +Y side 1.0 buried its details in black.
LIGHT = (0.205, -0.199, 0.958)

# The inks live in palette.json, never as literals here, so a site can bake in its own tokens (Scene(palette=...)).
# strong: outlines and the deepest strokes; soft: strokes on lightly shaded faces; deep: holes and wells; paper: faces.
# The default is warm ink on cream paper.
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "palette.json")) as _f:
    DEFAULT_PALETTE = json.load(_f)


def hex_tuple(h):
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


def tuple_hex(c):
    return "#%02X%02X%02X" % tuple(int(round(v)) for v in c)


def complete(palette):
    """A palette with every key, the defaults filling any it lacks."""
    out = dict(DEFAULT_PALETTE)
    out.update(palette or {})
    return out


OUTLINE = DEFAULT_PALETTE["outline"]
DEEP = DEFAULT_PALETTE["deep"]
PAPER = DEFAULT_PALETTE["paper"]

T_MIN = 0.15      # below this tone a face stays bare paper
T_CROSS = 0.86    # above this tone the darker half of a face gets a second direction
JITTER = 0.06     # each stroke's shade varies by up to this much tone
LEVELS = 12       # shade buckets per face, to keep the SVG small


def _norm(v):
    m = math.sqrt(sum(c * c for c in v)) or 1.0
    return tuple(c / m for c in v)


def tone(n, light=LIGHT):
    """0 = fully lit, 1 = darkest. A wrapped Lambert term, so faces turned away from the light still differ."""
    n, l = _norm(n), _norm(light)
    d = sum(n[i] * l[i] for i in range(3))
    return max(0.0, min(1.0, 1.0 - (d + 0.5) / 1.5))


def spacing(t):
    """World units between strokes at tone t: about 8.5 lit, about 1.9 in the deepest shadow."""
    return 8.5 - 6.6 * t


def width(t):
    """Half-width of a stroke's root in screen px at tone t."""
    return 0.30 + 0.55 * t


def shade_tuple(t, palette=None):
    """Stroke colour at tone t: the palette's soft ink at 0, its strong ink at 1, blended between."""
    p = complete(palette)
    a, b = hex_tuple(p["soft"]), hex_tuple(p["strong"])
    t = max(0.0, min(1.0, t))
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))


def shade_hex(t, palette=None):
    return tuple_hex(shade_tuple(t, palette))


def _len3(v):
    return math.sqrt(sum(c * c for c in v))


class Hatcher(object):
    """Collects tapered strokes into per-face groups. Call face() or stroke() any number of times, then flush()."""

    def __init__(self, P, seed=7, palette=None):
        self.P = P
        self.palette = complete(palette)
        self.rng = random.Random(seed)
        self.pending = []          # finished face groups waiting for flush()
        self._cur = None           # buckets of the face being built

    # -- building blocks ------------------------------------------------------------------------------------------
    def _begin(self):
        self._cur = {}

    def _stroke_into(self, a, b, t):
        j = self.rng.uniform(-JITTER, JITTER)
        q = round(max(0.0, min(1.0, t + j)) * LEVELS) / float(LEVELS)
        dx, dy = b[0] - a[0], b[1] - a[1]
        L = math.hypot(dx, dy) or 1.0
        w = width(q)
        nx, ny = -dy / L * w, dx / L * w
        e = (a[0] + dx * 0.97, a[1] + dy * 0.97)
        self._cur.setdefault(q, []).append("M%.1f,%.1f L%.1f,%.1f L%.1f,%.1f Z" % (
            a[0] + nx, a[1] + ny, a[0] - nx, a[1] - ny, e[0], e[1]))

    def _end(self, kind, t, area):
        paths = "".join('<path d="%s" fill="%s" stroke="none"></path>' % (" ".join(v), shade_hex(q, self.palette))
                        for q, v in sorted(self._cur.items()))
        self.pending.append('<g data-part="hatch" data-kind="%s" data-tone="%.3f" data-area="%.1f">%s</g>'
                            % (kind, t, area, paths))
        self._cur = None

    # -- public ---------------------------------------------------------------------------------------------------
    def stroke(self, a, b, t, kind="stroke"):
        """One tapered stroke between screen points a and b, in its own group."""
        self._begin()
        self._stroke_into(a, b, t)
        self._end(kind, t, 0.0)

    def face(self, p0, a, b, t, grad=0.0, gap=(1.5, 1.5), cross=True):
        """Hatch the parallelogram p0 + s*a + u*b (world). Strokes run along a and step along b.
        t is the face's tone (tone(normal)); grad is the tone change from u=0 to u=1, positive = darker toward u=1
        (use it toward a contact edge or away from the light); gap keeps (start, end) world units bare along a, the
        larger one at the edge that faces the light. Cross strokes cover only the darker half, past T_CROSS."""
        P = self.P
        La, Lb = _len3(a), _len3(b)
        if La == 0 or Lb == 0:
            return
        s0, s1 = gap[0] / La, 1.0 - gap[1] / La
        self._begin()
        u = 0.0
        while u < Lb:
            tl = t + grad * (u / Lb - 0.5)
            if tl < T_MIN:
                u += spacing(T_MIN)
                continue
            pa = tuple(p0[i] + b[i] * u / Lb + a[i] * s0 for i in range(3))
            pb = tuple(p0[i] + b[i] * u / Lb + a[i] * s1 for i in range(3))
            self._stroke_into(P(*pa), P(*pb), tl)
            u += spacing(tl)
        tdark = min(1.0, t + abs(grad) / 2.0)
        if cross and tdark > T_CROSS:
            u0, u1 = (0.5, 1.0) if grad >= 0 else (0.0, 0.5)
            v = 0.0
            while v < La:
                base = tuple(p0[i] + a[i] * v / La for i in range(3))
                A = tuple(base[i] + b[i] * u0 for i in range(3))
                B = tuple(base[i] + b[i] * u1 for i in range(3))
                self._stroke_into(P(*A), P(*B), tdark)
                v += spacing(tdark) * 1.5
        o, pa_, pb_ = P(*p0), P(*(p0[i] + a[i] for i in range(3))), P(*(p0[i] + b[i] for i in range(3)))
        area = abs((pa_[0] - o[0]) * (pb_[1] - o[1]) - (pa_[1] - o[1]) * (pb_[0] - o[0]))
        self._end("face", t, area)

    def contour(self, cx, cy, r, z0, z1, a0, a1, outward=True, gap=1.2, light=LIGHT):
        """Strokes wrapping a vertical cylinder (axis +Z at cx, cy, radius r) from z0 toward z1, for angles a0..a1.
        Each stroke takes the tone of the surface at its angle, and the angle step is spacing / r, so strokes bunch
        where the surface turns from the light. outward=False shades the inside of a ring (a well's wall)."""
        self._begin()
        a, ts = a0, []
        while a < a1:
            n = (math.cos(a), math.sin(a), 0.0) if outward else (-math.cos(a), -math.sin(a), 0.0)
            t = tone(n, light)
            if t >= T_MIN:
                self._stroke_into(self.P(cx + r * math.cos(a), cy + r * math.sin(a), z0 - gap if z1 < z0 else z0 + gap),
                                  self.P(cx + r * math.cos(a), cy + r * math.sin(a), z1), t)
                ts.append(t)
            a += spacing(max(t, T_MIN)) / r
        self._end("contour", sum(ts) / len(ts) if ts else 0.0, 0.0)

    def flush(self, clip=None):
        """Every pending group as one SVG string, wrapped in the clip-path url when given."""
        out = "".join(self.pending)
        self.pending = []
        return '<g clip-path="%s">%s</g>' % (clip, out) if clip else out
