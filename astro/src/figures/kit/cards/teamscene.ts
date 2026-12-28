import type { Sketch, V3 } from '../drawing/monoline';
import type { HiddenScene } from '../hiddenline';
import { healthSilo } from './healthsilo';
import { feedValve } from './plantcore';
import { GATE } from './plantgate';
import { controlRoom, CORE, DECK, fuelStore } from './plantparts';
import { flange } from './plantscenery';
import { plot, STUB, type PlantPoints } from './plantscene';
import { FRONT, PIPE, pipe, PLANT_DIST, PLANT_FRAME, polar, rad, sleepers } from './plantsite';
import { wasteYard, type WastePoints } from './plantwaste';
import { ends } from './teamends';
import { teamLand, teamLanes, teamWalks } from './teamland';
import { alongMain, LINE, MIDDLE, onEdge, places, squareFence, squareMain, teamSite } from './teamsite';

/** The plant for a team battle. Each team's silos stand in one line along an edge of the site: its
 *  players' reactors in turn order, then its health silo. In front of each line, toward the middle,
 *  stands that team's share of the shared silos, round the fuel store that holds the deck. The
 *  buildings, the pipes and the land are the ones every Meltdown plant is made of (plantscene.ts). */

/** A silo's own stretch of feed and its valve, toward the main. `edge` is the edge its line is on. */
function health(k: Sketch, name: string, at: V3, edge: number): V3 {
  k.at(at, -rad(edge), () => {
    healthSilo(k, name, FRONT - edge, rad(edge));
    k.object(name, () => {
      pipe(k, [-(CORE.footR - 0.05), 0, 0], [-(CORE.footR + STUB), 0, 0]);
      feedValve(k, -1, CORE.footR + STUB / 2, PIPE);
    });
  });
  return at;
}

const moved = ([x, y, z]: V3, by: V3): V3 => [x + by[0], y + by[1], z + by[2]];

/** The waste yard: at the front corner, or in the right-hand end when two teams leave it free. */
function yard(k: Sketch, teams: number): WastePoints {
  const by: V3 = teams === 2 ? [1.6, 0, -14.4] : [0, 0, 0];
  const at = polar(teams === 2 ? 22.6 : 30.2, FRONT);
  let got: WastePoints | null = null;
  k.at(by, 0, () => {
    got = wasteYard(k, at);
  });
  const w = got as WastePoints | null;
  if (!w) throw new Error('team plant: no waste yard');
  const put = (p: V3): V3 => moved(p, by);
  return { ...w, tank: put(w.tank), spout: put(w.spout), pour: put(w.pour), stack: put(w.stack), walk: w.walk.map(put), riser: w.riser.map(put) }; // prettier-ignore
}

