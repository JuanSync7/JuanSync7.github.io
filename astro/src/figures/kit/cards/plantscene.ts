import type { Sketch, V3 } from '../drawing/monoline';
import { GATE, landWalks, lanes, plantLand } from './plantland';
import type { HiddenScene } from '../hiddenline';
import { FRONT, pipe, PIPE, PLANT_DIST, PLANT_FRAME, polar, rad, siteFor, sleepers } from './plantsite';
import { drainRoute, WASTE_ROOM, wasteYard, type WastePoints } from './plantwaste';
import { feedValve, MAST_TOP } from './plantcore';
import { see } from './plantsee';
import { controlRoom, CORE, DECK, fuelStore, reactor, switchyard } from './plantparts';
import { flange, scenery } from './plantscenery';

/** The plant for a number of players and of shared reactors: where everything stands, and the
 *  pipes that join it. The site is a round slab inside a fence. The control room, the fuel store and
 *  the shared reactors stand in the middle; the players' reactors stand in a ring round them;
 *  scenery fills the gaps between players; a ring main with a feed to every reactor and every
 *  building on the water makes one system of it. */

/** Points of the plant the game hangs things on, in the scene's metres. */
export interface PlantPoints {
  /** The middle of each reactor's floor: the players', then the shared ones. */
  seats: V3[];
  shared: V3[];
  /** The teams' health silos, in a team battle (teamscene.ts). */
  health: V3[];
  /** The way a drained core's waste takes to the waste yard, for each seat, each shared core, then
   *  each health silo. */
  drains: V3[][];
  waste: WastePoints;
  /** The mouth of every cooling tower. */
  towers: V3[];
  store: V3;
  control: V3;
  beacon: V3;
  /** The road's lanes, each the way a car drives it. */
  lanes: [V3, V3][];
  /** Ways people may walk on the ground. The bake keeps only the stretches a viewer sees. */
  walks: V3[][];
}

/** An arc of ground at radius `r` from `a` to `b` degrees round the site, as a walk. */
function arc(r: number, a: number, b: number): V3[] {
  const n = Math.ceil(Math.abs(b - a) / 4);
  return Array.from({ length: n + 1 }, (_, i) => polar(r, a + ((b - a) * i) / n));
}

/** The site has a side per player; with four or fewer every other side is left empty. */
export const seatStep = (players: number): number => (players >= 5 ? 1 : 2);

/** How far a reactor's own stretch of feed runs out from its foot: the valve stands on it. */
export const STUB = 0.6;

/** A reactor and its feed pipe, which leaves square toward the ring main through a flange in the
 *  foot and past its valve. The vessel is drawn in a frame turned to its feed, so the box the clash
 *  check gives it is square to the pipe. */
export function plot(k: Sketch, name: string, at: V3, deg: number, shared: boolean): V3 {
  const out = shared ? 1 : -1;
  k.at(at, -rad(deg), () => {
    reactor(k, name, [0, 0, 0], shared, FRONT - deg);
    k.object(name, () => {
      pipe(k, [out * (CORE.footR - 0.05), 0, 0], [out * (CORE.footR + STUB), 0, 0]);
      feedValve(k, out, CORE.footR + STUB / 2, PIPE);
    });
  });
  return at;
}

/** Where the shared reactors stand round the fuel store: never in front of the store (the deck lies
 *  on its roof), never on the control room behind it, and far enough apart that their feet stand
 *  clear. One or two stand either side. Three or four could stand right behind a player's reactor,
 *  where that player's name tag covers the shared reactor's gauge on its head, so the build tries the places
 *  they may stand and keeps the one whose gauges sit furthest from every tag, as drawn. `seats` are
 *  the players' reactors and `r` the radius the shared ones stand at. */
