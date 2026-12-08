import type { Sketch, V3 } from '../drawing/monoline';

/** The land round the plant, outside its fence: the road in with its gatehouse and barrier, the
 *  car park, the trees that screen the site, and the pylons that carry its power away. All of it
 *  stands toward or away from the viewer, so the picture grows taller and never wider. */

/** Where the road meets the fence: the fence leaves a gap for it here. */
export const GATE = { z: 15, half: 1.1 } as const;

/** A tree, drawn about its foot as a moving part: the game sways it in the breeze. */
function tree(k: Sketch, name: string, at: V3, s: number): void {
  k.moving(name, at, () => {
    k.cyl(0, 0, 0, 0.16 * s, 1.1 * s, { n: 6, tier: 'soft' });
    k.cyl(0, 1.1 * s, 0, 1.05 * s, 1.5 * s, { r2: 0.6 * s, n: 10 });
    k.cyl(0, 2.6 * s, 0, 0.75 * s, 1.5 * s, { r2: 0.05, n: 10 });
  });
}

/** A pylon of the line that carries the plant's power away. The line runs along the site's z axis,
 *  so it draws going up and to the right as every other line on that axis does; the arms cross it. */
const ARM = { y: 5.6, half: 1.7, top: 7.2 } as const;
function pylon(k: Sketch, name: string, [x, , z]: V3): void {
  k.object(name, () => {
    for (const [dx, dz] of [
      [-0.8, -0.8],
      [0.8, -0.8],
      [0.8, 0.8],
      [-0.8, 0.8],
    ] as const)
      k.line(
        [
          [x + dx, 0, z + dz],
          [x, 7.2, z],
        ],
        'soft',
      );
    for (const y of [2.3, 4.2]) {
      const h = 0.8 * (1 - y / 7.2);
      k.rect('y', y, x - h, z - h, x + h, z + h, 'faint');
    }
    k.line(
      [
        [x - ARM.half, ARM.y, z],
        [x + ARM.half, ARM.y, z],
      ],
      'soft',
    );
  });
}

/** The two lanes of the road, each from the gate's barrier out to the edge of the picture, as the
 *  way a car drives them: the near lane in, the far lane out. */
export function lanes(fence: number): [V3, V3][] {
  const from = Math.sqrt(fence * fence - GATE.z * GATE.z) - 1.5 + 5;
  return [
    [
      [50, 0.3, GATE.z - GATE.half / 2],
      [from, 0.3, GATE.z - GATE.half / 2],
    ],
    [
      [from, 0.3, GATE.z + GATE.half / 2],
      [50, 0.3, GATE.z + GATE.half / 2],
    ],
  ];
}

/** Where people walk outside the fence: from the car park, along the road's edge, to the gatehouse. */
export function landWalks(fence: number): V3[][] {
  const from = Math.sqrt(fence * fence - GATE.z * GATE.z) - 1.5;
  const [near, far] = [GATE.z - GATE.half, GATE.z + GATE.half];
  return [
    [
      [from + 15, 0, far + 0.7],
      [from + 6, 0, far + 0.7],
      [from + 5.6, 0, near - 0.2],
      [from + 5.6, 0, near - 1.6],
    ],
  ];
}

/** The road runs out along +x from the gate, so it draws down and to the right as isometric roads do. */
function road(k: Sketch, from: number): void {
  const [near, far] = [GATE.z - GATE.half, GATE.z + GATE.half];
  for (const z of [near, far])
    k.line(
      [
        [from, 0.02, z],
        [52, 0.02, z],
      ],
      'soft',
    );
  for (let x = from + 1; x < 51; x += 2.4)
    k.line(
      [
        [x, 0.02, GATE.z],
        [x + 1.1, 0.02, GATE.z],
      ],
      'faint',
    );
  k.object('gatehouse', () => {
    k.box(from + 3, 0, near - 2.6, from + 5.4, 2.1, near - 0.5);
    k.box(from + 2.7, 2.1, near - 2.9, from + 5.7, 2.35, near - 0.2);
    k.rect('z', near - 0.49, from + 3.4, 0.9, from + 5, 1.7, 'faint');
    k.cyl(from + 4.2, 0, near - 0.25, 0.1, 1.1, { n: 6, tier: 'soft' });
  });
  k.line(
    [
      [from + 4.2, 1.1, near - 0.25],
      [from + 4.2, 1.1, far],
    ],
    'edge',
  );
}

function carPark(k: Sketch, x: number, z: number): void {
  k.object('carpark', () => {
    k.box(x, 0, z, x + 9.6, 0.1, z + 5.4, { tier: 'soft' });
    for (let i = 0; i <= 6; i++)
      k.line(
        [
          [x + i * 1.6, 0.11, z + 0.3],
          [x + i * 1.6, 0.11, z + 2.3],
        ],
        'faint',
      );
    for (const i of [0, 1, 3, 4]) {
      const cx = x + 0.8 + i * 1.6;
      k.box(cx - 0.5, 0.1, z + 0.5, cx + 0.5, 0.55, z + 2.1);
      k.box(cx - 0.42, 0.55, z + 0.85, cx + 0.42, 0.9, z + 1.75, { tier: 'soft' });
    }
  });
}

/** Everything outside the fence. `fence` is the fence's radius. */
export function plantLand(k: Sketch, fence: number): void {
  const from = Math.sqrt(fence * fence - GATE.z * GATE.z) - 1.5;
  road(k, from);
  carPark(k, from + 8, GATE.z + GATE.half + 1.2);
  const woods: readonly (readonly [number, number, number])[] = [
    [13, 37, 1.2],
    [16.5, 39.5, 1],
    [20, 36.5, 1.3],
    [17, 43, 1.1],
    [22.5, 40.5, 0.9],
    [11.5, 41.5, 1],
    [-27, -29, 1.3],
    [-30.5, -26, 1.1],
    [-24, -32.5, 1],
    [-31, -31, 1.4],
    [-34.5, -27.5, 1],
    [-27.5, -35, 1.2],
    [-21, -36, 0.9],
  ];
  woods.forEach(([x, z, s], i) => tree(k, `tree-${i}`, [x, 0, z], s));
  // The line leaves the back of the site and carries on out of the picture, its wires sagging
  // between the pylons.
  const line: V3[] = [-35, -43, -51].map((z): V3 => [-13, 0, z]);
  line.forEach((at, i) => pylon(k, `pylon-${i}`, at));
  // Three wires: one from each end of the arms and the earth wire along the tops.
  for (const [dx, y] of [
    [-ARM.half, ARM.y],
    [ARM.half, ARM.y],
    [0, ARM.top],
  ] as const) {
    const wire: V3[] = [];
    line.forEach(([x, , z], i) => {
      const next = line[i + 1];
      wire.push([x + dx, y, z]);
      if (next) for (const t of [0.25, 0.5, 0.75]) wire.push([x + dx, y - 3.2 * t * (1 - t), z + (next[2] - z) * t]);
    });
    k.line(wire, 'faint');
  }
}
