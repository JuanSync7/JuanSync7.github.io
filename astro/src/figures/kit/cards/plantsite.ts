import type { Sketch, V3 } from '../drawing/monoline';

/** The plant's site plan: the radii everything stands on, and the pipe every feed is made of. */

export const SITE = { fence: 31.5, ring: 21.4, main: 16.4, shared: 10.2, scenery: 27.2 } as const;

export const rad = (deg: number): number => (deg * Math.PI) / 180;
export const polar = (r: number, deg: number, y = 0): V3 => [r * Math.cos(rad(deg)), y, r * Math.sin(rad(deg))];
/** The view looks from the +x +z corner, so that corner is the bottom of the picture. */
export const FRONT = 45;

/** Every feed pipe: its radius and how high its middle runs. */
export const PIPE = { r: 0.3, y: 0.5 } as const;

/** A straight pipe just above the ground. It is drawn in its own frame, turned to run along it,
 *  so the box the clash check gives it is the pipe's own and not the whole stretch of site it crosses. */
export function pipe(k: Sketch, from: V3, to: V3, r: number = PIPE.r): void {
  const [dx, dz] = [to[0] - from[0], to[2] - from[2]];
  const len = Math.hypot(dx, dz);
  k.at([(from[0] + to[0]) / 2, PIPE.y, (from[2] + to[2]) / 2], -Math.atan2(dz, dx), () =>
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
