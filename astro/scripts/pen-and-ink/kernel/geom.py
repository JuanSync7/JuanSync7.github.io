"""Plan geometry: outlines with cut corners, inset edges, areas and point tests. All in world units."""
import math


def area(poly):
    """Signed area (positive = counter-clockwise in the plan's own axes)."""
    n = len(poly)
    return 0.5 * sum(poly[i][0] * poly[(i + 1) % n][1] - poly[(i + 1) % n][0] * poly[i][1] for i in range(n))


def chamfered_rect(L, H, c):
    """The plan of a box L by H with every corner cut by c, starting at the far edge (y = 0)."""
    return [(c, 0), (L - c, 0), (L, c), (L, H - c), (L - c, H), (c, H), (0, H - c), (0, c)]


def offset(poly, d):
    """Move every edge inward by d (a number, or one number per edge) and rejoin the corners.
    Edge i runs from poly[i] to poly[i + 1]. Use it for frames, insets and bevels."""
    n = len(poly)
    ds = d if isinstance(d, (list, tuple)) else [d] * n
    sg = 1 if area(poly) > 0 else -1
    lines = []
    for i in range(n):
        (x1, y1), (x2, y2) = poly[i], poly[(i + 1) % n]
        ex, ey = x2 - x1, y2 - y1
        ln = math.hypot(ex, ey)
        nx, ny = -sg * ey / ln, sg * ex / ln
        lines.append(((x1 + nx * ds[i], y1 + ny * ds[i]), (ex, ey)))
    out = []
    for i in range(n):
        (p1, d1), (p2, d2) = lines[i - 1], lines[i]
        den = d1[0] * d2[1] - d1[1] * d2[0]
        if abs(den) < 1e-12:
            out.append(p2)
            continue
        t = ((p2[0] - p1[0]) * d2[1] - (p2[1] - p1[1]) * d2[0]) / den
        out.append((p1[0] + d1[0] * t, p1[1] + d1[1] * t))
    return out


def inside(pt, poly, margin=0.0):
    """True when pt lies inside poly and at least margin from every edge."""
    x, y = pt
    n, hit = len(poly), False
    for i in range(n):
        (x1, y1), (x2, y2) = poly[i], poly[(i + 1) % n]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            hit = not hit
    if not hit:
        return False
    if margin <= 0:
        return True
    for i in range(n):
        (x1, y1), (x2, y2) = poly[i], poly[(i + 1) % n]
        ex, ey = x2 - x1, y2 - y1
        L2 = ex * ex + ey * ey or 1.0
        t = max(0.0, min(1.0, ((x - x1) * ex + (y - y1) * ey) / L2))
        if math.hypot(x - (x1 + ex * t), y - (y1 + ey * t)) < margin:
            return False
    return True


def rounded_slot(u0, u1, v0, v1, r, steps=4):
    """A slot from u0..u1 by v0..v1 with round corners of radius r, as a plan or a plane outline."""
    pts = []
    for (cu, cv, a0) in ((u1 - r, v0 + r, -math.pi / 2), (u1 - r, v1 - r, 0.0),
                         (u0 + r, v1 - r, math.pi / 2), (u0 + r, v0 + r, math.pi)):
        pts += [(cu + r * math.cos(a0 + math.pi / 2 * i / steps), cv + r * math.sin(a0 + math.pi / 2 * i / steps))
                for i in range(steps + 1)]
    return pts


def segments_cross(a, b, c, d):
    """True when segment ab properly crosses segment cd (touching ends do not count)."""
    def o(p, q, r):
        return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
    return (o(a, b, c) * o(a, b, d) < 0) and (o(c, d, a) * o(c, d, b) < 0)
