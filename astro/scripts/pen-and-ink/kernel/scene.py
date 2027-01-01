"""The Scene: everything a hatched illustration is drawn with. Read kernel/INDEX.md, not this file.

Coordinates: world units, +X down-right, +Y down-left, +Z up (iso.py). A plane is named by the axis it faces and the
level it sits at: ("x", 465) is the face x = 465 looking toward +X; points on it are (u, v) = (y, z). ("y", 240) has
(u, v) = (x, z), and ("z", 80) has (u, v) = (x, y).

Every part that carries a pass marks it (detail.PASSES), and parts the checks read carry data- attributes.
"""
import html
import math
import re

from . import geom
from .detail import PASSES
from .iso import Iso, faces_viewer
from .shade import LIGHT, Hatcher, complete, shade_hex, tone

_PASS_NAMES = set(p for p, _ in PASSES)


def _plane(axis, level):
    if axis == "x":
        return lambda u, v, w=0.0: (level + w, u, v)
    if axis == "y":
        return lambda u, v, w=0.0: (u, level + w, v)
    if axis == "z":
        return lambda u, v, w=0.0: (u, v, level + w)
    raise ValueError("plane axis must be x, y or z, not %r" % (axis,))


def _world_normal(axis, nu, nv):
    return {"x": (0.0, nu, nv), "y": (nu, 0.0, nv), "z": (nu, nv, 0.0)}[axis]


def _near_edge(pt, poly, d):
    """True when pt is within d of any edge of poly."""
    n = len(poly)
    for i in range(n):
        (x1, y1), (x2, y2) = poly[i], poly[(i + 1) % n]
        ex, ey = x2 - x1, y2 - y1
        L2 = ex * ex + ey * ey or 1.0
        t = max(0.0, min(1.0, ((pt[0] - x1) * ex + (pt[1] - y1) * ey) / L2))
        if math.hypot(pt[0] - (x1 + ex * t), pt[1] - (y1 + ey * t)) < d:
            return True
    return False


_FACING = {"x": (1.0, 0.0, 0.0), "y": (0.0, 1.0, 0.0), "z": (0.0, 0.0, 1.0)}


def _fmt(pts):
    return " ".join("%.2f,%.2f" % (p[0], p[1]) for p in pts)


