// One source: JuanSync7/frontend-kit, bricks/src (@juansync7/bricks). A project's copy is synced from it, never edited.
import { apply, FLANGE_T, flangeOf, KNUCKLE_OUT, KNUCKLE_Y, local, rotate, type V3 } from './legopose.ts';
import { HOLE_Y, PLATE, socketsOf, studsOf, turn, type Piece } from './legoset.ts';

/** Where pieces join, in the model's own space, whatever way up each piece is: a stud (pointing
 *  out of its piece), a socket that takes a stud (pointing back at it), and a hinge knuckle (its
 *  axis). A stud and a socket join where they meet head on; two knuckles join on one axis. Pure. */

export interface Joint {
  kind: 'stud' | 'socket' | 'hinge';
  at: V3;
  dir: V3;
}

const minus = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

export function jointsOf(p: Piece): Joint[] {
  const q = p.pose;
  const turned = (v: V3): V3 => (q ? rotate(q, v) : v);
  const up = turned([0, 1, 0]);
  const down: V3 = [-up[0], -up[1], -up[2]];
  const out: Joint[] = [];
  const { at, top } = studsOf(p);
  for (const [x, z] of at) out.push({ kind: 'stud', at: apply(q, [x + 0.5, top * PLATE, z + 0.5]), dir: up });
  for (const c of socketsOf(p)) {
    const [x = 0, y = 0, z = 0] = c.split(',').map(Number);
    out.push({ kind: 'socket', at: apply(q, [x + 0.5, y * PLATE, z + 0.5]), dir: down });
  }
  if (p.kind === 'bracket') {
    const out0 = turned(minus(local(p, 0, 0, -1), local(p, 0, 0, 0)));
    for (let i = 0; i < p.w; i++)
      for (let k = 0; k < flangeOf(p); k++) out.push({ kind: 'stud', at: apply(q, local(p, i + 0.5, k + 0.5, -FLANGE_T)), dir: out0 }); // prettier-ignore
  }
  if (p.kind === 'jumper') out.push({ kind: 'stud', at: apply(q, local(p, p.w / 2, p.h * PLATE, p.d / 2)), dir: up });
  if (p.kind === 'hinge') {
    const axis = turned(minus(local(p, 1, 0, p.d), local(p, 0, 0, p.d)));
    out.push({ kind: 'hinge', at: apply(q, local(p, p.w / 2, KNUCKLE_Y, p.d + KNUCKLE_OUT)), dir: axis });
  }
  return out;
}

/** A point rounded to a thousandth of a stud, to find joints that meet. */
export const spot = (v: V3): string => v.map((c) => Math.round(c * 1000)).join(',');
export const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Technic holes: the axis x of each, its height, and the z span it runs through. */
export const holesOf = (p: Piece): { x: number; y: number; z0: number; z1: number }[] =>
  p.kind !== 'technic'
    ? []
    : Array.from({ length: p.w - 1 }, (_, k) => ({ x: turn(p, k + 1, 0)[0], y: p.y + HOLE_Y, z0: p.z, z1: p.z + p.d }));

/** Physical adjacency graph between pieces (stud-into-socket, shared hinge axis, or axle through holes/hubs). */
export function linksOf(pieces: Piece[]): { adj: number[][]; hinged: Set<string> } {
  const adj: number[][] = pieces.map(() => []);
  const hinged = new Set<string>();
  const link = (a: number, b: number): void => {
    if (a !== b && !adj[a]?.includes(b)) {
      adj[a]?.push(b);
      adj[b]?.push(a);
    }
  };
  const meet = new Map<string, { i: number; j: Joint }[]>();
  pieces.forEach((p, i) =>
    jointsOf(p).forEach((j) => {
      const k = spot(j.at);
      const list = meet.get(k);
      if (list) list.push({ i, j });
      else meet.set(k, [{ i, j }]);
    }),
  );
  for (const list of meet.values())
    for (const a of list)
      for (const b of list) {
        if (a.i >= b.i) continue;
        const [s, t] = [a.j.kind, b.j.kind];
        const plugged =
          ((s === 'stud' && t === 'socket') || (s === 'socket' && t === 'stud')) && dot(a.j.dir, b.j.dir) < -0.99;
        const pinned = s === 'hinge' && t === 'hinge' && Math.abs(dot(a.j.dir, b.j.dir)) > 0.99;
        if (plugged || pinned) link(a.i, b.i);
        if (pinned) hinged.add(`${a.i}-${b.i}`);
      }
  pieces.forEach((a, i) => {
    if (a.kind !== 'axle') return;
    const z1 = a.z + a.d;
    pieces.forEach((b, j) => {
      const along = (z0: number, zb: number): boolean => z0 < z1 && zb > a.z;
      if (b.kind === 'wheel' && b.x === a.x && b.cy === a.cy && along(b.z, b.z + b.d)) link(i, j);
      for (const hole of holesOf(b)) if (hole.x === a.x && hole.y === a.cy && along(hole.z0, hole.z1)) link(i, j);
    });
  });
  return { adj, hinged };
}
