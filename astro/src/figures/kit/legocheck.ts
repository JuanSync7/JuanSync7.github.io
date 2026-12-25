// One source: JuanSync7/frontend-kit, bricks/src (@juansync7/bricks). A project's copy is synced from it, never edited.
import { clashes } from './legoclash.ts';
import { linksOf } from './legojoint.ts';
import { cellsOf, key, type Piece } from './legoset.ts';

/** The checks every LEGO model must pass, kept apart from the catalogue and the swap so the code
 *  that builds a model is not the code that judges it. Pure, so a project runs it in node over its
 *  models, and at build in every figure (`mustHold`, which throws). */

export interface Report {
  clipping: string[];
  floating: string[];
  offGrid: string[];
  dangling: string[];
}

const label = (pieces: Piece[], i: number): string => {
  const p = pieces[i];
  return p ? name(p, i) : `#${i}`;
};
const name = (p: Piece, i: number): string => `#${i} ${p.kind} at ${p.x},${p.y},${p.z}${p.sub ? ` in ${p.sub}` : ''}`;

/** Checks causal build sequence: no connected piece lands before its support, and every
 *  sub-assembly finishes on its build pad before docking onto an already-placed parent joint. */
function checkDangling(pieces: Piece[], adj: number[][], connected: Set<number>): string[] {
  if (!pieces.some((p) => (p.order ?? 0) > 0)) return [];
  const out: string[] = [];
  const world = new Set<number>();
  const subPlaced = new Set<number>();
  const minY = new Map<string, number>();
  const subs = new Map<string, number[]>();
  pieces.forEach((p, i) => {
    if ((p.order ?? 0) === 0) world.add(i);
    if (p.sub) {
      minY.set(p.sub, Math.min(minY.get(p.sub) ?? Infinity, p.y));
      subs.set(p.sub, [...(subs.get(p.sub) ?? []), i]);
    }
  });
  type Ev = { t: number; kind: 'piece'; i: number } | { t: number; kind: 'dock'; sub: string; list: number[] };
  const events: Ev[] = [];
  pieces.forEach((p, i) => {
    if ((p.order ?? 0) > 0 && connected.has(i)) events.push({ t: p.order ?? 0, kind: 'piece', i });
  });
  for (const [sub, list] of subs) {
    const active = list.filter((i) => connected.has(i));
    if (!active.length) continue;
    const last = Math.max(...active.map((i) => pieces[i]?.order ?? 0));
    const [d0, d1] = pieces[active[0]!]?.dock ?? [last, last];
    for (const i of active)
      if ((pieces[i]?.order ?? 0) > d0 + 1e-9) out.push(`${name(pieces[i]!, i)} lands after ${sub} starts docking`);
    events.push({ t: d1, kind: 'dock', sub, list: active });
  }
  events.sort((a, b) => a.t - b.t || (a.kind === 'piece' ? -1 : 1));
  let cur = 0;
  while (cur < events.length) {
    const t = events[cur]!.t;
    const batch: Ev[] = [];
    while (cur < events.length && Math.abs(events[cur]!.t - t) <= 1e-9) batch.push(events[cur++]!);
    let progress = true;
    const done = new Set<Ev>();
    while (progress) {
      progress = false;
      for (const ev of batch) {
        if (done.has(ev)) continue;
        if (ev.kind === 'piece') {
          const p = pieces[ev.i]!;
          const grounded = p.sub ? p.y === minY.get(p.sub) : Boolean(p.root) || p.y === 0;
          const held = p.sub
            ? (adj[ev.i] ?? []).some((nb) => pieces[nb]?.sub === p.sub && subPlaced.has(nb))
            : (adj[ev.i] ?? []).some((nb) => world.has(nb));
          if (grounded || held) {
            (p.sub ? subPlaced : world).add(ev.i);
            done.add(ev);
            progress = true;
          }
        } else {
          const ext = ev.list.flatMap((i) => (adj[i] ?? []).filter((nb) => pieces[nb]?.sub !== ev.sub));
          if (!ext.length || ext.some((nb) => world.has(nb))) {
            ev.list.forEach((i) => world.add(i));
            done.add(ev);
            progress = true;
          }
        }
      }
    }
    for (const ev of batch) {
      if (done.has(ev)) continue;
      if (ev.kind === 'piece') {
        const p = pieces[ev.i]!;
        out.push(`${name(p, ev.i)} arrives before any piece holding it`);
        (p.sub ? subPlaced : world).add(ev.i);
      } else {
        out.push(`sub-assembly ${ev.sub} docks before its parent joint is placed`);
        ev.list.forEach((i) => world.add(i));
      }
    }
  }
  return out;
}

/** The checks: no two pieces in one cell of a grid, and no overlap between sub-assemblies
 *  (clipping); every piece joined to the root through studs, side studs, hinges or an axle
 *  (floating); every block piece on whole studs and plates of its own grid (off grid); and causal
 *  build sequence without mid-air arrivals (dangling). */
export function inspect(pieces: Piece[]): Report {
  const report: Report = { clipping: [], floating: [], offGrid: [], dangling: [] };
  const owner = new Map<string, number>();
  pieces.forEach((p, i) => {
    const rolling = p.kind === 'wheel' || p.kind === 'axle';
    if (!rolling && ![p.x, p.y, p.z].every(Number.isInteger)) report.offGrid.push(name(p, i));
    for (const c of cellsOf(p)) {
      const at = `${p.sub ?? ''}|${c}`;
      const o = owner.get(at);
      if (o !== undefined && o !== i) report.clipping.push(`${name(p, i)} meets ${name(pieces[o] ?? p, o)} in ${at}`);
      else owner.set(at, i);
    }
  });
  const { adj, hinged } = linksOf(pieces);
  const parent = pieces.map((_, i) => i);
  const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i] ?? i)));
  adj.forEach((nbs, i) => nbs.forEach((j) => (parent[find(i)] = find(j))));
  if (pieces.some((p) => p.sub))
    for (const [a, b] of clashes(pieces, hinged))
      report.clipping.push(`${label(pieces, a)} meets ${label(pieces, b)} across sub-assemblies`);
  pieces.forEach((a, i) => {
    if (a.kind !== 'axle') return;
    for (let z = a.z; z < a.z + a.d; z++)
      for (const x of [a.x - 1, a.x]) {
        const o = owner.get(`|${key(x, Math.floor(a.cy ?? 0), z)}`);
        const host = o !== undefined && (pieces[o]?.kind === 'technic' || pieces[o]?.kind === 'wheel');
        if (o !== undefined && !host) report.clipping.push(`${name(a, i)} runs through ${name(pieces[o] ?? a, o)}`);
      }
  });
  const root = pieces.findIndex((p) => p.root);
  const connected = new Set<number>();
  pieces.forEach((p, i) => {
    if (root < 0 || find(i) !== find(root)) report.floating.push(name(p, i));
    else connected.add(i);
  });
  report.dangling = checkDangling(pieces, adj, connected);
  return report;
}

/** Throws unless the model passes every check. */
export function mustHold(pieces: Piece[], model: string): void {
  const r = inspect(pieces);
  const bad = [
    ...r.offGrid.map((s) => `off grid: ${s}`),
    ...r.clipping.map((s) => `clipping: ${s}`),
    ...r.floating.map((s) => `floating: ${s}`),
    ...r.dangling.map((s) => `dangling: ${s}`),
  ];
  if (bad.length) throw new Error(`lego ${model}: ${bad.length} problem(s)\n${bad.slice(0, 12).join('\n')}`);
}
