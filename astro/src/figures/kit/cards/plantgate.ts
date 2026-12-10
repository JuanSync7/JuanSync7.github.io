import type { Sketch } from '../drawing/monoline';
import { door, HAIR, roofUnit } from './plantdetail';

/** The way in from outside: the road to the gate, its gatehouse and sign, the street lamps, and the
 *  car park the people who walk to the gate come from. */

/** Where the road meets the fence: the fence leaves a gap for it here. */
export const GATE = { z: 15, half: 1.1 } as const;

/** The road runs out along +x from the gate, so it draws down and to the right as isometric roads do. */
export function road(k: Sketch, from: number): void {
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
    // The guard's window onto the road, its sill, and the door on the side that faces out.
    k.rect('z', near - 0.5 + HAIR, from + 3.4, 0.9, from + 5, 1.75, 'soft');
    k.line(
      [
        [from + 4.2, 0.9, near - 0.5 + HAIR],
        [from + 4.2, 1.75, near - 0.5 + HAIR],
      ],
      'faint',
    );
    k.box(from + 3.3, 0.82, near - 0.5, from + 5.1, 0.9, near - 0.32);
    door(k, { x: from + 5.4 }, near - 1.6, 0.8, 1.8);
    roofUnit(k, from + 3.8, 2.35, near - 1.8, 0.6, 0.6, 0.35);
    k.cyl(from + 4.2, 0, near - 0.25, 0.1, 1.1, { n: 6, tier: 'soft' });
  });
  // The plant's sign at the gate: a board on two posts, facing the road.
  k.object('sign', () => {
    for (const dx of [0, 2.2]) k.cyl(from + 7 + dx, 0, near - 1.4, 0.06, 1.7, { n: 6, tier: 'soft' });
    k.box(from + 6.8, 1.0, near - 1.46, from + 9.4, 1.9, near - 1.34);
    for (const [y, w] of [
      [1.65, 1.8],
      [1.4, 1.2],
      [1.2, 1.5],
    ] as const)
      k.line(
        [
          [from + 7.1, y, near - 1.34 + HAIR],
          [from + 7.1 + w, y, near - 1.34 + HAIR],
        ],
        'faint',
      );
  });
  k.line(
    [
      [from + 4.2, 1.1, near - 0.25],
      [from + 4.2, 1.1, far],
    ],
    'edge',
  );
  // Street lamps along the road's near verge, each arm reaching out over the carriageway.
  k.object('lamps', () => {
    for (let x = from + 13; x < 50; x += 9) lamp(k, x, near - 0.7, 1);
  });
}

/** A street lamp: a pole, an arm out over the road (`toward` +1 or -1 in z) and its head. */
function lamp(k: Sketch, x: number, z: number, toward: 1 | -1): void {
  k.cyl(x, 0, z, 0.06, 2.8, { n: 6, tier: 'soft' });
  k.line(
    [
      [x, 2.75, z],
      [x, 2.9, z + toward * 0.3],
      [x, 2.9, z + toward * 0.9],
    ],
    'soft',
  );
  k.box(x - 0.14, 2.78, z + toward * 0.75 - 0.22, x + 0.14, 2.9, z + toward * 0.75 + 0.22);
}

export function carPark(k: Sketch, x: number, z: number): void {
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
    // The kerb at the back of the bays, the aisle's arrows and a lamp at the far corner.
    k.box(x, 0.1, z + 2.45, x + 9.6, 0.22, z + 2.6);
    for (const ax of [x + 2.4, x + 7.2])
      k.line(
        [
          [ax - 0.6, 0.11, z + 4.1],
          [ax + 0.6, 0.11, z + 4.1],
          [ax + 0.25, 0.11, z + 3.8],
        ],
        'faint',
      );
    lamp(k, x + 9.3, z + 5.1, -1);
  });
}
