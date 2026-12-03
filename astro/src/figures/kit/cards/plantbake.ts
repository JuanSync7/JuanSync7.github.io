import { bake } from '../drawing/monodraw';
import { Sketch, type V3 } from '../drawing/monoline';
import { CORE, DECK } from './plantparts';
import { plantScene } from './plantscene';
import { PIPE } from './plantsite';
import { binPlates, DIR, see, seen } from './plantsee';
import type { CoreSpot, PlantSheet, Pt, Weight } from './plantsheet';

/** The plant, worked out once at the site's build: the 3D model seen from the one isometric
 *  direction every hidden-line scene on the site uses, with every line cut where a solid stands
 *  in front of it. What is left is a flat drawing (paths per line weight, on a sheet 100 wide)
 *  and the places the game hangs its moving parts on. A browser only draws it. */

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
      out.push(...seen(bins, a, b));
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
  // A drained pipe is painted along its middle, where it shows: lifted to the pipe's near skin.
  const drained = (way: V3[]): string =>
    way
      .slice(1)
      .flatMap((p, i) => seen(bins, see(...(way[i] ?? p)), see(...p), PIPE.r + 0.12))
      .map(
        ([ax = 0, ay = 0, bx = 0, by = 0]) =>
          `M${r2((ax - x0) * scale)} ${r2((ay - y0) * scale)}L${r2((bx - x0) * scale)} ${r2((by - y0) * scale)}`,
      )
      .join('');
  const top = CORE.foot + CORE.h;
  const spot = (core: V3, i: number): CoreSpot => ({
    floor: put(core, CORE.foot),
    top: put(core, top),
    tag: put(core, top + 2.6),
    drain: (points.drains[i] ?? []).map((p) => put(p, p[1])),
    drained: drained(points.drains[i] ?? []),
  });
  const [a, b] = points.shared;
  return {
    height: r2((y1 - y0) * scale),
    lines: { edge: path('edge'), soft: path('soft'), faint: path('faint') },
    vessel: r2(CORE.r * scale),
    pipe: r2(PIPE.r * 2 * scale),
    foot: r2(CORE.footR * scale),
    deck: [r2(DECK.w * scale), r2(DECK.l * scale)],
    seats: points.seats.map(spot),
    towers: points.towers.map((t) => put(t, t[1])),
    waste: {
      tank: put(points.waste.tank, points.waste.tank[1]),
      r: r2(points.waste.tankR * scale),
      spout: put(points.waste.spout, points.waste.spout[1]),
    },
    shared: [spot(a, points.seats.length), spot(b, points.seats.length + 1)],
    store: put(points.store, DECK.top),
    control: put(points.control, 2),
    beacon: put(points.beacon, points.beacon[1]),
  };
}
