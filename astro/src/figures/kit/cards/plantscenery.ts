import type { Sketch, V3 } from '../drawing/monoline';
import { basinOf, coolingPond, coolingTower, mouthOf, office, silos } from './plantyard';
import { pipe, polar, PIPE, rad, type Site } from './plantsite';

/** The buildings between the players' reactors, and the feed that joins each one on the plant's
 *  water to the ring main. A feed runs straight in from the main to the wall of the part of the
 *  building it serves (a tower's shell, a silo, the pond's pump house), and ends in a flange on
 *  that wall: no feed stops short in the air or runs into the ground round a building. */

type Ground = readonly [number, number, number, number];
/** A solid a feed can enter, about the building's point: a round wall or a square one. */
type Solid = { round: readonly [number, number, number] } | { box: Ground };

/** A piece of scenery: how to build it, the ground it takes (x0, z0, x1, z1 about its point), and
 *  the solids a feed may enter (none for the office, the switchyard). A cooling tower's mouth is a
 *  height above its point: smoke leaves it. */
interface Piece {
  /** `yaw` turns a round building to its feed (see coolingTower). */
  make: (k: Sketch, name: string, at: V3, yaw: number) => void;
  ground: Ground;
  inlets: readonly Solid[];
  mouth?: number;
}
/** A tower's basin wall, which its feed enters, for a tower of scale `s`. */
const shell = (s: number): Solid => ({ round: [0, 0, basinOf(s)] });
const SCENERY: readonly Piece[] = [
  {
    make: (k, n, at, yaw) => coolingTower(k, n, at, 1, yaw),
    ground: [-3, -3, 3, 3],
    inlets: [shell(1)],
    mouth: mouthOf(1),
  },
  {
    make: (k, n, at) => coolingPond(k, n, at),
    ground: [-4.4, -2.1, 2.6, 2.1],
    inlets: [{ box: [-4.3, -0.9, -2.8, 0.9] }, { box: [-2.6, -2, 2.6, 2] }],
  },
  {
    make: (k, n, at, yaw) => silos(k, n, at, 3, yaw, 4.6),
    ground: [-1.3, -3.7, 1.3, 3.7],
    inlets: [-2.5, 0, 2.5].map((z) => ({ round: [0, z, 1.05] })),
  },
  { make: (k, n, at) => office(k, n, at, 3), ground: [-1.5, -1.8, 1.5, 2.7], inlets: [] },
  {
    make: (k, n, at, yaw) => coolingTower(k, n, at, 0.78, yaw),
    ground: [-2.4, -2.4, 2.4, 2.4],
    inlets: [shell(0.78)],
    mouth: mouthOf(0.78),
  },
  {
    make: (k, n, at, yaw) => silos(k, n, at, 2, yaw, 3.6),
    ground: [-1.3, -2.5, 1.3, 2.5],
    inlets: [-1.25, 1.25].map((z) => ({ round: [0, z, 1.05] })),
  },
  { make: (k, n, at) => office(k, n, at, 2), ground: [-1.5, -1.8, 1.5, 2.7], inlets: [] },
];

const groundAt = (at: V3, g: Ground, room = 0.35): Ground => [
  at[0] + g[0] - room,
  at[2] + g[1] - room,
  at[0] + g[2] + room,
  at[2] + g[3] + room,
];
const overlap = (a: Ground, b: Ground): boolean => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
const inside = (g: Ground, x: number, z: number): boolean => x > g[0] && x < g[2] && z > g[1] && z < g[3];

/** A solid placed at a building's point, in site metres. */
const placed = (s: Solid, at: V3): Solid =>
  'round' in s ? { round: [at[0] + s.round[0], at[2] + s.round[1], s.round[2]] } : { box: groundAt(at, s.box, 0) };
const middleOf = (s: Solid): [number, number] =>
  'round' in s ? [s.round[0], s.round[1]] : [(s.box[0] + s.box[2]) / 2, (s.box[1] + s.box[3]) / 2];
/** How far from the middle of the site a straight line toward the solid's middle meets its wall. */
function wallOf(s: Solid): number {
  const [cx, cz] = middleOf(s);
  const d = Math.hypot(cx, cz);
  if ('round' in s) return d - s.round[2];
  const [ux, uz] = [cx / d, cz / d];
  const enter = (u: number, lo: number, hi: number): number =>
    Math.abs(u) < 1e-9 ? -Infinity : Math.min(lo / u, hi / u);
  return Math.max(enter(ux, s.box[0], s.box[2]), enter(uz, s.box[1], s.box[3]));
}
/** How far a feed's flange leans off the wall it enters, per metre of the flange's radius: the
 *  tangent of the angle between the pipe and the wall's face. A feed aims at a round solid's middle,
 *  so it meets it square. */
function leanOf(s: Solid): number {
  if ('round' in s) return 0;
  const [cx, cz] = middleOf(s);
  const d = Math.hypot(cx, cz);
  const [ux, uz] = [cx / d, cz / d];
  const enter = (u: number, lo: number, hi: number): number =>
    Math.abs(u) < 1e-9 ? -Infinity : Math.min(lo / u, hi / u);
  // The face the feed enters is the one wallOf finds: the later of the two slabs it crosses.
  const xFace = enter(ux, s.box[0], s.box[2]) >= enter(uz, s.box[1], s.box[3]);
  const [along, across] = xFace ? [Math.abs(ux), Math.abs(uz)] : [Math.abs(uz), Math.abs(ux)];
  return across / Math.max(along, 1e-9);
}
/** Whether a point on the ground stands in (or within a pipe's width of) a solid. A round solid is
 *  given the corners of the box the clash check draws round it. */
