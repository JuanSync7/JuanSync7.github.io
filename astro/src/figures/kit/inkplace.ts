import type { InkJourney, InkWorld, TreeKind } from './inkland';
import type { BoatKind } from './inkwater';
import type { Noise2 } from './noise';

/** The kind of place an ink landscape is, as it drifts along the journey. Nothing about the
 *  place is fixed by the seed (Juan, 1 December 2026): slow waves of smooth noise, each on its
 *  own long period, say how wild the mountains are, how busy the scene is and which trees and
 *  boats belong, so a calm lake country turns by degrees into gorges and back. Only the two
 *  water lines are constant, because every strip must agree on them or the scene would tear. */

/** Where the water starts and where the near bank begins, as shares of the frame's height. */
export const WATER = 0.66;
export const SHORE = 0.86;

/** How far, in frame heights of scroll, each wave runs before it has changed its mind. */
const PERIOD = { wild: 200, busy: 190, grove: 150, crew: 170, tower: 210 } as const;

/** A list of `n` kinds in proportion to their weights, for the chunk's dice to pick from. */
function mix<T>(n: number, weights: readonly (readonly [T, number])[]): T[] {
  const total = weights.reduce((a, [, w]) => a + w, 0);
  const out: T[] = [];
  for (const [kind, w] of weights) for (let c = Math.max(1, Math.round((n * w) / total)); c > 0; c--) out.push(kind);
  return out;
}

/** The journey for a frame `u` pixels high. `at(x)` is the place where the scroll has gone
 *  `x` pixels; every strip asks with its own chunk's place in the scroll, so they agree. */
export function journey(noise: Noise2, u: number): InkJourney {
  // Smooth noise keeps to the middle of its range, so it is stretched to reach both ends.
  const wave = (x: number, period: number, row: number): number =>
    Math.min(1, Math.max(0, 0.5 + 1.6 * noise(x / u / period + row * 17.3, row * 3.1 + 0.37)));
  const at = (x: number): InkWorld => {
    const wild = wave(x, PERIOD.wild, 1);
    const busy = wave(x, PERIOD.busy, 2);
    const grove = wave(x, PERIOD.grove, 3);
    const crew = wave(x, PERIOD.crew, 4);
    const trees = mix<TreeKind>(8, [['pine', 0.25 + 0.75 * wild], ['willow', 0.2 + 0.8 * (1 - wild) * grove], ['leafy', 0.3 + 0.5 * (1 - grove)]]); // prettier-ignore
    const boats = mix<BoatKind>(6, [['fisherman', 0.4 + 0.6 * (1 - crew)], ['boatman', 0.2 + 0.8 * crew], ['sampan', 0.3]]); // prettier-ignore
    return {
      u,
      bottom: u,
      water: WATER * u,
      shore: SHORE * u,
      rise: 0.6 + 0.5 * wild,
      peak: 0.45 + 0.55 * wild,
      odds: {
        temple: 0.4 + 0.45 * busy,
        pagoda: 0.2 + 0.5 * wave(x, PERIOD.tower, 5),
        stream: 0.15 + 0.5 * wild,
        boat: 0.8 - 0.4 * wild,
        bonsai: 0.08 + 0.14 * busy,
        pond: 0.08 + 0.14 * (1 - wild),
      },
      trees,
      boats,
    };
  };
  return { u, at };
}
