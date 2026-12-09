import type { Sketch, V3 } from '../drawing/monoline';
import { door, HAIR, ladder, rail, shutter } from './plantdetail';
import { FRONT, PIPE, polar, rad } from './plantsite';

/** The waste yard, at the front of the site. A drained core's waste comes down the waste line
 *  from the ring main, up a riser and out of a spout into an open settling tank. Beside the tank
 *  stand the drum store (a shed, with the filled drums racked outside it) and the vent stack with
 *  its fan house, which carries the fumes off. (The orange smoke of a core going leaves by the cooling towers.) */

/** The yard keeps this much ground clear on every side of its middle. */
export const WASTE_ROOM = 6.2;
const TANK = { r: 2.7, h: 1.3 } as const;
const STACK = { h: 10, r: 0.8 } as const;

export interface WastePoints {
  /** How far from the middle of the site the waste line ends, where the riser starts. */
  inlet: number;
  /** The middle of the waste's surface in the tank, the radius of that surface and the mouth
   *  of the spout over it. */
  tank: V3;
  tankR: number;
  spout: V3;
  /** The riser and spout, from the end of the waste line to the spout's mouth. */
  riser: V3[];
  /** Where what leaves the spout meets the waste in the tank, straight under the spout. */
  pour: V3;
  /** The mouth of the vent stack: it breathes all the time. */
  stack: V3;
  /** Where people walk in the yard: along the front of the tank, between the shed and the stack. */
  walk: V3[];
}

