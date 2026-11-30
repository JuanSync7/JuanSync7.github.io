import type { Sketch, V3 } from '../drawing/monoline';
import { GATE, plantLand } from './plantland';
import {
  chimney,
  controlRoom,
  coolingPond,
  coolingTower,
  CORE,
  courtyard,
  fuelStore,
  office,
  reactor,
  silos,
  switchyard,
  wastePlant,
  YARD,
} from './plantparts';

/** The plant for a number of players: where everything stands, and the pipes that join it.
 *  The site is a round slab inside a fence. The control room, the fuel store and the two shared
 *  reactors stand in the middle; the players' reactors stand in a ring round them, each with a
 *  courtyard; scenery fills the gaps between players; a ring main with a feed to every reactor
 *  and every building makes one system of it. */

export const SITE = { fence: 33.6, ring: 21, main: 15.6, shared: 8.6, scenery: 27.2 } as const;

/** Points of the plant the game hangs things on, in the scene's metres. */
export interface PlantPoints {
  /** Each player's reactor (the middle of its floor) and courtyard. */
  seats: { core: V3; yard: V3 }[];
  shared: [{ core: V3; yard: V3 }, { core: V3; yard: V3 }];
  store: V3;
  control: V3;
  beacon: V3;
}

/** The site has a side per player; with four or fewer every other side is left empty. */
export const seatStep = (players: number): number => (players >= 5 ? 1 : 2);

const polar = (r: number, deg: number, y = 0): V3 => [
  r * Math.cos((deg * Math.PI) / 180),
  y,
  r * Math.sin((deg * Math.PI) / 180),
];
/** The view looks from the +x +z corner, so that corner is the bottom of the picture: seat 0. */
const FRONT = 45;

const rad = (deg: number): number => (deg * Math.PI) / 180;

/** A reactor, its feed pipe leaving square toward the ring main, and its courtyard. The courtyard
 *  is square to the site (so it draws as a true isometric rhombus) and stands on whichever side
 *  of the vessel faces the viewer most: outward for the front of the site, along the ring for the
 *  rest. A card lying in it is never hidden behind the vessel, and no two courtyards share a gap. */
function plot(k: Sketch, name: string, at: V3, deg: number, shared: boolean): V3 {
  const turn = ((deg % 360) + 360) % 360;
  const toward = !shared && turn <= 90 ? deg : turn > 90 && turn <= 225 ? deg - 90 : deg + 90;
  const [c, n] = [Math.cos(rad(toward)), Math.sin(rad(toward))];
  // A square reaches further along a diagonal than along its sides.
  const off = CORE.footR + 0.3 + YARD * (Math.abs(c) + Math.abs(n));
  const yard: V3 = [at[0] + c * off, 0, at[2] + n * off];
  const out = shared ? 1 : -1;
  // The vessel is drawn in a frame turned to its feed, so the box the clash check gives it is square to the pipe.
  k.at(at, -rad(deg), () => {
    reactor(k, name, [0, 0, 0], shared);
    k.object(name, () => pipe(k, [0, 0, 0], [out * (CORE.footR + (shared ? 0.6 : 0.15)), 0, 0]));
  });
  courtyard(k, `${name}-yard`, yard);
  return yard;
}

/** A piece of scenery: how to build it, and the ground it takes (x0, z0, x1, z1 about its point). */
interface Piece {
  make: (k: Sketch, name: string, at: V3) => void;
  ground: readonly [number, number, number, number];
}
const SCENERY: readonly Piece[] = [
  { make: (k, n, at) => coolingTower(k, n, at), ground: [-2.6, -2.6, 2.6, 2.6] },
  { make: (k, n, at) => wastePlant(k, n, at), ground: [-2.4, -1.3, 2.6, 3.7] },
  { make: (k, n, at) => coolingPond(k, n, at), ground: [-4.2, -2, 2.6, 2] },
  { make: (k, n, at) => silos(k, n, at, 3), ground: [-1.1, -3.6, 1.1, 3.6] },
  { make: (k, n, at) => chimney(k, n, at), ground: [-0.8, -1.1, 3.4, 1.1] },
  { make: (k, n, at) => switchyard(k, n, at), ground: [-0.5, -2, 3.1, 2] },
  { make: (k, n, at) => office(k, n, at), ground: [-1.5, -1.8, 1.5, 1.8] },
  { make: (k, n, at) => coolingTower(k, n, at, 0.8), ground: [-2.1, -2.1, 2.1, 2.1] },
  { make: (k, n, at) => silos(k, n, at, 2), ground: [-1.1, -2.4, 1.1, 2.4] },
];

type Ground = readonly [number, number, number, number];
const groundAt = (at: V3, g: Ground, room = 0.35): Ground => [
  at[0] + g[0] - room,
  at[2] + g[1] - room,
  at[0] + g[2] + room,
  at[2] + g[3] + room,
];
const overlap = (a: Ground, b: Ground): boolean => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

/** How far a box of half-side `half` reaches along a direction: where a pipe must stop to stay
 *  clear of it. */
const reach = (half: number, deg: number): number =>
  half / Math.max(Math.abs(Math.cos((deg * Math.PI) / 180)), Math.abs(Math.sin((deg * Math.PI) / 180))) + 0.1;

/** A straight pipe just above the ground. It is drawn in its own frame, turned to run along it,
 *  so the box the clash check gives it is the pipe's own and not the whole stretch of site it crosses. */
function pipe(k: Sketch, from: V3, to: V3, r = 0.3): void {
  const [dx, dz] = [to[0] - from[0], to[2] - from[2]];
  const len = Math.hypot(dx, dz);
  k.at([(from[0] + to[0]) / 2, 0.5, (from[2] + to[2]) / 2], -Math.atan2(dz, dx), () =>
    k.tube(
      [
        [-len / 2, 0, 0],
        [0, 0, 0],
        [len / 2, 0, 0],
      ],
      r,
      { tier: 'soft', sharp: true },
    ),
  );
}

