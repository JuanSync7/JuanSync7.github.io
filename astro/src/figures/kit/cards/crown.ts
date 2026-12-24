import { hatch, pathOf, type Mark, type Poly } from './geometry';
import { arc, FLAT, on, S } from './turned';

/** The rook's battlements: a hollow wall on the top of the tower, cut into merlons. Every merlon is
 *  a block with an outer and an inner face, two ends and a top, lit from the left like the rest. */

interface Wall {
  /** Heights of the wall's foot and of the merlons' tops, and its outer and inner radius. */
  foot: number;
  top: number;
  outer: number;
  inner: number;
}

const MERLONS = 6;
/** How much of its sixth of the ring a merlon fills. */
const HALF = 18;
const FLOOR = 3.4 * S;

const cos = (deg: number): number => Math.cos((deg * Math.PI) / 180);
const sin = (deg: number): number => Math.sin((deg * Math.PI) / 180);

function merlon(w: Wall, mid: number, accent: boolean): Mark[] {
  const [a, b] = [mid - HALF, mid + HALF];
  const gap = accent ? 2.6 : 1.25;
  const marks: Mark[] = [];
  const curved = (r: number): Poly => [...arc(w.foot, r, a, b, 6), ...arc(w.top, r, b, a, 6)];
  const end = (deg: number): Poly => [
    on(w.foot, w.outer, deg),
    on(w.top, w.outer, deg),
    on(w.top, w.inner, deg),
    on(w.foot, w.inner, deg),
  ];
  const face = (shape: Poly, shaded: boolean, role: Mark['role'] = 'wall'): void => {
    marks.push({ d: pathOf(shape), role, accent });
    if (shaded) marks.push({ d: hatch(shape, 90, gap), role: 'hatch', accent });
  };
  if (sin(mid) < 0) face(curved(w.inner), cos(mid) < 0);
  if (cos(a) < 0) face(end(a), sin(a) > 0);
  if (cos(b) > 0) face(end(b), sin(b) < 0);
  if (sin(mid) > 0) {
    face(curved(w.outer), false, 'line');
    const [from, to] = [Math.max(a, 8), Math.min(b, accent ? 62 : 118)];
    for (let h = w.foot + 0.8; h < w.top && to - from > 4; h += gap)
      marks.push({ d: pathOf(arc(h, w.outer, from, to, 6), false), role: 'hatch', accent });
  }
  marks.push({ d: pathOf([...arc(w.top, w.outer, a, b, 6), ...arc(w.top, w.inner, b, a, 6)]), role: 'wall', accent });
  return marks;
}

/** The hollow inside the wall: the far side of the well, shaded where it faces away from the
 *  light, down to a floor. */
function well(w: Wall, accent: boolean): Mark[] {
  const dip = (Math.asin(Math.min(1, FLOOR / (2 * w.inner * FLAT))) * 180) / Math.PI;
  const strokes: Mark[] = [];
  for (let deg = 180 + dip; deg < (accent ? 262 : 318); deg += accent ? 16 : 7)
    strokes.push({
      d: pathOf([on(w.foot, w.inner, deg), on(w.foot - FLOOR, w.inner, deg)], false),
      role: 'hatch',
      accent,
    });
  return [
    { d: pathOf(arc(w.foot, w.inner, 0, 360, 28)), role: 'line', accent },
    ...strokes,
    { d: pathOf(arc(w.foot - FLOOR, w.inner, 180 + dip, 360 - dip), false), role: 'frame', accent },
  ];
}

export function crown(w: Wall, accent: boolean): Mark[] {
  const mids = Array.from({ length: MERLONS }, (_, i) => 60 + (i * 360) / MERLONS).sort((p, q) => sin(p) - sin(q));
  return [...well(w, accent), ...mids.flatMap((mid) => merlon(w, mid, accent))];
}