export function teamScene(k: Sketch, teams: number, size: number): PlantPoints {
  const site = teamSite(teams);
  const { main, fence, edges } = site;
  k.object('ground', () =>
    k.box(-fence.x - 1.5, -0.2, -fence.z - 1.5, fence.x + 1.5, 0, fence.z + 1.5, { tier: 'soft' }),
  );
  for (const d of [2.2, -1.9]) k.rect('y', 0.02, -main.x - d, -main.z - d, main.x + d, main.z + d, 'faint');
  squareFence(k, fence, GATE);

  const store: V3 = [0, 0, 0];
  fuelStore(k, store);
  const control: V3 = teams === 2 ? [-12.5, 0, 0] : [-11, 0, -11];
  const beacon = controlRoom(k, control);
  const line = places(size + 1);
  const spots = edges.flatMap((edge) => line.map((along, i) => ({ edge, along, health: i === size })));
  const silo = (s: (typeof spots)[number]): V3 => onEdge(s.edge, LINE, s.along);
  const cores = spots.filter((s) => !s.health);
  const seats = cores.map((s, i) => plot(k, `core-${i}`, silo(s), s.edge, false));
  const tanks = spots.filter((s) => s.health);
  const healths = tanks.map((s, i) => health(k, `health-${i}`, silo(s), s.edge));
  const shared = edges.map((edge, i) => plot(k, `shared-${i}`, onEdge(edge, MIDDLE, 0), edge, true));
  const waste = yard(k, teams);
  const built = ends(k, teams, size, site);
  teamLand(k, fence, built.gantry);

  /** Where a feed meets the main, from a silo in a line or a shared one behind it. */
  const meets = (edge: number, along: number): V3 => onEdge(edge, main.z, along);
  const runs: [V3, V3][] = [...built.runs];
  for (const s of spots)
    runs.push([onEdge(s.edge, LINE - CORE.footR - STUB, s.along), onEdge(s.edge, main.z + 0.3, s.along)]);
  for (const edge of edges) runs.push([onEdge(edge, MIDDLE + CORE.footR + STUB, 0), onEdge(edge, main.z - 0.3, 0)]);
  // The store's feed leaves its front corner on the diagonal, as on the round site (plantscene.ts).
  const wall = (DECK.w / 2 + 1.3) / Math.cos(rad(FRONT));
  k.object('store', () => {
    pipe(k, polar(wall - 0.3, FRONT), polar(wall + 0.55, FRONT));
    flange(k, wall + (PIPE.r + 0.08) * Math.abs(Math.tan(rad(FRONT))) + 0.04, FRONT);
  });
  const corner = main.z / Math.cos(rad(FRONT));
  runs.push([polar(corner - 0.3, FRONT), polar(wall + 0.55, FRONT)]);
  // The waste line: from the main's front corner, or straight in from its back run to the yard inside.
  const [inlet = store] = waste.riser;
  // It turns onto the riser's own diagonal a little before it.
  const bend: V3 = [inlet[0] - 1.1, 0, inlet[2] - 1.1];
  const tap: V3 = teams === 2 ? [bend[0], 0, -main.z] : [main.x, 0, main.z];
  if (teams === 2) runs.push([[bend[0], 0, -main.z + 0.3], bend], [bend, inlet]);
  else runs.push([polar(corner + 0.3, FRONT), polar(waste.inlet, FRONT)]);

  k.object('pipes', () => {
    squareMain(k, main);
    for (const [from, to] of runs) {
      pipe(k, from, to);
      sleepers(k, from, to);
    }
    // A tee where each feed meets the main, on its top.
    for (const [x, , z] of [
      ...spots.map((s) => meets(s.edge, s.along)),
      ...edges.map((e) => meets(e, 0)),
      ...built.taps,
    ])
      k.circle([x, 0.85, z], 0.42, 'y', 'soft', 12);
  });

  const drain = (from: V3, at: V3): V3[] => [
    [from[0], PIPE.y, from[2]],
    ...alongMain(main, at, tap),
    ...(teams === 2 ? [[bend[0], PIPE.y, bend[2]] satisfies V3] : []),
    ...waste.riser,
  ];
  const out = (s: (typeof spots)[number]): V3[] =>
    drain(onEdge(s.edge, LINE - CORE.footR, s.along), meets(s.edge, s.along));
  return {
    seats,
    shared,
    health: healths,
    drains: [
      ...cores.map(out),
      ...edges.map((edge) => drain(onEdge(edge, MIDDLE + CORE.footR, 0), meets(edge, 0))),
      ...tanks.map(out),
    ],
    waste,
    towers: built.towers,
    store,
    control,
    beacon,
    lanes: teamLanes(fence.x),
    walks: [waste.walk, ...teamWalks(site)],
  };
}

/** The plant for a team battle as a hidden-line scene, shipped and checked as every other one is. */
export function teamHidden(teams: number, size: number, got?: (p: PlantPoints) => void): HiddenScene {
  return {
    build: (k) => {
      const points = teamScene(k, teams, size);
      got?.(points);
    },
    frame: PLANT_FRAME,
    dist: PLANT_DIST,
    figure: 'meltdown-teams',
    plates: false,
    px: [380, 2600],
  };
}