export function plantScene(k: Sketch, players: number): PlantPoints {
  const step = seatStep(players);
  const turn = 360 / (players * step);
  // The first seat stands half a gap round from the front, so the middle of the site (the fuel
  // store and its deck) is never behind a reactor.
  const degs = Array.from({ length: players }, (_, i) => FRONT + turn * step * (i + 0.5));

  k.object('ground', () => k.cyl(0, -0.2, 0, SITE.fence + 1.5, 0.2, { n: 72, tier: 'soft' }));
  k.circle([0, 0.02, 0], 17.3, 'y', 'faint', 72);
  k.circle([0, 0.02, 0], 23.6, 'y', 'faint', 72);
  k.object('fence', () => {
    const gate = (Math.asin(GATE.z / SITE.fence) * 180) / Math.PI;
    for (let d = 0; d < 360; d += 9)
      if (Math.abs(d - gate) > 3) k.cyl(...polar(SITE.fence, d), 0.09, 1.3, { tier: 'soft', n: 6 });
  });
  plantLand(k, SITE.fence);
  for (const y of [0.7, 1.3]) k.circle([0, y, 0], SITE.fence, 'y', 'faint', 72);

  const control: V3 = [-4, 0, -4];
  const store: V3 = [5.6, 0, 5.6];
  const beacon = controlRoom(k, control);
  fuelStore(k, store);
  const sharedDegs = [FRONT + 90, FRONT - 90] as const;
  const shared = sharedDegs.map((deg, i) => {
    const core = polar(SITE.shared, deg);
    return { core, yard: plot(k, `shared-${i}`, core, deg, true) };
  });
  const seats = degs.map((deg, i) => {
    const core = polar(SITE.ring, deg);
    return { core, yard: plot(k, `core-${i}`, core, deg, false) };
  });

  // Scenery goes wherever it fits between the players: each gap is tried at a few places, with
  // every piece in turn, and a piece is only built on ground nothing else stands on.
  const taken: Ground[] = seats.flatMap((s) => [
    groundAt(s.core, [-CORE.footR, -CORE.footR, CORE.footR, CORE.footR]),
    groundAt(s.yard, [-YARD, -YARD, YARD, YARD]),
  ]);
  const plots = taken.length;
  /** A building's feed runs straight in to the ring main: it must cross no reactor or courtyard. */
  const clear = (deg: number): boolean => {
    for (let r = SITE.main; r < SITE.scenery; r += 0.4) {
      const [x, , z] = polar(r, deg);
      if (taken.slice(0, plots).some((t) => x > t[0] && x < t[2] && z > t[1] && z < t[3])) return false;
    }
    return true;
  };
  const built: { deg: number; half: number }[] = [];
  let next = 0;
  degs.forEach((deg) => {
    const gap = turn * step;
    for (const share of [0.5, 0.28, 0.72, 0.39, 0.61]) {
      const at = polar(SITE.scenery, deg + gap * share);
      for (let tries = 0; tries < SCENERY.length; tries++) {
        const piece = SCENERY[(next + tries) % SCENERY.length];
        if (!piece) continue;
        const ground = groundAt(at, piece.ground);
        if (taken.some((t) => overlap(t, ground))) continue;
        if (!clear(deg + gap * share)) break;
        piece.make(k, `scenery-${built.length}`, at);
        taken.push(ground);
        built.push({ deg: deg + gap * share, half: Math.max(...piece.ground.map(Math.abs)) });
        next += tries + 1;
        break;
      }
    }
  });

  // One system: a ring main, a feed from every reactor and every building, and lines inward to
  // the shared reactors, the control room and the fuel store. Each feed's last stretch belongs to
  // what it enters, so the pipe runs into the wall and the clash check still tells the two apart.
  const runs: [V3, V3][] = [];
  degs.forEach((deg) => runs.push([polar(SITE.ring - CORE.footR - 0.15, deg), polar(SITE.main + 0.3, deg)]));
  sharedDegs.forEach((deg) => runs.push([polar(SITE.shared + CORE.footR + 0.6, deg), polar(SITE.main - 0.3, deg)]));
  built.forEach((b, i) => {
    const edge = SITE.scenery - reach(b.half, b.deg) - 0.45;
    k.object(`scenery-${i}`, () => pipe(k, polar(SITE.scenery, b.deg), polar(edge, b.deg)));
    runs.push([polar(edge, b.deg), polar(SITE.main + 0.3, b.deg)]);
  });
  runs.push([polar(SITE.main - 0.3, FRONT + 180), polar(10.1, FRONT + 180)]);
  const storeEdge = Math.hypot(store[0], store[2]) + reach(2.7, FRONT) + 0.45;
  k.object('store', () => pipe(k, polar(Math.hypot(store[0], store[2]), FRONT), polar(storeEdge, FRONT)));
  runs.push([polar(SITE.main - 0.3, FRONT), polar(storeEdge, FRONT)]);
  k.object('pipes', () => {
    for (let d = 0; d < 360; d += 6) pipe(k, polar(SITE.main, d), polar(SITE.main, d + 6), 0.34);
    for (const [from, to] of runs) pipe(k, from, to);
    for (const deg of [...degs, ...built.map((b) => b.deg)])
      k.circle(polar(SITE.main, deg, 1.15), 0.5, 'y', 'soft', 12);
  });

  const none = { core: control, yard: control };
  return { seats, shared: [shared[0] ?? none, shared[1] ?? none], store, control, beacon };
}
