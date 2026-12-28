import type { Baked } from '../drawing/monodraw';
import type { V3 } from '../drawing/monoline';
import { shipScene } from '../hiddenship';
import { CORE, DECK } from './plantparts';
import { MAST_TOP } from './plantcore';
import { plantHidden, type PlantPoints } from './plantscene';
import { teamHidden } from './teamscene';
import type { HiddenScene } from '../hiddenline';
import { PIPE } from './plantsite';
import { binPlates, hidden, see, seen } from './plantsee';
import type { CoreSpot, PlantSheet, Pt, TreeSheet, Weight } from './plantsheet';

/** The plant, worked out once at the site's build: the 3D model seen from the one isometric
 *  direction every hidden-line scene on the site uses, with every line cut where a solid stands
 *  in front of it. What is left is a flat drawing (paths per line weight, on a sheet 100 wide)
 *  and the places the game hangs its moving parts on. A browser only draws it. The trees are
 *  drawn apart, each on its own, so the page can sway them. */

const WEIGHTS = ['edge', 'soft', 'faint'] as const;
type Seg = [number, number, number, number];

/** Every plate, the still ones and each moving part's put where it stands. */
function plates(b: Baked): Float32Array {
  const parts = [b.root.fill.ground ?? new Float32Array()];
  for (const l of b.lives) {
    const f = l.layer.fill.ground;
    if (!f) continue;
    const moved = new Float32Array(f.length);
    for (let i = 0; i < f.length; i++) moved[i] = (f[i] ?? 0) + (l.pivot[i % 3] ?? 0);
    parts.push(moved);
  }
  const out = new Float32Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

export const bakePlant = (players: number, shared = 2): PlantSheet =>
  bakeSite(`plant for ${players} and ${shared} shared`, (got) => plantHidden(players, shared, got));

/** The plant for a team battle: `teams` lines of `size` reactors and a health silo. */
export const bakeTeams = (teams: number, size: number): PlantSheet =>
  bakeSite(`plant for ${teams} teams of ${size}`, (got) => teamHidden(teams, size, got));

function bakeSite(name: string, scene: (got: (p: PlantPoints) => void) => HiddenScene): PlantSheet {
  // Built and checked as every hidden-line scene is (kit/hiddenship.ts): clashes, cables, the frame,
  // lines a plate would show through, sunk details. Its still lines come back with every stretch a
  // still plate hides already removed, cut finely enough for the widest screen.
  const got: { points?: PlantPoints } = {};
  const { baked, findings } = shipScene(
    scene((p) => {
      got.points = p;
    }),
  );
  if (findings.length) throw new Error(`${name}:\n  ${findings.join('\n  ')}`);
  const { points } = got;
  if (!points) throw new Error(`${name}: the scene gave no points`);
  const bins = binPlates(plates(baked));
  // The trees move, so the still drawing's cull does not judge them: they, and any still line a
  // tree stands in front of, are cut against the plates as they stand.
  const treeBins = binPlates(plates({ ...baked, root: { ...baked.root, fill: {} } }));

  // Cut every line to the stretches nothing stands in front of: the still drawing, then each tree.
  const cut = (
    lines: Partial<Record<Weight, Float32Array>>,
    by: V3 = [0, 0, 0],
    against: Map<string, number[][]> = bins,
  ): Record<Weight, Seg[]> => {
    const out: Record<Weight, Seg[]> = { edge: [], soft: [], faint: [] };
    for (const tier of WEIGHTS) {
      const segs = lines[tier];
      for (let i = 0; segs && i + 5 < segs.length; i += 6) {
        const a = see((segs[i] ?? 0) + by[0], (segs[i + 1] ?? 0) + by[1], (segs[i + 2] ?? 0) + by[2]);
        const b = see((segs[i + 3] ?? 0) + by[0], (segs[i + 4] ?? 0) + by[1], (segs[i + 5] ?? 0) + by[2]);
        out[tier].push(...(seen(against, a, b) as Seg[]));
      }
    }
    return out;
  };
  const still = cut(baked.root.line, [0, 0, 0], treeBins);
  const trees = baked.lives.map((l) => ({ pivot: l.pivot, segs: cut(l.layer.line, l.pivot) }));
  let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity];
  for (const set of [still, ...trees.map((t) => t.segs)])
    for (const tier of WEIGHTS)
      for (const [ax, ay, bx, by] of set[tier]) {
        [x0, x1, y0, y1] = [Math.min(x0, ax, bx), Math.max(x1, ax, bx), Math.min(y0, ay, by), Math.max(y1, ay, by)];
      }

  // Room above the back reactors for their name tags, which hang over their masts.
  y0 -= MAST_TOP;
  const scale = 100 / (x1 - x0);
  const r2 = (n: number): number => Math.round(n * 100) / 100;
  const flat = (sx: number, sy: number): Pt => [r2((sx - x0) * scale), r2((sy - y0) * scale)];
  const put = (p: V3, y: number): Pt => {
    const [sx, sy] = see(p[0], y, p[2]);
    return flat(sx, sy);
  };
  const path = (segs: Seg[]): string =>
    segs.map(([ax, ay, bx, by]) => `M${flat(ax, ay).join(' ')}L${flat(bx, by).join(' ')}`).join('');
  const paths = (set: Record<Weight, Seg[]>): Record<Weight, string> => ({
    edge: path(set.edge),
    soft: path(set.soft),
    faint: path(set.faint),
  });
  // A drained pipe is painted along its middle, where it shows: lifted to the pipe's near skin.
  const drained = (way: V3[]): string =>
    path(way.slice(1).flatMap((p, i) => seen(bins, see(...(way[i] ?? p)), see(...p), PIPE.r + 0.12) as Seg[]));
  const top = CORE.foot + CORE.h;
  const spot = (core: V3, i: number): CoreSpot => ({
    floor: put(core, CORE.foot),
    top: put(core, top),
    tag: put(core, top + MAST_TOP + 0.3),
    drain: (points.drains[i] ?? []).map((p) => put(p, p[1])),
    drained: drained(points.drains[i] ?? []),
  });
  const tree = ({ pivot, segs }: (typeof trees)[number]): TreeSheet => {
    const all = WEIGHTS.flatMap((w) => segs[w]).flatMap(([ax, ay, bx, by]) => [flat(ax, ay), flat(bx, by)]);
    const [bx0, by0] = [Math.min(...all.map((p) => p[0])), Math.min(...all.map((p) => p[1]))];
    const [bx1, by1] = [Math.max(...all.map((p) => p[0])), Math.max(...all.map((p) => p[1]))];
    return { lines: paths(segs), box: [r2(bx0), r2(by0), r2(bx1 - bx0), r2(by1 - by0)], foot: put(pivot, 0) };
  };
  // A walk is kept where a person on it (feet and head) is seen, in runs long enough to walk.
  const walks = points.walks.flatMap((way) => {
    const runs: Pt[][] = [[]];
    way.forEach((p, i) => {
      const next = way[i + 1];
      const steps = next ? Math.max(1, Math.ceil(Math.hypot(next[0] - p[0], next[2] - p[2]) / 0.5)) : 1;
      for (let s = 0; s < steps; s++) {
        const q: V3 = next ? [p[0] + ((next[0] - p[0]) * s) / steps, 0, p[2] + ((next[2] - p[2]) * s) / steps] : p;
        const clear = [0.2, 1.6].every((y) => !hidden(bins, ...(see(q[0], y, q[2]) as [number, number, number])));
        const run = runs[runs.length - 1];
        if (clear) run?.push(put(q, 0));
        else if (run?.length) runs.push([]);
      }
    });
    return runs.filter((r) => r.length >= 8).map((r) => r.filter((_, i) => i % 3 === 0 || i === r.length - 1));
  });
  const { waste } = points;
  return {
    height: r2((y1 - y0) * scale),
    lines: paths(still),
    vessel: r2(CORE.r * scale),
    pipe: r2(PIPE.r * 2 * scale),
    foot: r2(CORE.footR * scale),
    metre: r2(scale * Math.hypot(...see(1, 0, 0).slice(0, 2))),
    deck: [r2(DECK.w * scale), r2(DECK.l * scale)],
    seats: points.seats.map(spot),
    towers: points.towers.map((t) => put(t, t[1])),
    waste: {
      tank: put(waste.tank, waste.tank[1]),
      r: r2(waste.tankR * scale),
      spout: put(waste.spout, waste.spout[1]),
      pour: put(waste.pour, waste.pour[1]),
      stack: put(waste.stack, waste.stack[1]),
    },
    shared: points.shared.map((core, i) => spot(core, points.seats.length + i)),
    health: points.health.map((core, i) => spot(core, points.seats.length + points.shared.length + i)),
    store: put(points.store, DECK.top),
    control: put(points.control, 2),
    beacon: put(points.beacon, points.beacon[1]),
    trees: trees.map(tree),
    lanes: points.lanes.map(([a, b]): [Pt, Pt] => [put(a, a[1]), put(b, b[1])]),
    walks,
  };
}
