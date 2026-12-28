import type { Sketch, V3 } from '../drawing/monoline';
import { carPark, GATE, road } from './plantgate';
import { powerLine, tree } from './plantland';
import type { TeamSite } from './teamsite';

/** The land round a team battle's square site: the road in through the right-hand fence with its
 *  gatehouse and car park, trees at the front and back corners, clear of every team's name tags, and
 *  the line that carries the plant's power away. */

/** How far outside the fence the road's furniture starts. */
const VERGE = 0.6;

export function teamLand(k: Sketch, fence: { x: number; z: number }, gantry: V3[] | null): void {
  const from = fence.x + VERGE;
  road(k, from);
  carPark(k, from + 6, GATE.z + GATE.half + 1.2);
  const woods: readonly (readonly [number, number, number])[] = [
    [fence.x - 11, fence.z + 7, 1.1],
    [fence.x - 7.5, fence.z + 9, 0.9],
    [fence.x - 4.5, fence.z + 6, 1.2],
    [fence.x - 6, fence.z + 13, 1],
    [fence.x - 1, fence.z + 9.5, 1],
    [-fence.x - 3.6, -fence.z + 9, 1.1],
    [-fence.x - 3.8, -fence.z + 5, 0.9],
    [-fence.x - 4, -fence.z + 1, 1.2],
    [-fence.x + 13, -fence.z - 5, 1],
    [-fence.x + 16.5, -fence.z - 4.4, 1.2],
  ];
  woods.forEach(([x, z, s], i) => tree(k, `tree-${i}`, [x, 0, z], s));
  const x = gantry?.[1]?.[0] ?? -fence.x;
  powerLine(k, x, [-fence.z - 6, -fence.z - 13, -fence.z - 20], gantry);
}

export function teamLanes(x: number): [V3, V3][] {
  const from = x + VERGE + 5;
  const [near, far] = [GATE.z - GATE.half / 2, GATE.z + GATE.half / 2];
  return [
    [
      [50, 0.3, near],
      [from, 0.3, near],
    ],
    [
      [from, 0.3, far],
      [50, 0.3, far],
    ],
  ];
}

/** Where people walk: in from the car park to the gatehouse, along the inside of the fence behind
 *  each front line, and beside the main. The bake keeps only what a viewer sees. */
export function teamWalks({ main, fence }: TeamSite): V3[][] {
  const gate = fence.x + VERGE;
  const [near, far] = [GATE.z - GATE.half, GATE.z + GATE.half];
  const line = (a: V3, b: V3): V3[] => {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 2);
    return Array.from(
      { length: n + 1 },
      (_, i): V3 => [a[0] + ((b[0] - a[0]) * i) / n, 0, a[2] + ((b[2] - a[2]) * i) / n],
    );
  };
  return [
    [
      ...line([gate + 13, 0, far + 0.7], [gate + 6, 0, far + 0.7]),
      [gate + 5.8, 0, near - 0.2],
      [gate + 5.8, 0, near - 1.6],
    ],
    line([-fence.x + 3, 0, fence.z - 1.4], [fence.x - 14, 0, fence.z - 1.4]),
    line([fence.x - 1.4, 0, -fence.z + 3], [fence.x - 1.4, 0, GATE.z - 3]),
    line([-main.x + 2, 0, main.z - 1.1], [main.x - 2, 0, main.z - 1.1]),
    line([main.x - 1.1, 0, -main.z + 2], [main.x - 1.1, 0, main.z - 2]),
  ];
}
