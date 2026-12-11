// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { anchorOf, type Placed, type Spec } from './compose.ts';
import { LIMITS } from './limits.ts';
import type { Aabb, Mark } from './measure.ts';
import type { V3 } from './pen.ts';
import { fmt } from './spans.ts';

/** A scene's cables, from its data: anchors that exist, runs along one axis, none through a still solid or
 *  under the floor, and the site's cable rule mirrored so a route its build would refuse fails here: no more
 *  than `cableAir` of air on a lead, and a straight run of at least `cableLead` out of each port. */

const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Does the straight run a→b pass through the inside of box b0 (its faces excluded)? */
function through(a: V3, b: V3, box: Aabb): boolean {
  const t = LIMITS.overlapTol;
  let [lo, hi] = [0, 1];
  for (let i = 0; i < 3; i++) {
    const [p, d, mn, mx] = [a[i] ?? 0, (b[i] ?? 0) - (a[i] ?? 0), (box[i] ?? 0) + t, (box[i + 3] ?? 0) - t];
    if (Math.abs(d) < 1e-12) {
      if (p <= mn || p >= mx) return false;
    } else {
      const [t0, t1] = [(mn - p) / d, (mx - p) / d].sort((x, y) => x - y) as [number, number];
      [lo, hi] = [Math.max(lo, t0), Math.min(hi, t1)];
      if (lo >= hi) return false;
    }
  }
  return true;
}

/** How far point p stands from box b (0 inside or on it). */
const away = (p: V3, b: Aabb): number =>
  Math.hypot(...[0, 1, 2].map((i) => Math.max((b[i] ?? 0) - (p[i] ?? 0), 0, (p[i] ?? 0) - (b[i + 3] ?? 0))));

/** Where the lead first crosses more than `cableAir` of air (resting on or beside a solid, or hanging
 *  straight down, resets it), or null. */
function floatsAt(pts: readonly V3[], r: number, solids: readonly Mark[]): V3 | null {
  let free = 0;
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1] ?? pts[0], pts[i] ?? pts[0]];
    if (!a || !b) continue;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const hangs = len > 0 && Math.abs(b[1] - a[1]) / len > 0.96;
    const n = Math.max(1, Math.round(len / LIMITS.cableStep));
    for (let s = 1; s <= n; s++) {
      const p: V3 = [a[0] + ((b[0] - a[0]) * s) / n, a[1] + ((b[1] - a[1]) * s) / n, a[2] + ((b[2] - a[2]) * s) / n];
      const rests = solids.some((m) => away(p, m.box) <= r + LIMITS.cableRest);
      free = rests || hangs ? 0 : free + len / n;
      if (free > LIMITS.cableAir + 1e-9) return p;
    }
  }
  return null;
}

/** Every way the scene's cables break the rules; `still` are the still solids a run may not pass through,
 *  `solids` every solid a lead may rest on (the floor and the movers at rest included). */
export function linkIssues(
  spec: Spec,
  placedMap: ReadonlyMap<string, Placed>,
  still: readonly Mark[],
  solids: readonly Mark[],
  say: (c: string, m: string) => void,
): void {
  const names = new Set<string>(['floor', ...spec.parts.map((p) => p.id)]);
  for (const l of spec.links ?? []) {
    if (!KEBAB.test(l.name) || names.has(l.name)) say('name', `cable '${l.name}' is not a unique kebab-case name`);
    names.add(l.name);
    const [a, b] = [anchorOf(placedMap, l.from), anchorOf(placedMap, l.to)];
    if (!a || !b) {
      say('link', `${l.name}: ${!a ? l.from : l.to} is no anchor of a placed part (see the part's anchors)`);
      continue;
    }
    const pts = [a.at, ...l.via, b.at];
    pts.slice(1).forEach((q, i) => {
      const p = pts[i] ?? q;
      const moved = [0, 1, 2].filter((j) => Math.abs((q[j] ?? 0) - (p[j] ?? 0)) > LIMITS.axisTol).length;
      if (moved > 1) say('link', `${l.name}: the run ${fmt(p)} → ${fmt(q)} is diagonal; add a corner so each run follows one axis`); // prettier-ignore
      const hit = still.find((m) => through(p, q, m.box));
      if (hit) say('link', `${l.name}: the run ${fmt(p)} → ${fmt(q)} passes through ${hit.obj}; route round it`); // prettier-ignore
      if ((q[1] ?? 0) < 0) say('link', `${l.name}: a corner is under the floor`);
    });
    const runs: [V3 | undefined, V3 | undefined, 'port' | 'tie', string][] = [
      [pts[0], pts[1], a.kind, l.from],
      [pts[pts.length - 1], pts[pts.length - 2], b.kind, l.to],
    ];
    for (const [end, next, kind, ref] of runs) {
      const len = end && next ? Math.hypot(next[0] - end[0], next[1] - end[1], next[2] - end[2]) : 0;
      if (kind === 'port' && len < LIMITS.cableLead - 1e-9) say('link', `${l.name}: it leaves ${ref} straight for only ${len.toFixed(3)} m; a plug needs ${LIMITS.cableLead} m before the first corner`); // prettier-ignore
    }
    const air = floatsAt(pts, l.r ?? LIMITS.cableR, solids);
    if (air) say('link', `${l.name}: it crosses more than ${LIMITS.cableAir} m of air near ${fmt(air)}; lay it on the floor or a top, or let it hang straight down`); // prettier-ignore
  }
}
