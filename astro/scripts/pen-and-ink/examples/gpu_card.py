"""Worked example: a dual-fan 8 GB graphics card (RTX 5060 Ti class), drawn on the kernel at the showcase level.

    python3 examples/gpu_card.py OUT.svg
    python3 checks/check_ink.py OUT.svg --brief examples/gpu_card.brief.json

World units are about half a millimetre: the card is 460 long (x), 240 high (y) and 80 thick (z) to the fan deck.
The bracket is at the x = L end, the slot edge faces the viewer (y = H), the fans face up (+z).
"""
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from kernel import Scene, geom, shade  # noqa: E402

L, H, TH = 460, 240, 80       # length, height, deck level
C, B = 22, 8                  # corner cut, bevel width
ZF = TH + 8                   # top of the raised frame
TB = ZF - B                   # where the side walls meet the bevel


def draw(palette=None):
    """The card as SVG text, in the kernel's default warm palette or the one given (a site's tokens)."""
    s = Scene(palette=palette)
    DEEP, OUTLINE = s.deep, s.outline
    P = s.P

    def circ(cx, cy, r, z, n=80, a0=0.0, a1=2 * math.pi):
        full = a1 - a0 >= 2 * math.pi - 1e-9
        return [P(cx + r * math.cos(a0 + (a1 - a0) * i / n), cy + r * math.sin(a0 + (a1 - a0) * i / n), z)
                for i in range(n + (0 if full else 1))]

    OUT = geom.chamfered_rect(L, H, C)
    R2 = math.sqrt(2)
    IN = [(C, 0), (L - C, 0), (L - B, C - B), (L - B, H - C - B * R2 + B), (L - C - B * R2 + B, H - B), (C - B, H - B),
          (0, H - C), (0, C)]                                  # the top after bevelling the three near edges
    DECK = geom.offset(OUT, 16)                                # the sunken fan deck inside the frame
    s.body("card", OUT, 0, ZF, edges="bevel")
    s.layer("card", OUT, 0, 4)                                 # backplate
    s.layer("card", OUT, 4, 8)                                 # board
    s.host("frame", "z", ZF, IN, holes=[DECK])

    # ground shadow, darkest at the card
    s.ground_shadow((30, H + 0.5, 0), (L - 40, 0, 0), (-6, 40, 0))   # lighter than the face that casts it (R-INK-22)

    # the slot edge (y = H): backplate and board, fins, heat pipes, shroud
    S = lambda pts, y=H: [P(x, y, z) for x, z in pts]          # noqa: E731
    s.add(s.poly(S([(C, 0), (L - C, 0), (L - C, 8), (C, 8)])),
          s.poly(S([(C, 8), (L - C, 8), (L - C, TB), (C, TB)])),
          s.lines([(P(x, H, 12), P(x, H, 58)) for x in range(30, L - 28, 4)], 0.8),
          s.line(S([(30, 12), (L - 28, 12)]), 0.9))

    def upath(xa, xb, zb, r, zt=60):
        pts = [(xa, z) for z in range(zt, int(zb + r), -4)]
        pts += [(xa + r - r * math.cos(t), zb + r - r * math.sin(t)) for t in [math.pi / 2 * i / 10 for i in range(11)]]
        pts += [(x, zb) for x in range(int(xa + r), int(xb - r), 6)]
        pts += [(xb - r + r * math.sin(t), zb + r - r * math.cos(t)) for t in [math.pi / 2 * i / 10 for i in range(11)]]
        pts += [(xb, z) for z in range(int(zb + r), zt + 1, 4)]
        return [(x, H + 4, z) for x, z in pts]
    for xa, xb, zb, r in ((176, 410, 16, 20), (196, 392, 26, 18), (216, 374, 36, 16)):
        s.add(s.tube(upath(xa, xb, zb, r)))

    sh = [(C, TB), (L - C, TB), (L - C, 8), (L - 32, 8), (L - 48, 58), (160, 58), (152, 52), (48, 52), (32, 8), (C, 8)]
    s.add(s.poly(S(sh)))
    s.hatch((0, H, 8), (L, 0, 0), (0, 0, TB - 10), s.tone((0, 1, 0)), grad=-0.3, gap=(0, 0))
    s.add(s.flush(s.clip(S(sh))), s.poly(S(sh), fill="none", width=1.5), s.line(S([(C + 2, 66), (L - C - 2, 66)]), 0.7),
          s.lines([(P(48, H, 52 - i * 1.5), P(160, H, 52 - i * 1.5)) for i in range(3)] +
                  [(P(160, H, 58 - i * 1.5), P(L - 42, H, 58 - i * 1.5)) for i in range(3)], 0.6))
    sp = [(178, 60), (L - 60, 60), (L - 70, TB - 3), (190, TB - 3)]
    s.add(s.poly([P(x, H + 5, z) for x, z in sp], width=1.1))
    s.hatch((170, H + 5, 58), (L, 0, 0), (0, 0, TB - 63), s.tone((0, 1, 0)) - 0.1, grad=-0.2, gap=(0, 0), cross=False)
    s.add(s.flush(s.clip([P(x, H + 5, z) for x, z in sp])),
          s.poly([P(L - 60, H, 60), P(L - 60, H + 5, 60), P(L - 70, H + 5, TB - 3), P(L - 70, H, TB - 3)], width=0.9),
          s.poly([P(190, H, TB - 3), P(L - 70, H, TB - 3), P(L - 70, H + 5, TB - 3), P(190, H + 5, TB - 3)], width=0.9))
    s.add(s.poly(S([(C, 0), (L - C, 0), (L - C, 4), (C, 4)]), width=1.1),
          s.poly(S([(C, 4), (L - C, 4), (L - C, 8), (C, 8)]), width=1.0))
    s.hatch((C, H, 4), (0, 0, 4), (L - 2 * C, 0, 0), s.tone((0, 1, 0)), gap=(0.4, 0.4), cross=False)
    s.add(s.flush())

    # the PCIe x16 edge connector: board tongue, key notch near the bracket, latch notch at the far end, teeth
    x1, x0, key, zt, ty = L - 22, L - 200, L - 45, 7.6, 32
    tip = H + ty
    for xa, xb in ((x0, key - 5), (key, x1)):
        s.add(s.poly([P(xb, H, zt), P(xb, tip - 2, zt), P(xb, tip - 2, zt - 3.2), P(xb, H, zt - 3.2)], width=0.9),
              s.poly([P(xa + 2, tip, zt), P(xb - 2, tip, zt), P(xb - 2, tip, zt - 3.2), P(xa + 2, tip, zt - 3.2)], width=1.0),
              s.poly([P(xa, H, zt), P(xb, H, zt), P(xb, tip - 2, zt), P(xb - 2, tip, zt), P(xa + 2, tip, zt), P(xa, tip - 2, zt)],
                     width=1.2))
        s.hatch((xa, H, zt), (xb - xa, 0, 0), (0, 8, 0), 0.55, grad=-0.3, gap=(1, 1), cross=False)
        s.add(s.flush(), s.line([P(xa, H + 8, zt), P(xb, H + 8, zt)], 0.6),
              s.teeth("z", zt, xa + 3, xb - 2, H + 10, tip - 1.5), s.teeth("y", tip, xa + 3, xb - 2, zt - 3.2, zt))
    s.add(s.poly([P(x0 + 6, tip, zt), P(x0 + 10, tip, zt), P(x0 + 10, tip - 12, zt), P(x0 + 15, tip - 17, zt),
                  P(x0 + 6, tip - 17, zt)], width=0.9))

    # the cut corner at the bracket end, and the end face behind the bracket
    cw = [P(L - C, H, 0), P(L, H - C, 0), P(L, H - C, TB), P(L - C, H, TB)]
    s.add(s.poly(cw))
    s.hatch((L - C, H, 8), (C, -C, 0), (0, 0, TB - 8), s.tone((1, 1, 0)), grad=-0.25, gap=(0.5, 0.5))
    s.add(s.flush(s.clip(cw)), s.lines([(P(L - C, H, 4), P(L, H - C, 4)), (P(L - C, H, 8), P(L, H - C, 8))], 0.9),
          s.poly([P(L, C, 0), P(L, H - C, 0), P(L, H - C, TB), P(L, C, TB)]))

    # the bracket's screw tab at the far edge, with its open U slot
    tab = ([(L + 5, -2), (L + 30, -2), (L + 30, 34), (L + 20, 34)] +
           [(L + 20 - 6 * math.sin(t), 41 - 7 * math.cos(t)) for t in [math.pi * i / 10 for i in range(11)]] +
           [(L + 30, 48), (L + 30, 84), (L + 5, 84)])
    tp = [P(x, -6, z) for x, z in tab]
    s.add(s.poly(tp))
    s.hatch((L + 5, -6, -2), (0, 0, 86), (25, 0, 0), s.tone((0, 1, 0)), grad=-0.2, gap=(0, 2), cross=False)
    s.add(s.flush(s.clip(tp)), s.line([P(L + 9, -6, -2), P(L + 9, -6, 84)], 0.8),
          s.poly([P(L + 5, -6, 84), P(L + 30, -6, 84), P(L + 30, -4, 84), P(L + 5, -4, 84)], width=0.9))

    # the top: sunken deck inside the raised frame, with a soft shadow along the far walls
    s.recess(DECK, ZF, TH)
    s.hatch((0, 16, TH), (L, 0, 0), (0, 12, 0), 0.55, grad=-0.5, gap=(0, 0), cross=False)
    s.add(s.flush(s.clip([P(x, y, TH) for x, y in DECK])))

    # the fans, each in its own well
    for cx in (120, 340):
        cy, RO, RI, DEP = H / 2, 102, 94, 16
        wall = circ(cx, cy, RO, TH + 3, 40, -0.46, math.pi - 0.46) + circ(cx, cy, RO, TH, 40, math.pi - 0.46, -0.46)
        s.add(s.poly(wall, width=1.1))
        s.contour(cx, cy, RO, TH + 3, TH, -0.46, math.pi - 0.46, True, gap=0.6)
        s.add(s.flush(s.clip(wall)), s.poly(circ(cx, cy, RO, TH + 3), width=1.3),
              s.lines([(P(cx + RI * math.cos(a), cy + RI * math.sin(a), TH + 3), P(cx + RO * math.cos(a), cy + RO * math.sin(a), TH + 3))
                       for a in [math.radians(d) for d in range(-30, 160, 6)]], 0.45))
        opening = circ(cx, cy, RI, TH + 3)
        inner = [s.poly(opening, stroke="none")]
        s.contour(cx, cy, RI, TH + 3, TH + 3 - DEP, math.radians(150), math.radians(390), False, gap=1.0)
        inner.append(s.flush())
        inner.append(s.poly(circ(cx, cy, RI, TH + 3 - DEP), fill=DEEP, stroke="none"))
        zl, ztr = TH - 4, TH - 10
        for b in range(11):
            t0 = 2 * math.pi * b / 11
            pts = ([(r, t0 + 0.62 * ((r - 28) / 62.0) ** 1.5, zl) for r in range(28, 93, 4)] +
                   [(r, t0 + 0.66 + 0.62 * ((r - 28) / 62.0) ** 1.25, ztr) for r in range(92, 27, -4)])
            inner.append(s.poly([P(cx + r * math.cos(t), cy + r * math.sin(t), z - 3.5) for r, t, z in pts], fill=OUTLINE, stroke="none"))
            inner.append(s.poly([P(cx + r * math.cos(t), cy + r * math.sin(t), z) for r, t, z in pts], width=1.0))
            for k in (0.6, 0.72, 0.84):
                zk, tk = zl + (ztr - zl) * k, (k - 0.5) * 1.9
                inner.append(s.line([P(cx + r * math.cos(t0 + 0.58 * k + 0.64 * ((r - 28) / 62.0) ** 1.3),
                                       cy + r * math.sin(t0 + 0.58 * k + 0.64 * ((r - 28) / 62.0) ** 1.3), zk)
                                     for r in range(36, 91, 4)], "%.2f" % (shade.width(tk) * 1.4),
                                    color=s.ink(tk)))
        hr = 27
        side = circ(cx, cy, hr, TH, 30, -0.46, math.pi - 0.46) + circ(cx, cy, hr, TH - 10, 30, math.pi - 0.46, -0.46)
        inner.append(s.poly(side, width=1.0))
        s.contour(cx, cy, hr, TH, TH - 10, -0.46, math.pi - 0.46, True, gap=1.0)
        inner += [s.flush(), s.poly(circ(cx, cy, hr, TH), width=1.2), s.poly(circ(cx, cy, 17, TH), fill="none", width=0.7),
                  s.poly(circ(cx, cy, 4, TH, 16), fill=OUTLINE, stroke="none")]
        s.add(s.group(inner, clip=s.clip(opening)), s.poly(opening, fill="none", width=1.3))

    # the frame's top, its vent slots, the bevels, the screws
    s.add('<path fill-rule="evenodd" d="%s %s" fill="%s" stroke="%s" stroke-width="1.5"></path>'
          % (s.d([P(x, y, ZF) for x, y in IN]), s.d([P(x, y, ZF) for x, y in DECK]), s.paper, OUTLINE))
    for xs in range(150, 316, 9):
        s.add(s.poly([P(xs, 4, ZF), P(xs + 4, 4, ZF), P(xs + 9, 12, ZF), P(xs + 5, 12, ZF)], fill=DEEP, width=0.5))
    for xs in range(60, 110, 8):
        s.add(s.poly([P(L - xs, 4, ZF), P(L - xs + 3, 4, ZF), P(L - xs + 7, 12, ZF), P(L - xs + 4, 12, ZF)], fill=DEEP, width=0.5))
    s.bevel(OUT, IN, [4, 3, 2], TB, ZF)
    for at, r in (((40, 8), 3.6), ((L - 40, 8), 3.6), ((8, H / 2), 3.6), ((44, H - 12), 2.8), ((L - 64, H - 12), 2.8)):
        s.add(s.fastener("frame", at, r))                     # the near band is 8 wide: smaller heads there

    # the I/O bracket: sheet metal at x = L + 5, sockets and vent slots with depth
    bx = L + 5
    outline = [(-6, -2), (H + 4, -2), (H + 4, 48), (H + 28, 52), (H + 32, 56), (H + 32, 60), (H + 28, 64), (H + 4, 64),
               (H + 4, 84), (-6, 84)]
    s.add(s.poly([P(bx, H + 4, 84), P(bx - 0.1, H + 6, 84), P(bx, H + 6, -2), P(bx, H + 4, -2)], width=0.9),
          s.poly([P(bx, y, z) for y, z in outline], width=1.6),
          s.poly([P(bx, y, z) for y, z in [(-6, 84), (H + 4, 84), (H + 6, 86), (-4, 86)]], width=1.0))
    s.hatch((bx, -6, -2), (0, H + 40, 0), (0, 0, 86), s.tone((1, 0, 0)), grad=-0.35, gap=(0, 0), cross=False)
    s.add(s.flush(s.clip([P(bx, y, z) for y, z in outline])),
          s.line([P(bx, y, z) for y, z in [(-2, 2), (H, 2), (H, 80), (-2, 80), (-2, 2)]], 0.6))
    for y0, y1 in ((10, 50), (62, 102), (114, 154)):          # DisplayPort: one cut corner, tongue low
        s.add(s.socket("x", bx, [(y0, 13), (y1, 13), (y1, 29), (y0 + 6, 29), (y0, 23)], (y0 + 6, y1 - 5, 16, 20)))
    s.add(s.socket("x", bx, [(168, 14), (216, 14), (216, 25), (210, 29), (174, 29), (168, 25)], (175, 209, 19, 23)))

    def fins_behind(cp):
        return s.group([s.lines([(P(bx - 14, y, 0), P(bx - 14, y, 84)) for y in range(-6, H + 6, 4)], 0.7,
                                color=s.ink(0.45))], clip=cp)
    for row in range(4):
        for col in range(7):
            y, z = 6 + col * 32 + (row % 2) * 14, 38 + row * 11
            if y + 22 > H - 4:
                continue
            s.add(s.opening("x", bx, geom.rounded_slot(y, y + 22, z, z + 6, 3), 3, occlusion=0.2, back=fins_behind))

    # heavier silhouette along the far edge
    s.add(s.line([P(x, y, ZF) for x, y in [OUT[6], OUT[7], OUT[0], OUT[1], OUT[2]]], 2.2))
    return s.svg("Isometric pen-and-ink drawing of a dual-fan 8 GB graphics card")


if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else "gpu_card.svg"
    with open(out, "w") as fh:
        fh.write(draw())
    print("wrote %s" % out)