export function wasteYard(k: Sketch, at: V3): WastePoints {
  const [x, , z] = at;
  const here = Math.hypot(x, z);
  const inlet = here - TANK.r - 1.3;
  // Along the ring, to the right and to the left of the tank as drawn.
  const side = (d: number, out = 0): V3 => [
    x + d * Math.SQRT1_2 + out * Math.SQRT1_2,
    0,
    z - d * Math.SQRT1_2 + out * Math.SQRT1_2,
  ];
  const stackAt = side(4.6);
  const shedAt = side(-4.7);
  k.object('waste', () => {
    // The tank: a walled basin, open at the top, with a walkway rail round its rim.
    k.cyl(x, 0, z, TANK.r, TANK.h, { n: 32 });
    k.circle([x, TANK.h + 0.01, z], TANK.r - 0.3, 'y', 'edge', 32);
    k.circle([x, TANK.h + 0.6, z], TANK.r, 'y', 'faint', 32);
    for (let d = 0; d < 360; d += 45)
      k.line(
        [
          [x + TANK.r * Math.cos(rad(d)), TANK.h, z + TANK.r * Math.sin(rad(d))],
          [x + TANK.r * Math.cos(rad(d)), TANK.h + 0.6, z + TANK.r * Math.sin(rad(d))],
        ],
        'faint',
      );
    // The riser and spout, in a frame turned to the waste line so its box is the pipe's own.
    k.at(at, -rad(FRONT), () => {
      const from = inlet - here;
      k.tube(
        [
          [from, 0.5, 0],
          [from + 0.5, 0.5, 0],
          [from + 0.5, 3, 0],
          [-1.1, 3, 0],
          [-1.1, 2.2, 0],
        ],
        0.3,
        { tier: 'soft', sharp: true },
      );
      k.circle([-1.1, 2.2, 0], 0.42, 'y', 'soft', 12);
    });
    // The drum store: a shed with a roll-up door and a side door, a gutter under its eaves, and two
    // rows of filled drums on pallets in front of it, each drum with its rim and bung.
    const [sx, , sz] = shedAt;
    k.box(sx - 1.5, 0, sz - 1.3, sx + 1.5, 2.3, sz + 1.3);
    k.box(sx - 1.7, 2.3, sz - 1.5, sx + 1.7, 2.5, sz + 1.5);
    shutter(k, { z: sz + 1.3 }, sx - 0.35, 1.6, 1.8);
    door(k, { x: sx + 1.5 }, sz - 0.3, 0.7, 1.8);
    k.line(
      [
        [sx + 1.7 + HAIR, 2.28, sz - 1.5],
        [sx + 1.7 + HAIR, 2.28, sz + 1.5],
        [sx - 1.7, 2.28, sz + 1.5 + HAIR],
      ],
      'faint',
    );
    for (const row of [0, 1]) {
      k.box(sx - 1.45, 0, sz + 1.75 + row * 0.95, sx + 1.45, 0.14, sz + 2.65 + row * 0.95);
      for (const i of [0, 1, 2]) {
        const [dx, dz] = [sx - 0.95 + i * 0.95, sz + 2.2 + row * 0.95];
        k.cyl(dx, 0.14, dz, 0.4, 1, { n: 14 });
        k.circle([dx, 0.14 + 0.33, dz], 0.4 + HAIR, 'y', 'faint', 14);
        k.circle([dx + 0.18, 1.14 + HAIR, dz + 0.1], 0.06, 'y', 'soft', 8);
      }
    }
    // The vent stack, banded, with a ladder up its face to a railed platform near the top, and the
    // fan house that draws the fumes into it.
    const [cx, , cz] = stackAt;
    k.cyl(cx, 0, cz, STACK.r, STACK.h, { r2: 0.5, n: 16 });
    for (const y of [3.2, 6.4, STACK.h - 0.4])
      k.circle([cx, y, cz], STACK.r - (0.3 * y) / STACK.h + HAIR, 'y', 'soft', 16);
    const deck = STACK.h - 1.6;
    const rAt = (y: number): number => STACK.r - ((STACK.r - 0.5) * y) / STACK.h;
    k.cyl(cx, deck - 0.12, cz, rAt(deck) + 0.55, 0.12, { n: 20 });
    rail(
      k,
      Array.from({ length: 9 }, (_, i): V3 => {
        const a = ((-45 + i * 22.5) * Math.PI) / 180;
        return [cx + (rAt(deck) + 0.5) * Math.cos(a), deck, cz + (rAt(deck) + 0.5) * Math.sin(a)];
      }),
      0.7,
    );
    ladder(
      k,
      [cx + (STACK.r + 0.12) * Math.SQRT1_2, 0, cz + (STACK.r + 0.12) * Math.SQRT1_2],
      [cx + (rAt(deck) + 0.12) * Math.SQRT1_2, deck - 0.12, cz + (rAt(deck) + 0.12) * Math.SQRT1_2],
      [Math.SQRT1_2, 0, -Math.SQRT1_2],
      0.4,
    );
    k.box(cx - 3.1, 0, cz - 1, cx - 1.1, 1.4, cz + 1);
    k.cyl(cx - 2.1, 1.4, cz, 0.75, 0.35, { n: 20 });
    k.tube(
      [
        [cx - 1.1, 0.8, cz],
        [cx - 0.6, 0.8, cz],
      ],
      0.3,
      { tier: 'soft', sharp: true },
    );
  });
  return {
    inlet,
    tank: [x, TANK.h, z],
    tankR: TANK.r - 0.3,
    spout: polar(here - 1.1, FRONT, 2.2),
    pour: polar(here - 1.1, FRONT, TANK.h),
    stack: [stackAt[0], STACK.h, stackAt[2]],
    walk: [side(-3.2, TANK.r + 1.2), side(0, TANK.r + 1.2), side(3.2, TANK.r + 1.2)],
    riser: [
      polar(inlet, FRONT, PIPE.y),
      polar(inlet + 0.5, FRONT, PIPE.y),
      polar(inlet + 0.5, FRONT, 3),
      polar(here - 1.1, FRONT, 3),
      polar(here - 1.1, FRONT, 2.2),
    ],
  };
}

/** The way waste takes from a reactor to the tank: out of the reactor's foot, along its feed to
 *  the ring main, round the main by the shorter way, out along the waste line, then up the riser
 *  and down the spout. `from` is where the feed leaves the reactor's foot. */
export function drainRoute(deg: number, from: number, main: number, waste: WastePoints): V3[] {
  const turn = ((FRONT - deg + 540) % 360) - 180;
  const steps = Math.max(1, Math.ceil(Math.abs(turn) / 6));
  const round = Array.from({ length: steps + 1 }, (_, i) => polar(main, deg + (turn * i) / steps, PIPE.y));
  return [polar(from, deg, PIPE.y), ...round, ...waste.riser];
}
