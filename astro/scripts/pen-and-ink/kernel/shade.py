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
T_CROSS = 0.80    # around this tone a face's cross hatching fades in (v1.1: feathered, no edge)
S_MAX = 4.0       # world units: strokes are never further apart than this; lighter tones fade by ink instead
T_FADE = 0.06     # below this a face is bare paper; from here to T_INK the strokes go from no ink to full ink
T_INK = 0.45
X_FADE = 0.08    # half-width of the tone band over which the cross strokes stop, one by one
JITTER = 0.06     # each stroke's shade varies by up to this much tone
LEVELS = 12       # shade buckets per face, to keep the SVG small


def _smooth(a, b, x):
    x = max(0.0, min(1.0, (x - a) / (b - a)))
    return x * x * (3 - 2 * x)


END_PLAY = 0.0        # how far long cross strokes may end off the sloped line: off, the owner chose the clean fade
PLAY_FROM, PLAY_FULL = 60.0, 260.0   # screen px: shorter strokes keep a clean end, longer ones may vary


def end_play(a, b):
    """How far a stroke's end may wander off the sloped line the key sets, 0..1, from its length on screen.
    A long stroke can end unevenly (light bends more at edges, and the length hides it); a short stroke whose
    end wanders reads as a wave, so it keeps a clean end (R-INK-25)."""
    L = math.hypot(b[0] - a[0], b[1] - a[1])
    return max(0.0, min(1.0, (L - PLAY_FROM) / (PLAY_FULL - PLAY_FROM)))


def ink_for(t):
    """How much ink a stroke at tone t carries: none at T_FADE, full from T_INK, eased between (R-INK-19)."""
    x = max(0.0, min(1.0, (t - T_FADE) / (T_INK - T_FADE)))
    return x * x * (3 - 2 * x)


def _norm(v):
    m = math.sqrt(sum(c * c for c in v)) or 1.0
    return tuple(c / m for c in v)


def tone(n, light=LIGHT):
    """0 = fully lit, 1 = darkest. A wrapped Lambert term, so faces turned away from the light still differ."""
    n, l = _norm(n), _norm(light)
    d = sum(n[i] * l[i] for i in range(3))
    return max(0.0, min(1.0, 1.0 - (d + 0.5) / 1.5))


