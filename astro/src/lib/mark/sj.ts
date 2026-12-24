/* The SJ monogram's geometry, and the block mark built from it: each net is a solid bar pushed back
   along DEPTH, its faces in the mark's colours, the S face in the hero's gloss. One module for the
   site (ui/MonogramBlock.astro) and the desktop theme (os-theme/gen), which imports this file
   directly, so it imports only its sibling hidden.ts, with the extension node needs, and has only erasable TypeScript. */

import { behindVia, exposed, paintOrder, type Vias, type Wall } from './hidden.ts';

/** The SJ monogram's two nets and their ties, as on the site's mark (ui/Monogram.astro draws the
 *  same geometry animated), on the mark's own 62 22 72 138 sheet. */
export const MONOGRAM = {
  view: { x: 62, y: 22, w: 72, h: 138 },
  s: 'M122 34 H74 V62 H108 V126 H74',
  j: 'M122 34 V126 Q122 150 98 150 Q74 150 74 128',
  ties: ['M108 82 H122', 'M108 104 H122'],
  pins: [
    [122, 34],
    [74, 127],
  ],
} as const;

type Pt = readonly [number, number];

/** Colours as strings: hex for the theme, var(--token) on the site. */
export interface MarkColours {
  gloss0: string;
  gloss1: string;
  signal: string;
  signalShadow: string;
  tie: string;
  pin: string;
  ground: string;
}

export interface Gradient {
  stops: readonly string[];
  from: Pt;
  to: Pt;
}

export type Layer =
  | { kind: 'poly'; points: Pt[]; fill: string | Gradient; edge?: string }
  | { kind: 'pin'; at: Pt; r: number; fill: string; ring: string; width: number };

const NET = 9;
const TIE = 4;
const PIN_R = 8;
const PIN_W = 4;
/** How far back a bar goes, up and to the right. */
const DEPTH: Pt = [7, -7];
const EDGE_W = 1.4;

function polyline(d: string): Pt[] {
  const tok = d.match(/[MHVQ]|-?\d+(?:\.\d+)?/g) ?? [];
  const pts: Pt[] = [];
  let x = 0;
  let y = 0;
  for (let i = 0; i < tok.length; ) {
    const cmd = tok[i++];
    const n = () => Number(tok[i++]);
    if (cmd === 'M') [x, y] = [n(), n()];
    else if (cmd === 'H') x = n();
    else if (cmd === 'V') y = n();
    else {
      const [qx, qy, ex, ey] = [n(), n(), n(), n()];
      for (let s = 1; s <= 12; s++) {
        const t = s / 12;
        pts.push([
          (1 - t) ** 2 * x + 2 * (1 - t) * t * qx + t * t * ex,
          (1 - t) ** 2 * y + 2 * (1 - t) * t * qy + t * t * ey,
        ]);
      }
      [x, y] = [ex, ey];
      continue;
    }
    pts.push([x, y]);
  }
  return pts;
}

/** The outline of a stroke `w` wide along the polyline: mitred corners, square ends. Clockwise. */
function outline(p: Pt[], w: number): Pt[] {
  const h = w / 2;
  const dir = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const side = (sign: number): Pt[] =>
    p.map((q, i) => {
      const a = dir(p[Math.max(0, i - 1)], p[Math.max(1, i)]);
      const b = dir(p[Math.min(p.length - 2, i)], p[Math.min(p.length - 1, i + 1)]);
      const m: Pt = [a[0] + b[0], a[1] + b[1]];
      const ml = Math.hypot(m[0], m[1]);
      const k = h / Math.max(0.35, (m[0] * a[0] + m[1] * a[1]) / ml);
      const cap = i === 0 ? -h : i === p.length - 1 ? h : 0;
      return [q[0] + (sign * -m[1] * k) / ml + a[0] * cap, q[1] + (sign * m[0] * k) / ml + a[1] * cap];
    });
  const ring = [...side(1), ...side(-1).reverse()];
  const area = ring.reduce(
    (s, q, i) => s + q[0] * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * q[1],
    0,
  );
  return area < 0 ? ring.reverse() : ring;
}

const VIAS: Vias = { at: MONOGRAM.pins, r: PIN_R + PIN_W / 2 };
const back = (q: Pt): Pt => [q[0] + DEPTH[0], q[1] + DEPTH[1]];

interface Bar {
  face: Pt[];
  fill: string | Gradient;
  top: string;
  side: string;
}

/** A circle of radius r about o, as 48 points. */
const circle = (o: Pt, r: number): Pt[] =>
  Array.from(
    { length: 48 },
    (_, i): Pt => [o[0] + r * Math.cos((i / 48) * 2 * Math.PI), o[1] + r * Math.sin((i / 48) * 2 * Math.PI)],
  );

/** A via: a plated hole drilled through the block, front face to back, built like a tie: one flat
 *  colour, set into the block behind the bars' walls and faces. Its barrel is the pad's edge pushed back along DEPTH. */
