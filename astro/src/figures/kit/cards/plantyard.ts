import type { Sketch, V3 } from '../drawing/monoline';
import { door, HAIR, ladder, parapet, rail, roofUnit, windows } from './plantdetail';

/** The plant's buildings between the reactors, each drawn by what makes it the thing it is
 *  (R-INK-8): a cooling tower's shell stands on a ring of legs over its basin and ends in a lip; a
 *  silo has its ladder and a railed walkway over its cone; the pond's pump house has its door and
 *  intake; an office has storeys of windows, a door under a canopy and units on its roof; the
 *  switchyard's transformers have their cooling fins, bushings and conservator, under the gantry
 *  the line comes in on. Round buildings are drawn turned by `yaw`, their feed's way in, so the box
 *  the clash check gives them is square to it (a round thing does not show the turn). */

const TOWER = { basin: 2.95, wall: 0.95, legs: 1.1, shellR: 2.6 } as const;

/** How far from its middle a cooling tower's basin wall stands, for a tower of scale s. */
export const basinOf = (s: number): number => TOWER.basin * s;
/** How high a cooling tower's mouth stands, for a tower of scale s. */
export const mouthOf = (s: number): number => (TOWER.legs + 6.45) * s;

/** A cooling tower: a hyperbolic shell open at the top, ending in a lip, standing on a ring of
 *  raking legs over the walled basin its water falls into. */
export function coolingTower(k: Sketch, name: string, at: V3, s = 1, yaw = 0): void {
  k.object(name, () =>
    k.at(at, yaw, () => {
      const foot = TOWER.legs * s;
      k.cyl(0, 0, 0, TOWER.basin * s, TOWER.wall, { n: 40 });
      k.lathe(0, foot, 0, [
        [TOWER.shellR * s, 0],
        [2.15 * s, 1.8 * s],
        [1.8 * s, 3.8 * s],
        [1.85 * s, 5 * s],
        [2.15 * s, 6.2 * s],
        [2.3 * s, 6.25 * s],
        [2.3 * s, 6.45 * s],
        [2.12 * s, 6.45 * s],
      ]);
      // The legs: pairs raking out from the shell's rim to the basin floor, as V's round the ring.
      const n = 16;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const b = ((i + 0.5) / n) * Math.PI * 2;
        const top: V3 = [TOWER.shellR * s * Math.cos(a), foot, TOWER.shellR * s * Math.sin(a)];
        for (const c of [a, b - Math.PI / n]) {
          k.line(
            [top, [2.5 * s * Math.cos(c + Math.PI / n / 2), TOWER.wall, 2.5 * s * Math.sin(c + Math.PI / n / 2)]],
            'soft',
          );
        }
      }
      k.circle([0, 2.6 * s + foot, 0], 2.02 * s, 'y', 'faint', 40);
      ladder(
        k,
        [2.95 * s * Math.SQRT1_2 + HAIR, 0, 2.95 * s * Math.SQRT1_2],
        [2.95 * s * Math.SQRT1_2 + HAIR, TOWER.wall, 2.95 * s * Math.SQRT1_2],
        [Math.SQRT1_2, 0, -Math.SQRT1_2],
        0.4,
      );
    }),
  );
}

/** A row of silos, each a drum under a cone with its vent, a ladder up the side that faces out, and
 *  a railed walkway across their tops. Each silo is drawn turned by `yaw` (the feed's way in). */
export function silos(k: Sketch, name: string, [x, , z]: V3, count: number, yaw = 0, tall = 4.2): void {
  k.object(name, () => {
    for (let i = 0; i < count; i++) {
      const sz = z + (i - (count - 1) / 2) * 2.5;
      k.at([x, 0, sz], yaw, () => {
        k.cyl(0, 0, 0, 1.05, 0.25, { n: 20 });
        k.cyl(0, 0.25, 0, 1.0, tall - 0.25, { n: 20 });
        k.cyl(0, tall, 0, 1.05, 0.9, { r2: 0.18, n: 20 });
        k.cyl(0, tall + 0.9, 0, 0.18, 0.25, { n: 10 });
        for (const y of [tall * 0.35, tall * 0.7]) k.circle([0, y, 0], 1.0 + HAIR, 'y', 'faint', 20);
      });
      // The ladder up the face toward the viewer, off the drum by a hand's width.
      const out = 1.0 + 0.12;
      ladder(
        k,
        [x + out * Math.SQRT1_2, 0, sz + out * Math.SQRT1_2],
        [x + out * Math.SQRT1_2, tall, sz + out * Math.SQRT1_2],
        [Math.SQRT1_2, 0, -Math.SQRT1_2],
        0.4,
      );
    }
    const ends: V3[] = [
      [x, tall + 1, z - (count - 1) * 1.25],
      [x, tall + 1, z + (count - 1) * 1.25],
    ];
    k.box(x - 0.35, tall + 0.9, z - (count - 1) * 1.25, x + 0.35, tall + 1, z + (count - 1) * 1.25);
    rail(
      k,
      Array.from({ length: count * 2 - 1 }, (_, i): V3 => [x + 0.35, tall + 1, (ends[0]?.[2] ?? z) + i * 1.25]),
      0.8,
    );
  });
}