class Scene(object):
    def __init__(self, iso=None, light=LIGHT, palette=None, seed=7, key=None, subject=None, fall=0.35, ao=0.1,
                 ao_reach=12.0):
        self.iso = iso or Iso()
        self.P = self.iso.P
        self.light = light
        self.palette = complete(palette)
        self.paper = self.palette["paper"]
        self.outline = self.palette["outline"]
        self.deep = self.palette["deep"]
        self.ht = Hatcher(self.P, seed, self.palette)
        if key is not None:                                # the key light, placed in the scene (R-INK-16)
            d0 = math.sqrt(sum((key[i] - subject[i]) ** 2 for i in range(3)))
            self.ht.key = {"pos": tuple(key), "d0": d0, "fall": fall, "ao": ao, "ao_reach": ao_reach}
        self.items = []
        self.clips = []
        self.passes = set()
        self.hosts = {}
        self._cid = 0

    # ---- low level: screen strings -------------------------------------------------------------------------------
    def mark(self, name):
        if name not in _PASS_NAMES:
            raise ValueError("unknown pass %r" % (name,))
        self.passes.add(name)

    @staticmethod
    def d(pts, close=True):
        return "M" + " L".join("%.1f,%.1f" % (p[0], p[1]) for p in pts) + (" Z" if close else "")

    def poly(self, pts, fill=None, stroke=None, width=1.3, **data):
        """A closed shape through screen points. fill defaults to the paper; fill='none' leaves it open."""
        extra = "".join(' data-%s="%s"' % (k.replace("_", "-"), v) for k, v in data.items())
        return '<path d="%s" fill="%s" stroke="%s" stroke-width="%s"%s></path>' % (
            self.d(pts), self.paper if fill is None else fill, self.outline if stroke is None else stroke, width, extra)

    def line(self, pts, width=1.3, color=None):
        return '<path d="%s" fill="none" stroke="%s" stroke-width="%s"></path>' % (
            self.d(pts, False), self.outline if color is None else color, width)

    def lines(self, segs, width=0.55, color=None):
        return '<path d="%s" fill="none" stroke="%s" stroke-width="%s"></path>' % (
            " ".join("M%.1f,%.1f L%.1f,%.1f" % (a[0], a[1], b[0], b[1]) for a, b in segs),
            self.outline if color is None else color, width)

    def ink(self, t):
        """The stroke colour at tone t, for a hand-placed line that should shade like the hatching."""
        return shade_hex(t, self.palette)

    def clip(self, pts):
        """A clip path through screen points; returns its url() for clip-path."""
        self._cid += 1
        self.clips.append('<clipPath id="c%d"><path d="%s"></path></clipPath>' % (self._cid, self.d(pts)))
        return "url(#c%d)" % self._cid

    def group(self, items, clip=None, **data):
        extra = "".join(' data-%s="%s"' % (k.replace("_", "-"), v) for k, v in data.items())
        cp = ' clip-path="%s"' % clip if clip else ""
        return "<g%s%s>%s</g>" % (cp, extra, "".join(items))

    def add(self, *strings):
        self.items.extend(strings)

    def W(self, pts3):
        """Screen points of world points."""
        return [self.P(*p) for p in pts3]

    def tone(self, n):
        return tone(n, self.light)

    # ---- tone -----------------------------------------------------------------------------------------------------
    def hatch(self, p0, a, b, t, grad=0.0, gap=(1.5, 1.5), cross=True):
        """Hatch a world parallelogram at tone t (see shade.Hatcher.face). Collect, then flush() into a clip."""
        self.ht.face(p0, a, b, t, grad=grad, gap=gap, cross=cross)
        self.mark("tone")
        if grad:
            self.mark("contact")

    def contour(self, cx, cy, r, z0, z1, a0, a1, outward=True, gap=1.2):
        """Contour strokes round a vertical cylinder or inside a ring (see shade.Hatcher.contour)."""
        self.ht.contour(cx, cy, r, z0, z1, a0, a1, outward=outward, gap=gap, light=self.light)
        self.mark("tone")

    def flush(self, clip=None):
        return self.ht.flush(clip)

    # ---- bodies, surfaces and edges ----------------------------------------------------------------------------
    def body(self, name, plan, z0, z1, edges="bevel"):
        """Declare a solid by its plan outline and height. edges is 'bevel', 'round' or 'sharp:<reason>'. Its top is
        a host for fasteners. Every layer of it (layer()) must share this plan."""
        if not (edges in ("bevel", "round") or edges.startswith("sharp:")):
            raise ValueError("edges must be bevel, round or sharp:<reason>")
        self.hosts[name] = ("z", z1, list(plan), [])
        self.add('<g data-part="body" id="%s" data-plane="z" data-level="%.2f" data-plan="%s" data-edges="%s"></g>'
                 % (name, z1, _fmt(plan), edges))
        self.mark("silhouette")
        if edges in ("bevel", "round"):
            self.mark("edges")

    def layer(self, body, plan, z0, z1):
        """Declare a layer of a body (a board, a backplate). Draw it on the body's plan: the check compares them."""
        self.add('<g data-part="layer" data-body="%s" data-plan="%s"></g>' % (body, _fmt(plan)))

    def host(self, name, axis, level, outline, holes=()):
        """Declare a flat surface that fasteners may sit on: its outline in the plane's (u, v), and any holes cut
        out of it (a frame around a sunken deck is the frame's outline with the deck as a hole)."""
        self.hosts[name] = (axis, level, list(outline), [list(h) for h in holes])
        self.add('<g data-part="host" id="%s" data-plane="%s" data-level="%.2f" data-plan="%s" data-holes="%s"></g>'
                 % (name, axis, level, _fmt(outline), " | ".join(_fmt(h) for h in holes)))

    def bevel(self, outer, inner, edge_ids, z_low, z_high):
        """Sloped faces from outer[i]..outer[i+1] at z_low up to inner[i+1]..inner[i] at z_high, for each edge id,
        each hatched by its own tone. Use for the edges that face the viewer."""
        n = len(outer)
        for i in edge_ids:
            o0, o1, i1, i0 = outer[i], outer[(i + 1) % n], inner[(i + 1) % n], inner[i]
            q3 = [(o0[0], o0[1], z_low), (o1[0], o1[1], z_low), (i1[0], i1[1], z_high), (i0[0], i0[1], z_high)]
            q = self.W(q3)
            ex, ey = o1[0] - o0[0], o1[1] - o0[1]
            ux, uy, uz = i0[0] - o0[0], i0[1] - o0[1], z_high - z_low
            nrm = (ey * uz, -ex * uz, ex * uy - ey * ux)
            if not faces_viewer(nrm):
                nrm = tuple(-c for c in nrm)
            self.add(self.poly(q, width=1.1))
            self.hatch((o0[0], o0[1], z_low), (ux, uy, uz), (ex, ey, 0.0), self.tone(nrm), gap=(0.3, 1.2), cross=False)
            self.add(self.flush(self.clip(q)))
        self.mark("edges")

    def prism(self, plan, z0, z1):
        """A raised block: its side facets that face the viewer, hatched by tone, then its top."""
        n = len(plan)
        sg = 1 if geom.area(plan) > 0 else -1
        for i in range(n):
            (xa, ya), (xb, yb) = plan[i], plan[(i + 1) % n]
            ex, ey = xb - xa, yb - ya
            nx, ny = (sg * ey, -sg * ex)
            if not faces_viewer((nx, ny, 0.0)):
                continue
            q = self.W([(xa, ya, z0), (xb, yb, z0), (xb, yb, z1), (xa, ya, z1)])
            self.add(self.poly(q, width=1.0))
            self.hatch((xa, ya, z1), (0, 0, z0 - z1), (ex, ey, 0), self.tone((nx, ny, 0.0)), gap=(0.6, 0), cross=False)
            self.add(self.flush(self.clip(q)))
        self.add(self.poly(self.W([(x, y, z1) for x, y in plan]), width=1.2))
        self.mark("planes")

    def recess(self, plan, z_top, z_floor, contact=3.0):
        """A sunken floor inside a raised rim: the floor, then the inner walls the viewer sees, hatched by tone and
        darker at their foot. Draw the rim's top surface after it."""
        self.add(self.poly(self.W([(x, y, z_floor) for x, y in plan]), width=1.0))
        n = len(plan)
        sg = 1 if geom.area(plan) > 0 else -1
        for i in range(n):
            (xa, ya), (xb, yb) = plan[i], plan[(i + 1) % n]
            ex, ey = xb - xa, yb - ya
            ln = math.hypot(ex, ey)
            nx, ny = (-sg * ey / ln, sg * ex / ln)        # inward
            if not faces_viewer((nx, ny, 0.0)):
                continue
            q = self.W([(xa, ya, z_top), (xb, yb, z_top), (xb, yb, z_floor), (xa, ya, z_floor)])
            self.add(self.poly(q, width=1.0))
            t = self.tone((nx, ny, 0.0))
            self.hatch((xa, ya, z_top), (0, 0, z_floor - z_top), (ex, ey, 0), t, gap=(1.2, 0), cross=False)
            self.hatch((xa, ya, z_floor), (ex, ey, 0), (0, 0, contact), min(1.0, t + 0.15), gap=(0, 0), cross=False)
            self.add(self.flush(self.clip(q)))
        self.mark("planes")
        self.mark("contact")

    # ---- openings --------------------------------------------------------------------------------------------------
    def opening(self, axis, level, outline, depth, occlusion=0.3, back=None):
        """A hole going depth into the plane (axis, level): a dark back, then the inner walls that face the viewer,
        each hatched by its tone plus occlusion. back(clip_url) may return SVG to show what is behind (fins)."""
        f = _plane(axis, level)
        pts = [self.P(*f(u, v)) for u, v in outline]
        cp = self.clip(pts)
        parts = [self.poly(pts, fill=self.deep, stroke="none", part="back")]
        if back:
            parts.append(back(cp))
        n = len(outline)
        sg = 1 if geom.area(outline) > 0 else -1
        walls = []
        for i in range(n):
            (u1, v1), (u2, v2) = outline[i], outline[(i + 1) % n]
            eu, ev = u2 - u1, v2 - v1
            ln = math.hypot(eu, ev) or 1.0
            nu, nv = (-sg * ev / ln, sg * eu / ln)        # inward, in the plane
            nw = _world_normal(axis, nu, nv)
            if not faces_viewer(nw):
                continue
            q = [self.P(*f(u1, v1)), self.P(*f(u2, v2)), self.P(*f(u2, v2, -depth)), self.P(*f(u1, v1, -depth))]
            walls.append(self.poly(q, width=0.5, part="inner-wall"))
            a = tuple(f(u1, v1, -depth)[k] - f(u1, v1)[k] for k in range(3))
            b = tuple(f(u2, v2)[k] - f(u1, v1)[k] for k in range(3))
            self.ht.face(f(u1, v1), a, b, min(1.0, self.tone(nw) + occlusion), gap=(0.3, 0), cross=False)
            walls.append(self.flush())
        parts.append(self.group(walls, clip=cp))
        parts.append(self.poly(pts, fill="none", width=1.1))
        self.mark("openings")
        self.mark("tone")
        return self.group(parts, part="opening")

    def socket(self, axis, level, outline, tongue, depth=7.0, setback=3.0):
        """A connector socket: an opening, then the plastic tongue (u0, u1, v0, v1) set back inside, with contacts."""
        f = _plane(axis, level)
        out = [self.opening(axis, level, outline, depth, occlusion=0.5)]
        u0, u1, v0, v1 = tongue
        front = [self.P(*f(u0, v0, -setback)), self.P(*f(u1, v0, -setback)), self.P(*f(u1, v1, -setback)),
                 self.P(*f(u0, v1, -setback))]
        top = [self.P(*f(u0, v1, -setback)), self.P(*f(u1, v1, -setback)), self.P(*f(u1, v1, -depth)),
               self.P(*f(u0, v1, -depth))]
        inner = [self.poly(top, width=0.6), self.poly(front, width=0.8)]
        self.ht.face(f(u0, v0, -setback), tuple(f(u1, v0)[k] - f(u0, v0)[k] for k in range(3)),
                     tuple(f(u0, v1)[k] - f(u0, v0)[k] for k in range(3)),
                     min(1.0, self.tone(_FACING[axis]) + 0.15), gap=(0.5, 0.5), cross=False)
        inner.append(self.flush())
        k, segs = 0, []
        while u0 + 2 + k * 2.6 < u1 - 1:
            u = u0 + 2 + k * 2.6
            segs.append((self.P(*f(u, v1, -setback - 0.5)), self.P(*f(u, v1, -depth))))
            k += 1
        inner.append(self.lines(segs, width=0.5))
        out.append(self.group(inner, clip=self.clip([self.P(*f(u, v)) for u, v in outline])))
        out.append(self.poly([self.P(*f(u, v)) for u, v in outline], fill="none", width=1.3))
        self.mark("micro")
        return "".join(out)

    # ---- tubes, fasteners, small parts -----------------------------------------------------------------------------
    def tube(self, path3, radius=5.5):
        """A round tube along a world path: cast shadow, outline from one consistent side (so it never twists at a
        bend), shading across the side away from the light, a highlight line."""
        ax = []
        for p in self.W(path3):                      # drop repeated points: a zero-length step kinks the outline
            if not ax or math.hypot(p[0] - ax[-1][0], p[1] - ax[-1][1]) > 0.5:
                ax.append(p)
        left, right, shade = [], [], []
        for i, p in enumerate(ax):
            q, r0 = ax[min(i + 1, len(ax) - 1)], ax[max(i - 1, 0)]
            tx, ty = q[0] - r0[0], q[1] - r0[1]
            n = math.hypot(tx, ty) or 1.0
            nx, ny = -ty / n, tx / n
            left.append((p[0] - nx * radius, p[1] - ny * radius))
            right.append((p[0] + nx * radius, p[1] + ny * radius))
            shade.append((p, (nx, ny) if nx * 0.6 + ny >= 0 else (-nx, -ny)))
        outline = left + right[::-1]
        out = ['<path d="%s" fill="%s" opacity="0.18" transform="translate(5,5)" data-part="tube-shadow"></path>'
               % (self.d(outline), self.outline)]
        out.append('<path d="%s" fill="%s" stroke="%s" stroke-width="1.2" data-part="tube" data-outline="%s"></path>'
                   % (self.d(outline), self.paper, self.outline, _fmt(outline)))
        out.append(self.lines([((p[0] + s[0] * radius * 0.15, p[1] + s[1] * radius * 0.15),
                                (p[0] + s[0] * radius * 0.95, p[1] + s[1] * radius * 0.95)) for p, s in shade], 0.5))
        out.append(self.line([(p[0] - s[0] * radius * 0.5, p[1] - s[1] * radius * 0.5) for p, s in shade], 0.5))
        self.mark("tone")
        return "".join(out)

    def fastener(self, host, at, r=3.6):
        """A screw seated on a declared host surface at plane point at=(u, v): countersink, shadow under the head,
        head, slot. Raises ValueError when it would not sit on the host (a floating screw)."""
        if host not in self.hosts:
            raise ValueError("fastener host %r is not declared (body() or host())" % (host,))
        axis, level, outline, holes = self.hosts[host]
        on_hole = any(geom.inside(at, h) or _near_edge(at, h, r + 1.0) for h in holes)
        if not geom.inside(at, outline, margin=r + 1.0) or on_hole:
            raise ValueError("fastener at %r is off its host %r: it would float" % (at, host))
        f = _plane(axis, level)
        u, v = at

        def ring(rad, w=0.0, n=20, du=0.0, dv=0.0):
            return [self.P(*f(u + rad * math.cos(2 * math.pi * i / n) + du, v + rad * math.sin(2 * math.pi * i / n) + dv, w))
                    for i in range(n)]
        parts = [self.poly(ring(r + 1.4), width=0.8),
                 '<path d="%s" fill="%s"></path>' % (self.d([(p[0] + 0.9, p[1] + 0.7) for p in ring(r, 0, 16)]),
                                                     self.ink(0.7)),
                 self.poly(ring(r, 0.8, 16), width=1.0),
                 self.line([self.P(*f(u - r * 0.72, v + 0.6, 0.8)), self.P(*f(u + r * 0.72, v - 0.6, 0.8))], 0.9)]
        self.mark("micro")
        return self.group(parts, part="fastener", at="%.2f,%.2f" % (u, v), host=host, r="%.2f" % r)

    def teeth(self, axis, level, u0, u1, v0, v1, pitch=4.4, w=2.4):
        """A row of dark contacts on a plane (an edge connector's fingers)."""
        f = _plane(axis, level)
        out, u = [], u0
        while u + w <= u1:
            out.append(self.poly([self.P(*f(u, v0)), self.P(*f(u + w, v0)), self.P(*f(u + w, v1)), self.P(*f(u, v1))],
                                 fill=self.deep, stroke="none"))
            u += pitch
        self.mark("micro")
        return "".join(out)

    def ground_shadow(self, p0, a, b, near=0.78, far=0.2, along=0.45):
        """A cast shadow on the ground, lighter than the face that casts it. Long strokes run along a (the body's
        edge) and step along b away from it. Across, the tone holds near the body and falls off toward the outer
        edge; along, it lightens by `along` from a's start to its end. Both ends of the shadow are straight,
        sloped lines that open with the distance from the body (the penumbra), and every stroke fades out by ink
        and width as it reaches them. A second direction crosses the strokes about 45 degrees off on screen, only
        where the tone passes T_SX, fading in and out by ink along its length: no staggered stops, no wavy edge."""
        from .shade import S_MAX, T_FADE, X_FADE, spacing, _smooth, end_play
        T_SX = 0.62
        ht = self.ht
        ht._begin()
        La = math.sqrt(sum(c * c for c in a)) or 1.0
        Lb = math.sqrt(sum(c * c for c in b)) or 1.0
        tone_at = lambda sv, fv: (near + (far - near) * fv ** 1.6) * (1.0 - along * sv)  # noqa: E731
        W3 = lambda sv, fv: self.P(*[p0[j] + a[j] * sv + b[j] * fv for j in range(3)])   # noqa: E731
        u, ts = 0.0, []
        while u < Lb:
            fu = u / Lb
            tu = tone_at(0.0, fu)
            if tu < T_FADE:
                break
            # Both ends are straight, sloped lines: strokes further from the body are shorter, so each end of the
            # shadow tapers in length as well as in shade. Each stroke fades in and out over a stretch that grows
            # with its tone, so the dark (back) end blends as softly as the light (front) end does.
            s0, s1 = 0.06 * fu, 1.0 - 0.06 * fu
            ss = [s0 + (s1 - s0) * i / 40.0 for i in range(41)]
            fin = 0.06 + 0.14 * tone_at(0.0, fu)               # a darker end needs a longer run to fade in
            fout = 0.06 + 0.14 * tone_at(1.0, fu)
            fades = [_smooth(0.0, fin, sv - s0) * _smooth(0.0, fout, s1 - sv) for sv in ss]
            ht.ribbon([W3(sv, fu) for sv in ss], [tone_at(sv, fu) for sv in ss], taper=(1.0, 1.0), fades=fades,
                      wmul=0.6)
            ts.append(tu)
            u += min(spacing(tu), S_MAX) * 0.55                # finer and closer: the shadow blends into a tone
        slope = 1.5 * Lb / La                              # s gained per unit of u: ~45 degrees off on screen
        sv = 0.0
        while sv < 1.0:
            fvs = [i / 9.0 for i in range(10)]
            pts = [(min(1.0, sv + slope * fv), fv) for fv in fvs]
            tones = [tone_at(x, fv) - 0.12 for x, fv in pts]
            fades = [_smooth(T_SX - X_FADE, T_SX + X_FADE, tk + 0.12) * _smooth(0.0, 0.18, x) for (x, fv), tk in
                     zip(pts, tones)]                          # the crossing fades in at the back end too
            if max(fades) > 0.02:
                ht.ribbon([W3(x, fv) for x, fv in pts], tones, taper=(1.0, 1.0), fades=fades, wmul=0.55)
            sv += min(spacing(tone_at(sv, 0.0)), S_MAX) * 0.6 / La
        o, pa_, pb_ = self.P(*p0), self.P(*[p0[j] + a[j] for j in range(3)]), self.P(*[p0[j] + b[j] for j in range(3)])
        area = abs((pa_[0] - o[0]) * (pb_[1] - o[1]) - (pa_[1] - o[1]) * (pb_[0] - o[0]))
        ht._end("face", sum(ts) / len(ts) if ts else far, area)
        self.add(ht.flush())
        self.mark("tone")
        self.mark("contact")

    # ---- output ----------------------------------------------------------------------------------------------------
    def svg(self, label, wobble=1.3, pad=12):
        """The finished SVG: viewBox fitted to the drawing, the pen wobble filter, the passes it carries."""
        xs, ys = [], []
        for s in self.items:
            if "clip-path" in s or "data-part=\"body\"" in s or "data-part=\"layer\"" in s or "data-part=\"host\"" in s:
                continue
            for m in re.finditer(r"(-?\d+\.\d+),(-?\d+\.\d+)", re.sub(r'data-[a-z-]+="[^"]*"', "", s)):
                xs.append(float(m.group(1)))
                ys.append(float(m.group(2)))
        x0, y0, x1, y1 = min(xs) - pad, min(ys) - pad, max(xs) + pad, max(ys) + pad
        filt = ('<filter id="ink" x="-5%%" y="-5%%" width="110%%" height="110%%"><feTurbulence type="fractalNoise" '
                'baseFrequency="0.03" numOctaves="2" seed="4"></feTurbulence><feDisplacementMap in="SourceGraphic" '
                'scale="%s"></feDisplacementMap></filter>' % wobble) if wobble else ""
        passes = " ".join(p for p, _ in PASSES if p in self.passes)
        return ('<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="%s" viewBox="%.0f %.0f %.0f %.0f" '
                'data-passes="%s" style="width: 100%%; height: 100%%; display: block" stroke-linejoin="round" '
                'stroke-linecap="round"><defs>%s%s</defs><g%s>%s</g></svg>'
                % (html.escape(label, quote=True), x0, y0, x1 - x0, y1 - y0, passes, "".join(self.clips), filt,
                   ' filter="url(#ink)"' if wobble else "", "".join(self.items)))