function barrel(at: Pt, c: MarkColours): Layer {
  const r = PIN_R + PIN_W / 2;
  const a = Math.atan2(DEPTH[1], DEPTH[0]);
  const half = (o: Pt, from: number): Pt[] =>
    Array.from(
      { length: 25 },
      (_, i): Pt => [o[0] + r * Math.cos(from + (i / 24) * Math.PI), o[1] + r * Math.sin(from + (i / 24) * Math.PI)],
    );
  return { kind: 'poly', points: [...half(at, a + Math.PI / 2), ...half(back(at), a - Math.PI / 2)], fill: c.tie };
}

/** The via seen from the front: its pad ring on the face, the bore's wall seen inside the opening
 *  in the tie's colour, and the ground straight through it where the
 *  front and back openings overlap. */
function bore(at: Pt, c: MarkColours): Layer[] {
  const r = PIN_R - PIN_W / 2;
  const far = back(at);
  const inside = (o: Pt) => (q: Pt) => Math.hypot(q[0] - o[0], q[1] - o[1]) <= r + 1e-9;
  const through = [...circle(at, r).filter(inside(far)), ...circle(far, r).filter(inside(at))];
  const mid: Pt = [(at[0] + far[0]) / 2, (at[1] + far[1]) / 2];
  through.sort((p, q) => Math.atan2(p[1] - mid[1], p[0] - mid[0]) - Math.atan2(q[1] - mid[1], q[0] - mid[0]));
  const ring: Layer = { kind: 'pin', at, r: PIN_R, fill: c.ground, ring: c.pin, width: PIN_W };
  const wall: Layer = { kind: 'poly', points: circle(at, r), fill: c.tie };
  return through.length > 2 ? [ring, wall, { kind: 'poly', points: through, fill: c.ground }] : [ring, wall];
}

/** The block mark, back to front: the walls behind a via, each via's barrel, the walls in front of it (walls drilled where they run inside a via), then the faces, then each via's front. */
export function blockMark(c: MarkColours): { view: { x: number; y: number; w: number; h: number }; layers: Layer[] } {
  const s = outline(polyline(MONOGRAM.s), NET);
  const xs = s.map((q) => q[0]);
  const ys = s.map((q) => q[1]);
  const gloss: Gradient = {
    stops: [c.gloss0, c.gloss1, c.gloss0],
    from: [Math.min(...xs), Math.min(...ys)],
    to: [Math.max(...xs), Math.max(...ys)],
  };
  const bars: Bar[] = [
    ...MONOGRAM.ties.map((d) => ({ face: outline(polyline(d), TIE), fill: c.tie, top: c.tie, side: c.tie })),
    { face: s, fill: gloss, top: c.gloss1, side: c.gloss0 },
    { face: outline(polyline(MONOGRAM.j), NET), fill: c.signal, top: c.signal, side: c.signalShadow },
  ];
  const walls: Wall<Layer>[] = [];
  for (const bar of bars) {
    bar.face.forEach((a, i) => {
      const b = bar.face[(i + 1) % bar.face.length];
      const [nx, ny] = [b[1] - a[1], a[0] - b[0]];
      if (nx * DEPTH[0] + ny * DEPTH[1] <= 0) return;
      const fill = -ny > nx ? bar.top : bar.side;
      // A wall is a strip along its edge, the full depth back; only the stretches not buried in another
      // solid are drawn.
      for (const [u0, u1] of exposed(
        a,
        b,
        bars.filter((o) => o !== bar).map((o) => o.face),
        VIAS,
      )) {
        const p = (u: number): Pt => [a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1])];
        const [q0, q1] = [p(u0), p(u1)];
        walls.push({
          edge: [q0, q1],
          hidden: behindVia(q0, q1, VIAS, DEPTH),
          layer: { kind: 'poly', points: [q0, q1, back(q1), back(q0)], fill },
        });
      }
    });
  }
  const order = paintOrder(walls, DEPTH);
  const layers: Layer[] = [
    // The walls a via's barrel stands in front of, the barrels, then the walls that stand in front of them.
    ...order.filter((w) => w.hidden).map((w) => w.layer),
    ...MONOGRAM.pins.map((at) => barrel(at, c)),
    ...order.filter((w) => !w.hidden).map((w) => w.layer),
    ...bars.map((bar): Layer => ({ kind: 'poly', points: bar.face, fill: bar.fill, edge: c.ground })),
    ...MONOGRAM.pins.flatMap((at) => bore(at, c)),
  ];
  const pad = PIN_R + PIN_W;
  const { x, y, w, h } = MONOGRAM.view;
  return { view: { x: x - pad, y: y - pad + DEPTH[1], w: w + 2 * pad + DEPTH[0], h: h + 2 * pad - DEPTH[1] }, layers };
}

export const EDGE_WIDTH = EDGE_W;