/** The cooling pond: a walled basin of water with its ripples, a handrail along the front, and the
 *  pump house beside it, with its door and the grille of its intake. */
export function coolingPond(k: Sketch, name: string, [x, , z]: V3): void {
  k.object(name, () => {
    const [w, d, t] = [2.6, 2, 0.25];
    // The walls stand higher than a feed, so a feed enters a wall.
    const wall = 0.95;
    k.box(x - w, 0, z - d, x + w, wall, z - d + t);
    k.box(x - w, 0, z + d - t, x + w, wall, z + d);
    k.box(x - w, 0, z - d + t, x - w + t, wall, z + d - t);
    k.box(x + w - t, 0, z - d + t, x + w, wall, z + d - t);
    for (const dz of [-1, 0, 1])
      k.line(
        [-1.8, -0.9, 0, 0.9, 1.8].map((dx, i): V3 => [x + dx, 0.6, z + dz + (i % 2 ? 0.25 : -0.25)]),
        'faint',
      );
    rail(
      k,
      [-2.4, -1.2, 0, 1.2, 2.4].map((dx): V3 => [x + dx, wall, z + d - t / 2]),
      0.7,
    );
    const [p0, p1] = [x - w - 1.7, x - w - 0.2];
    k.box(p0, 0, z - 0.9, p1, 1.6, z + 0.9);
    k.box(p0 - 0.12, 1.6, z - 1.02, p1 + 0.12, 1.75, z + 1.02);
    door(k, { z: z + 0.9 }, p0 + 0.6, 0.6, 1.3);
    for (let y = 0.3; y < 1.3; y += 0.2)
      k.line(
        [
          [p1 + HAIR, y, z - 0.5],
          [p1 + HAIR, y, z + 0.5],
        ],
        'faint',
      );
    k.rect('x', p1 + HAIR, 0.25, z - 0.55, 1.35, z + 0.55, 'soft');
  });
}

/** An office block of `floors` storeys: a row of windows a floor on the two faces that show, the
 *  door under a canopy, a parapet round the roof with its units. */
export function office(k: Sketch, name: string, [x, , z]: V3, floors = 3): void {
  const [hw, hd, storey] = [1.5, 1.8, 1.4];
  const top = floors * storey + 0.6;
  k.object(name, () => {
    k.box(x - hw, 0, z - hd, x + hw, top, z + hd);
    for (let f = 0; f < floors; f++) {
      const y = 0.6 + f * storey + (f === 0 ? 0.2 : 0);
      windows(k, { x: x + hw }, z - hd + 0.3, z + hd - 0.3, y + 0.25, 0.7, 0.8, 0.35);
      if (f > 0) windows(k, { z: z + hd }, x - hw + 0.3, x + hw - 0.3, y + 0.25, 0.7, 0.8, 0.35);
      k.line(
        [
          [x + hw + HAIR, y, z - hd],
          [x + hw + HAIR, y, z + hd],
          [x - hw, y, z + hd + HAIR],
        ],
        'faint',
      );
    }
    door(k, { z: z + hd }, x, 1.1, 2.1);
    k.box(x - 0.9, 2.35, z + hd, x + 0.9, 2.5, z + hd + 0.8);
    parapet(k, x - hw, z - hd, x + hw, z + hd, top, 0.15, 0.3);
    roofUnit(k, x - 0.4, top, z - 0.6, 0.9, 1.1, 0.55);
    roofUnit(k, x + 0.6, top, z + 0.8, 0.6, 0.6, 0.4);
  });
}