export function sharedDegs(n: number, seats: readonly V3[], r: number): number[] {
  if (n <= 2) return (n === 1 ? [90] : [90, -90]).map((d) => FRONT + d);
  const tags = seats.map((p) => see(p[0], CORE.foot + CORE.h + MAST_TOP + 0.3, p[2]));
  // A tag is wider than it is tall: distance is measured in its shape.
  const clearance = (degs: readonly number[]): number =>
    Math.min(
      ...degs.flatMap((d) => {
        const [x, , z] = polar(r, FRONT + d);
        // A shared reactor's gauge hangs on its head (pits-table.css).
        const [gx, gy] = see(x, CORE.foot + CORE.h + 1, z);
        return tags.map(([tx = 0, ty = 0]) => Math.hypot((gx - tx) / 3, (gy - ty) / 1.6));
      }),
    );
  // One side's places, front to back: the front one clear of the deck, the back one clear of the
  // control room, and the two far enough apart.
  const pairs: number[][] = [];
  for (let a = 42; a <= 74; a += 4) for (let b = a + 56; b <= 130; b += 4) pairs.push([a, b]);
  const singles = [70, 80, 90, 100, 110].map((a) => [a]);
  let best: number[] = [90, -90];
  let score = -Infinity;
  for (const left of n >= 4 ? pairs : singles)
    for (const right of pairs) {
      const degs = [...[...left].reverse(), ...right.map((d) => -d)];
      const c = clearance(degs);
      if (c > score) [best, score] = [degs, c];
    }
  return best.map((d) => FRONT + d);
}