def spacing(t):
    """World units between strokes at tone t: about 8.5 lit, about 1.9 in the deepest shadow. A tone past 1 (a key very near, a large grad) is as dark as 1:
    a step of zero or less would never end a face."""
    return 8.5 - 6.6 * min(t, 1.0)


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
        self.key = None            # a placed key light (Scene(key=...)): its tone field across every face
        self.pending = []          # finished face groups waiting for flush()
        self._cur = None           # buckets of the face being built

    # -- building blocks ------------------------------------------------------------------------------------------
    def _begin(self):
        self._cur = {}

    def _stroke_into(self, a, b, t, ink=1.0):
        """One tapered stroke at tone t; ink (0..1) is how much ink the pen leaves, for the light end of the range."""
        j = self.rng.uniform(-JITTER, JITTER)
        q = round(max(0.0, min(1.0, t + j)) * LEVELS) / float(LEVELS)
        dx, dy = b[0] - a[0], b[1] - a[1]
        L = math.hypot(dx, dy) or 1.0
        w = width(q)
        nx, ny = -dy / L * w, dx / L * w
        e = (a[0] + dx * 0.97, a[1] + dy * 0.97)
        self._cur.setdefault((q, round(ink * 10) / 10.0), []).append("M%.1f,%.1f L%.1f,%.1f L%.1f,%.1f Z" % (
            a[0] + nx, a[1] + ny, a[0] - nx, a[1] - ny, e[0], e[1]))

    def ribbon(self, pts, tones, taper=(0.35, 0.0), fades=None, lin=False, wmul=1.0):
        """One stroke through several screen points whose tone changes along it: each piece is a quad in its own
        (shade, ink) bucket. Width and ink follow the tone, times a fade (0..1) per point when given, so a stroke
        can thin and pale out along its length (the gradient and tapered fade). lin tapers it from its start to
        a point at its end, like v1's single stroke; otherwise only the ends taper (taper = start, end)."""
        n = len(pts)
        fades = fades or [1.0] * n
        ws = []
        for i in range(n):
            if lin:
                f = 1.0 - 0.97 * i / (n - 1.0)
            else:
                f = taper[0] if i == 0 else (taper[1] if i == n - 1 else 1.0)
            ws.append(width(tones[i]) * f * (0.35 + 0.65 * fades[i]) * wmul)
        for i in range(n - 1):
            tm = (tones[i] + tones[i + 1]) / 2.0
            fm = (fades[i] + fades[i + 1]) / 2.0
            ink = round(ink_for(tm) * fm * 10) / 10.0
            if ink <= 0:
                continue
            q = round(max(0.0, min(1.0, tm)) * LEVELS) / float(LEVELS)
            a, b = pts[i], pts[i + 1]
            dx, dy = b[0] - a[0], b[1] - a[1]
            L = math.hypot(dx, dy) or 1.0
            nx, ny = -dy / L, dx / L
            w0, w1 = ws[i], ws[i + 1]
            self._cur.setdefault((q, ink), []).append("M%.1f,%.1f L%.1f,%.1f L%.1f,%.1f L%.1f,%.1f Z" % (
                a[0] + nx * w0, a[1] + ny * w0, b[0] + nx * w1, b[1] + ny * w1,
                b[0] - nx * w1, b[1] - ny * w1, a[0] - nx * w0, a[1] - ny * w0))

    def _end(self, kind, t, area):
        paths = "".join('<path d="%s" fill="%s"%s stroke="none"></path>' % (
            " ".join(v), shade_hex(q, self.palette), "" if k >= 1 else ' fill-opacity="%.1f"' % k)
            for (q, k), v in sorted(self._cur.items()) if k > 0)
        self.pending.append('<g data-part="hatch" data-kind="%s" data-tone="%.3f" data-area="%.1f">%s</g>'
                            % (kind, t, area, paths))
        self._cur = None

    # -- public ---------------------------------------------------------------------------------------------------
    def stroke(self, a, b, t, kind="stroke"):
        """One tapered stroke between screen points a and b, in its own group."""
        self._begin()
        self._stroke_into(a, b, t)
        self._end(kind, t, 0.0)

    def key_term(self, p, vertical):
        """What the placed key adds to a face's flat tone at world point p: darker with distance from the key, and
        darker near the ground on a wall (contact). Smooth over a flat face, so equal tones lie on straight lines."""
        k = self.key
        d = math.sqrt(sum((k["pos"][i] - p[i]) ** 2 for i in range(3)))
        term = k["fall"] * (d - k["d0"]) / k["d0"]
        if vertical:
            term += k["ao"] * math.exp(-max(0.0, p[2]) / k["ao_reach"])
        return term

    def face(self, p0, a, b, t, grad=0.0, gap=(1.5, 1.5), cross=True):
        """Hatch the parallelogram p0 + s*a + u*b (world). Strokes run along a and step along b.
        t is the face's tone (tone(normal)). With a key placed (Scene(key=...)) every point adds key_term less its
        value at the face's middle, so the face keeps its mean tone and the key sets the slope of the gradient
        across it; grad is then not used. Without a key, grad is the tone change from u=0 to u=1 as in v1.
        Strokes never sit more than S_MAX apart: lighter tone is shown by thinner, paler ink. Cross strokes run
        along b and fade in by ink and width where the tone passes T_CROSS, along the straight, sloped line the
        key sets. A long cross stroke may end a little off that line (R-INK-25), a short one never does.
        This is the look the owner chose on 12 December 2026."""
        P = self.P
        La, Lb = _len3(a), _len3(b)
        if La == 0 or Lb == 0:
            return
        W3 = lambda sv, uv: tuple(p0[i] + a[i] * sv + b[i] * uv for i in range(3))  # noqa: E731
        if self.key is None:
            field = lambda sv, uv: t + grad * (uv - 0.5)                            # noqa: E731
        else:
            nz = a[0] * b[1] - a[1] * b[0]
            nrm = math.sqrt((a[1] * b[2] - a[2] * b[1]) ** 2 + (a[2] * b[0] - a[0] * b[2]) ** 2 + nz ** 2) or 1.0
            vertical = abs(nz) / nrm < 0.5
            mid = self.key_term(W3(0.5, 0.5), vertical)
            field = lambda sv, uv: t + self.key_term(W3(sv, uv), vertical) - mid    # noqa: E731
        s0, s1 = gap[0] / La, 1.0 - gap[1] / La
        self._begin()
        u = 0.0
        while u < Lb:
            uv = u / Lb
            ss = [s0 + (s1 - s0) * k / 5.0 for k in range(6)]
            tones = [field(sv, uv) for sv in ss]
            tm = sum(tones) / 6.0
            if max(tones) >= T_FADE:
                self.ribbon([P(*W3(sv, uv)) for sv in ss], tones, lin=True)
            u += min(spacing(max(tm, T_FADE)), S_MAX)
        if cross:
            v, kk = 0.0, 0
            while v < La:
                sv = v / La
                uu = [k / 13.0 for k in range(14)]
                tones = [field(sv, x) for x in uu]
                off = X_FADE * 0.9 * END_PLAY * end_play(P(*W3(sv, 0.0)), P(*W3(sv, 1.0))) * ((kk * 0.6180339887) % 1.0 - 0.5) * 2
                kk += 1
                fades = [_smooth(T_CROSS - X_FADE + off, T_CROSS + X_FADE + off, tk) for tk in tones]
                if max(fades) > 0.02:
                    self.ribbon([P(*W3(sv, x)) for x in uu], tones, taper=(1.0, 1.0), fades=fades)
                v += min(spacing(max(tones)), S_MAX) * 1.5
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
            if t >= T_FADE:
                self._stroke_into(self.P(cx + r * math.cos(a), cy + r * math.sin(a), z0 - gap if z1 < z0 else z0 + gap),
                                  self.P(cx + r * math.cos(a), cy + r * math.sin(a), z1), t, ink_for(t))
                ts.append(t)
            a += min(spacing(max(t, T_FADE)), S_MAX) / r
        self._end("contour", sum(ts) / len(ts) if ts else 0.0, 0.0)

    def flush(self, clip=None):
        """Every pending group as one SVG string, wrapped in the clip-path url when given."""
        out = "".join(self.pending)
        self.pending = []
        return '<g clip-path="%s">%s</g>' % (clip, out) if clip else out
