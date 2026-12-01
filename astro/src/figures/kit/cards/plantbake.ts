import { Vector3 } from 'three';
import { bake } from '../drawing/monodraw';
import { Sketch, type V3 } from '../drawing/monoline';
import { CORE, DECK } from './plantparts';
import { plantScene } from './plantscene';
import type { CoreSpot, PlantSheet, Pt, Weight } from './plantsheet';

/** The plant, worked out once at the site's build: the 3D model seen from the one isometric
 *  direction every hidden-line scene on the site uses, with every line cut where a solid stands
 *  in front of it. What is left is a flat drawing (paths per line weight, on a sheet 100 wide)
 *  and the places the game hangs its moving parts on. A browser only draws it. */

/** A 2:1 isometric from the front right, 30° above the ground (as the lab room). */
const DIR = new Vector3(
  Math.SQRT1_2 * Math.cos(Math.PI / 6),
  Math.sin(Math.PI / 6),
  Math.SQRT1_2 * Math.cos(Math.PI / 6),
);
const RIGHT = new Vector3(1, 0, -1).normalize();
const UP = new Vector3().crossVectors(DIR, RIGHT).normalize();
/** A point on the picture plane, and how near the viewer it is. */
const see = (x: number, y: number, z: number): [number, number, number] => [
  x * RIGHT.x + z * RIGHT.z,
  -(x * UP.x + y * UP.y + z * UP.z),
  x * DIR.x + y * DIR.y + z * DIR.z,
];

const CELL = 1.5;
const STEP = 0.2;
const NEAR = 0.06;

/** Every plate triangle, binned by where it falls on the picture, so a point is tested against
 *  the few that could cover it. */
function binPlates(tris: Float32Array): Map<string, number[][]> {
  const bins = new Map<string, number[][]>();
  for (let i = 0; i + 8 < tris.length; i += 9) {
    const t = [
      see(tris[i] ?? 0, tris[i + 1] ?? 0, tris[i + 2] ?? 0),
      see(tris[i + 3] ?? 0, tris[i + 4] ?? 0, tris[i + 5] ?? 0),
      see(tris[i + 6] ?? 0, tris[i + 7] ?? 0, tris[i + 8] ?? 0),
    ].flat();
    const xs = [t[0] ?? 0, t[3] ?? 0, t[6] ?? 0];
    const ys = [t[1] ?? 0, t[4] ?? 0, t[7] ?? 0];
    for (let cx = Math.floor(Math.min(...xs) / CELL); cx <= Math.floor(Math.max(...xs) / CELL); cx++)
      for (let cy = Math.floor(Math.min(...ys) / CELL); cy <= Math.floor(Math.max(...ys) / CELL); cy++) {
        const key = `${cx},${cy}`;
        const bin = bins.get(key);
        if (bin) bin.push(t);
        else bins.set(key, [t]);
      }
  }
  return bins;
}

/** Whether a solid stands between the viewer and a point. */
function hidden(bins: Map<string, number[][]>, x: number, y: number, depth: number): boolean {
  for (const t of bins.get(`${Math.floor(x / CELL)},${Math.floor(y / CELL)}`) ?? []) {
    const [ax, ay, ad, bx, by, bd, cx, cy, cd] = t as [
      number,
      number,
      number,
      number,
      number,
      number,
      number,
      number,
      number,
    ];
    const den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    if (Math.abs(den) < 1e-9) continue;
    const u = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / den;
    const v = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / den;
    if (u < 0 || v < 0 || u + v > 1) continue;
    if (u * ad + v * bd + (1 - u - v) * cd > depth + NEAR) return true;
  }
  return false;
}

export function bakePlant(players: number): PlantSheet {
  const k = new Sketch();
  const points = plantScene(k, players);
  const clashes = k.clashes();
  if (clashes.length) throw new Error(`plant for ${players}: parts stand inside each other: ${clashes.join(', ')}`);
  const baked = bake(k, DIR.clone().negate());
  const bins = binPlates(baked.root.fill.ground ?? new Float32Array());

  // Cut every line to the stretches nothing stands in front of.
  const kept: Partial<Record<Weight, number[][]>> = {};
  let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity];
  for (const tier of ['edge', 'soft', 'faint'] as const) {
    const segs = baked.root.line[tier];
    if (!segs) continue;
    const out: number[][] = [];
    for (let i = 0; i + 5 < segs.length; i += 6) {
      const a = see(segs[i] ?? 0, segs[i + 1] ?? 0, segs[i + 2] ?? 0);
      const b = see(segs[i + 3] ?? 0, segs[i + 4] ?? 0, segs[i + 5] ?? 0);
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / STEP));
      let from: number | null = null;
      for (let s = 0; s <= n; s++) {
        const t = (s + 0.5) / (n + 1);
        const seen = !hidden(bins, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t);
        if (seen && from === null) from = s / (n + 1);
        if ((!seen || s === n) && from !== null) {
          const to = seen ? 1 : s / (n + 1);
          out.push([
            a[0] + (b[0] - a[0]) * from,
            a[1] + (b[1] - a[1]) * from,
            a[0] + (b[0] - a[0]) * to,
            a[1] + (b[1] - a[1]) * to,
          ]);
          from = null;
        }
      }
    }
    for (const [ax, ay, bx, by] of out as [number, number, number, number][]) {
      [x0, x1, y0, y1] = [Math.min(x0, ax, bx), Math.max(x1, ax, bx), Math.min(y0, ay, by), Math.max(y1, ay, by)];
    }
    kept[tier] = out;
  }

  // Room above the back reactors for their name tags.
  y0 -= 2.5;
  const scale = 100 / (x1 - x0);
  const r2 = (n: number): number => Math.round(n * 100) / 100;
  const put = (p: V3, y: number): Pt => {
    const [sx, sy] = see(p[0], y, p[2]);
    return [r2((sx - x0) * scale), r2((sy - y0) * scale)];
  };
  const path = (weight: Weight): string =>
    (kept[weight] ?? [])
      .map(
        (s) =>
          `M${r2(((s[0] ?? 0) - x0) * scale)} ${r2(((s[1] ?? 0) - y0) * scale)}L${r2(((s[2] ?? 0) - x0) * scale)} ${r2(((s[3] ?? 0) - y0) * scale)}`,
      )
      .join('');
  const top = CORE.foot + CORE.h;
  const spot = (core: V3, i: number): CoreSpot => ({
    floor: put(core, CORE.foot),
    top: put(core, top),
    tag: put(core, top + 2.6),
    drain: (points.drains[i] ?? []).map((p) => put(p, p[1])),
  });
  const [a, b] = points.shared;
  return {
    height: r2((y1 - y0) * scale),
    lines: { edge: path('edge'), soft: path('soft'), faint: path('faint') },
    vessel: r2(CORE.r * scale),
    foot: r2(CORE.footR * scale),
    deck: [r2(DECK.w * scale), r2(DECK.l * scale)],
    seats: points.seats.map(spot),
    waste: {
      tank: put(points.waste.tank, points.waste.tank[1]),
      r: r2(points.waste.tankR * scale),
      spout: put(points.waste.spout, points.waste.spout[1]),
      stack: put(points.waste.stack, points.waste.stack[1]),
    },
    shared: [spot(a, points.seats.length), spot(b, points.seats.length + 1)],
    store: put(points.store, DECK.top),
    control: put(points.control, 2),
    beacon: put(points.beacon, points.beacon[1]),
  };
}