export function plantScene(k: Sketch, players: number, sharedCount = 2): PlantPoints {
  const SITE = siteFor(sharedCount);
  const step = seatStep(players);
  const turn = 360 / (players * step);
  // The first seat stands half a gap round from the front, so the middle of the site (the fuel
  // store and its deck) is never behind a reactor.
  const degs = Array.from({ length: players }, (_, i) => FRONT + turn * step * (i + 0.5));

  k.object('ground', () => k.cyl(0, -0.2, 0, SITE.fence + 1.5, 0.2, { n: 72, tier: 'soft' }));
  k.circle([0, 0.02, 0], SITE.main + 2.2, 'y', 'faint', 72);
  k.circle([0, 0.02, 0], SITE.scenery - 1, 'y', 'faint', 72);
  k.object('fence', () => {
    const gate = (Math.asin(GATE.z / SITE.fence) * 180) / Math.PI;
    for (let d = 0; d < 360; d += 9)
      if (Math.abs(d - gate) > 3) k.cyl(...polar(SITE.fence, d), 0.09, 1.3, { tier: 'soft', n: 6 });
  });
  for (const y of [0.7, 1.3]) k.circle([0, y, 0], SITE.fence, 'y', 'faint', 72);

  const control: V3 = [-7.4, 0, -7.4];
  const store: V3 = [0, 0, 0];
  const beacon = controlRoom(k, control);
  fuelStore(k, store);
  const middle = sharedDegs(
    sharedCount,
    degs.map((deg) => polar(SITE.ring, deg)),
    SITE.shared,
  );
  const shared = middle.map((deg, i) => {
    const core = polar(SITE.shared, deg);
    return plot(k, `shared-${i}`, core, deg, true);
  });
  const seats = degs.map((deg, i) => {
    const core = polar(SITE.ring, deg);
    return plot(k, `core-${i}`, core, deg, false);
  });

  const taken: [number, number, number, number][] = seats.map((core) => [
    core[0] - CORE.footR - 0.35,
    core[2] - CORE.footR - 0.35,
    core[0] + CORE.footR + 0.35,
    core[2] + CORE.footR + 0.35,
  ]);
  const plots = taken.length;
  // The waste yard always stands at the front of the site, where no player sits.
  const wasteAt = polar(SITE.scenery - 1.8, FRONT);
  const waste = wasteYard(k, wasteAt);
  taken.push([wasteAt[0] - WASTE_ROOM, wasteAt[2] - WASTE_ROOM, wasteAt[0] + WASTE_ROOM, wasteAt[2] + WASTE_ROOM]);
  // The switchyard stands at the back, where the line comes in, on the first ground free of the
  // reactors near the pylons; the line's wires land on its gantry.
  const yardGround = [-1.4, -2.8, 3.6, 2.8] as const;
  let gantry: V3[] | null = null;
  for (const deg of [244, 236, 252, 228, 260, 220, 268]) {
    const at = polar(SITE.scenery, deg);
    const g: [number, number, number, number] = [
      at[0] + yardGround[0],
      at[2] + yardGround[1],
      at[0] + yardGround[2],
      at[2] + yardGround[3],
    ];
    if (taken.some((t) => t[0] < g[2] && g[0] < t[2] && t[1] < g[3] && g[1] < t[3])) continue;
    gantry = switchyard(k, 'switchyard', at);
    taken.push(g);
    break;
  }
  plantLand(k, SITE.fence, gantry);
  const built = scenery(k, SITE, degs, turn * step, taken, plots);

  // One system: a ring main, a feed from every reactor and every building on the water, and lines
  // inward to the shared reactors and the fuel store. Each feed's last stretch belongs to what it
  // enters, so the pipe runs into the wall and the clash check still tells the two apart.
  const runs: [V3, V3][] = [...built.runs];
  degs.forEach((deg) => runs.push([polar(SITE.ring - CORE.footR - STUB, deg), polar(SITE.main + 0.3, deg)]));
  middle.forEach((deg) => runs.push([polar(SITE.shared + CORE.footR + STUB, deg), polar(SITE.main - 0.3, deg)]));
  // The store's feed leaves through its front corner's right-hand wall, square to that wall's face.
  const storeWall = (DECK.w / 2 + 1.3) / Math.cos(rad(FRONT));
  const storeEdge = storeWall + 0.55;
  k.object('store', () => {
    pipe(k, polar(storeWall - 0.3, FRONT), polar(storeEdge, FRONT));
    // The wall meets the pipe aslant, so the flange stands off it by its own lean.
    flange(k, storeWall + (PIPE.r + 0.08) * Math.abs(Math.tan(rad(FRONT))) + 0.04, FRONT);
  });
  runs.push([polar(SITE.main - 0.3, FRONT), polar(storeEdge, FRONT)]);
  runs.push([polar(SITE.main + 0.3, FRONT), polar(waste.inlet, FRONT)]);
  k.object('pipes', () => {
    // The main is straight runs joined by flanges, as plant pipework is built: one run every 15
    // degrees, a flange at each joint, square to the pipe. Each run rests on a sleeper at its middle.
    for (let d = 0; d < 360; d += 15) {
      pipe(k, polar(SITE.main, d), polar(SITE.main, d + 15), 0.34);
      k.at(polar(SITE.main, d, PIPE.y), -rad(d + 90), () => k.circle([0, 0, 0], 0.46, 'x', 'soft', 16));
      sleepers(k, polar(SITE.main, d + 7), polar(SITE.main, d + 8), 0.34, 1, 0);
    }
    for (const [from, to] of runs) {
      pipe(k, from, to);
      sleepers(k, from, to);
    }
    // A tee where each feed meets the main, on its top.
    for (const deg of [...degs, ...middle, ...built.degs, FRONT])
      k.circle(polar(SITE.main, deg, 0.85), 0.42, 'y', 'soft', 12);
  });

  const drains = [
    ...degs.map((deg) => drainRoute(deg, SITE.ring - CORE.footR, SITE.main, waste)),
    ...middle.map((deg) => drainRoute(deg, SITE.shared + CORE.footR, SITE.main, waste)),
  ];
  const walks = [
    ...landWalks(SITE.fence),
    waste.walk,
    arc(SITE.main - 1.05, FRONT - 70, FRONT + 70),
    arc(SITE.fence - 1.7, FRONT - 80, FRONT - 22),
    arc(SITE.fence - 1.7, FRONT + 22, FRONT + 80),
  ];
  return {
    seats,
    shared,
    health: [],
    drains,
    waste,
    towers: built.towers,
    store,
    control,
    beacon,
    lanes: lanes(SITE.fence),
    walks,
  };
}

/** The plant for a table of `players` and `shared` shared reactors, as a hidden-line scene: the build
 *  ships every layout through the hidden-line checks (kit/hiddenship.ts), and the bench shows the
 *  four-player one (kit/hiddenline.ts). `got` receives the places the game hangs its parts on. */
export function plantHidden(players: number, shared: number, got?: (p: PlantPoints) => void): HiddenScene {
  return {
    build: (k) => {
      const points = plantScene(k, players, shared);
      got?.(points);
    },
    frame: PLANT_FRAME,
    dist: PLANT_DIST,
    figure: 'meltdown-plant',
    plates: false,
    px: [380, 2600],
  };
}
