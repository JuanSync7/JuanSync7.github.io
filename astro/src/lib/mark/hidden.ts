/* Hidden surfaces for the SJ block mark (sj.ts): which stretch of each bar's wall shows, and the order
   the walls are painted in, so the flat drawing hides what the solid would (checked against the mark
   built as real solids and rendered in Blender). Every solid spans the same depth along DEPTH. Like
   sj.ts it has no other imports and only erasable TypeScript, so node can import it directly. */

type Pt = readonly [number, number];

/** The vias: drilled cylinders of radius r about each point, through the full depth. */
export interface Vias {
  at: readonly Pt[];
  r: number;
}

/** Whether q lies inside the polygon. */
function inside(q: Pt, poly: Pt[]): boolean {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [a, b] = [poly[i], poly[j]];
    if (a[1] > q[1] !== b[1] > q[1] && q[0] < ((b[0] - a[0]) * (q[1] - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit;
  }
  return hit;
}

/** The stretches of the edge a→b (as fractions 0 to 1 along it) not buried in another solid: a via's
 *  cylinder (drilled away) or another bar (a tie's ends run into the S and the J). Every solid spans the
 *  same depth, so a wall is buried exactly where its edge is. */
export function exposed(a: Pt, b: Pt, others: Pt[][], vias: Vias): [number, number][] {
  const r = vias.r;
  const N = 240;
  const open = (u: number): boolean => {
    const q: Pt = [a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1])];
    return !vias.at.some((at) => Math.hypot(q[0] - at[0], q[1] - at[1]) < r) && !others.some((o) => inside(q, o));
  };
  const out: [number, number][] = [];
  let from = -1;
  for (let k = 0; k <= N; k++) {
    const ok = open(k / N);
    if (ok && from < 0) from = k / N;
    if ((!ok || k === N) && from >= 0) {
      const to = ok ? 1 : (k - 0.5) / N;
      if (to > from) out.push([from === 0 ? 0 : from - 0.5 / N, to]);
      from = -1;
    }
  }
  return out;
}

/** Whether a via's barrel stands in front of the wall on the edge a→b: from points across the wall,
 *  trace back towards the viewer (against DEPTH) and see whether the line passes through a cylinder. */
export function behindVia(a: Pt, b: Pt, vias: Vias, depth: Pt): boolean {
  const r = vias.r - 0.05;
  for (let i = 0; i <= 8; i++)
    for (let j = 1; j <= 8; j++) {
      const [u, t] = [i / 8, j / 8];
      for (let k = 0; k < 16; k++) {
        const s = (t * k) / 16;
        const x = a[0] + u * (b[0] - a[0]) + s * depth[0];
        const y = a[1] + u * (b[1] - a[1]) + s * depth[1];
        if (vias.at.some((at) => Math.hypot(x - at[0], y - at[1]) < r)) return true;
      }
    }
  return false;
}

/** A bar's wall: the stretch of edge it stands on, whether a via's barrel is in front of it, and what to paint. */
export interface Wall<L> {
  edge: [Pt, Pt];
  hidden: boolean;
  layer: L;
}

/** Where the wall on edge a→b is drawn at screen point p: how far along the edge and how far back (0
 *  to 1 each), or null when the wall is not there. */
function onWall([a, b]: readonly [Pt, Pt], p: Pt, DEPTH: Pt): [number, number] | null {
  const e: Pt = [b[0] - a[0], b[1] - a[1]];
  const det = e[0] * DEPTH[1] - e[1] * DEPTH[0];
  if (Math.abs(det) < 1e-9) return null;
  const f: Pt = [p[0] - a[0], p[1] - a[1]];
  const u = (f[0] * DEPTH[1] - f[1] * DEPTH[0]) / det;
  const t = (e[0] * f[1] - e[1] * f[0]) / det;
  return u > 0.02 && u < 0.98 && t > 0.02 && t < 0.98 ? [u, t] : null;
}

/** The walls back to front. Where two walls cover the same point, the one further back there is
 *  painted first; walls that never meet keep a back-to-front order by where they stand. */
export function paintOrder<L>(walls: Wall<L>[], DEPTH: Pt): Wall<L>[] {
  const after = walls.map(() => new Set<number>());
  const behind = (i: number, j: number): boolean => {
    let votes = 0;
    for (let a = 1; a < 6; a++)
      for (let b = 1; b < 6; b++) {
        const [p, q] = walls[i].edge;
        const pt: Pt = [
          p[0] + (a / 6) * (q[0] - p[0]) + (b / 6) * DEPTH[0],
          p[1] + (a / 6) * (q[1] - p[1]) + (b / 6) * DEPTH[1],
        ];
        const there = onWall(walls[j].edge, pt, DEPTH);
        if (there) votes += there[1] < b / 6 ? 1 : -1;
      }
    return votes > 0;
  };
  walls.forEach((_, i) => walls.forEach((_, j) => i !== j && behind(i, j) && after[i].add(j)));
  const key = (w: Wall<L>) => w.edge[0][0] + w.edge[1][0] - w.edge[0][1] - w.edge[1][1];
  const left = new Set(walls.map((_, i) => i));
  const out: Wall<L>[] = [];
  while (left.size) {
    // Of the walls nothing still waiting must go before, the one furthest back.
    const ready = [...left].filter((i) => ![...left].some((j) => after[j].has(i)));
    const pick = (ready.length ? ready : [...left]).reduce((m, i) => (key(walls[i]) > key(walls[m]) ? i : m));
    left.delete(pick);
    out.push(walls[pick]);
  }
  return out;
}