const near = (s: Solid, x: number, z: number): boolean =>
  'round' in s
    ? Math.hypot(x - s.round[0], z - s.round[1]) < s.round[2] * Math.SQRT2 + PIPE.r + 0.1
    : inside(groundAt([0, 0, 0], s.box, PIPE.r + 0.1), x, z);

/** A flange round a feed where it enters a wall, square to the feed. */
export function flange(k: Sketch, at: number, deg: number, r: number = PIPE.r): void {
  k.at(polar(at, deg, PIPE.y), -rad(deg), () => k.circle([0, 0, 0], r + 0.08, 'x', 'soft', 14));
}

export interface Scenery {
  /** Each feed's run, from the building's wall to just outside the ring main, and the way it leaves. */
  runs: [V3, V3][];
  degs: number[];
  towers: V3[];
}

/** Builds scenery wherever it fits between the players: each gap is tried at a few places, with every
 *  piece in turn, on ground nothing else stands on, and only where its feed can reach the main
 *  without crossing a reactor or another of its own parts. `taken` is changed: it gains each piece. */
export function scenery(
  k: Sketch,
  SITE: Site,
  seatDegs: readonly number[],
  gap: number,
  taken: Ground[],
  plots: number,
): Scenery {
  const out: Scenery = { runs: [], degs: [], towers: [] };
  /** A feed along `deg` from the main to `wall`, clear of every reactor. */
  const clear = (deg: number, wall: number): boolean => {
    for (let r = SITE.main; r < wall; r += 0.3) {
      const [x, , z] = polar(r, deg);
      if (taken.slice(0, plots).some((t) => inside(t, x, z))) return false;
    }
    return true;
  };
  let next = 0;
  let built = 0;
  for (const deg of seatDegs) {
    for (const share of [0.5, 0.28, 0.72, 0.39, 0.61]) {
      for (let tries = 0; tries < SCENERY.length; tries++) {
        const piece = SCENERY[(next + tries) % SCENERY.length];
        if (!piece) continue;
        // A big piece steps in from the scenery ring until it clears the fence with room to walk:
        // a cooling tower is what makes the site read as a power station, so it is never the piece
        // the fence leaves out.
        const fit = [0, 1, 2, 3]
          .map((pull) => polar(SITE.scenery - pull, deg + gap * share))
          .find((p) => {
            const g = groundAt(p, piece.ground);
            const corners = [g[0], g[2]].flatMap((gx) => [g[1], g[3]].map((gz) => Math.hypot(gx, gz)));
            return Math.max(...corners) <= SITE.fence - 0.8 && !taken.some((t) => overlap(t, g));
          });
        if (!fit) continue;
        const at = fit;
        const ground = groundAt(at, piece.ground);
        const feed = feedOf(piece, at, SITE.main, clear);
        if (piece.inlets.length && !feed) continue;
        const name = `scenery-${built++}`;
        piece.make(k, name, at, feed ? -rad(feed.deg) : 0);
        taken.push(ground);
        if (piece.mouth !== undefined) out.towers.push([at[0], piece.mouth, at[2]]);
        if (feed) {
          // The last stretch, just inside the wall, is the building's own, with its flange.
          k.object(name, () => {
            pipe(k, polar(feed.wall + 0.3, feed.deg), polar(feed.wall - 0.9, feed.deg));
            // A wall the pipe meets aslant: the flange stands off it by its own lean, within the stub.
            flange(k, feed.wall - 0.04 - Math.min(0.8, (PIPE.r + 0.08) * feed.lean), feed.deg);
          });
          out.runs.push([polar(feed.wall - 0.9, feed.deg), polar(SITE.main + 0.3, feed.deg)]);
          out.degs.push(feed.deg);
        }
        next += tries + 1;
        break;
      }
    }
  }
  return out;
}

/** The feed into a building: the nearest of its inlets that a straight run from the main reaches
 *  without passing through another of its parts or a reactor. */
function feedOf(
  piece: Piece,
  at: V3,
  main: number,
  clear: (deg: number, wall: number) => boolean,
): { deg: number; wall: number; lean: number } | null {
  const solids = piece.inlets.map((s) => placed(s, at));
  const options = solids
    .map((s) => {
      const [cx, cz] = middleOf(s);
      return { s, deg: (Math.atan2(cz, cx) * 180) / Math.PI, wall: wallOf(s) };
    })
    .sort((a, b) => a.wall - b.wall);
  for (const o of options) {
    const others = solids.filter((s) => s !== o.s);
    let free = clear(o.deg, o.wall);
    for (let r = main + 0.3; free && r < o.wall - 0.1; r += 0.2) {
      const [x, , z] = polar(r, o.deg);
      if (others.some((s) => near(s, x, z))) free = false;
    }
    if (free) return { deg: o.deg, wall: o.wall, lean: leanOf(o.s) };
  }
  return null;
}
