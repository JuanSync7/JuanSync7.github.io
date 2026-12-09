import type { Sketch, V3 } from '../drawing/monoline';
import type { Frame } from '../hiddenview';

/** The plant's site plan: the radii everything stands on, and the pipe every feed is made of. */

/** The radii of the fence, the players' ring of reactors, the ring main, the shared reactors and the
 *  scenery. */
export interface Site {
  fence: number;
  ring: number;
  main: number;
  shared: number;
  scenery: number;
}

/** One or two shared reactors stand either side of the fuel store. Three or four need a wider
 *  middle, so they stand clear of each other, of the store and of the control room; everything
 *  outside them moves out by as much, and the whole drawing grows to fit. */
export function siteFor(shared: number): Site {
  const grow = shared > 2 ? 2.6 : 0;
  return {
    fence: 31.5 + grow,
    ring: 21.4 + grow,
    main: 16 + grow,
    shared: shared > 2 ? 13 : 10.2,
    scenery: 27.2 + grow,
  };
}

/** The box every layout of the plant stands in, the power line and the woods included, and how far
 *  back the camera stands to hold it: the site is twice as deep as the lab the hidden-line camera is
 *  set for (hiddenview.ts CAMERA). */
export const PLANT_FRAME: Frame = [-38, -1, -54, 54, 13, 46];
export const PLANT_DIST = 80;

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

/** The concrete sleepers a pipe rests on, square across it, every `every` metres and none within
 *  `clear` of either end: a pipe at the plant never floats (the hidden-line look, question 6). */
export function sleepers(k: Sketch, from: V3, to: V3, r: number = PIPE.r, every = 2.8, clear = 1): void {
  const [dx, dz] = [to[0] - from[0], to[2] - from[2]];
  const len = Math.hypot(dx, dz);
  const n = Math.floor((len - 2 * clear) / every);
  if (n < 0) return;
  const turn = -Math.atan2(dz, dx);
  const first = (len - n * every) / 2;
  for (let i = 0; i <= n; i++) {
    const t = (first + i * every) / len;
    k.at([from[0] + dx * t, 0, from[2] + dz * t], turn, () =>
      k.box(-0.16, 0, -(r + 0.22), 0.16, PIPE.y - r, r + 0.22, { tier: 'faint' }),
    );
  }
}
