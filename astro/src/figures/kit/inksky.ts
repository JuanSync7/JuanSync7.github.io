import type { Pt } from './brush';
import { flyingCrane, smallBird } from './inkbird';
import { chunkRng, type InkWorld } from './inkland';
import { Ink, sample, swell, type Mark } from './inkpath';
import { fog } from './inkshade';
import type { Noise2 } from './noise';
import { between, type Rng } from './rng';

/** The air of an ink landscape: streak clouds high in the sky, fog and mist lying across the
 *  ranges, and birds passing. */

/** A cloud as streaks: a few brushed lines stacked and staggered. `s` is the longest one;
 *  each takes its own length (a short dash to the full run) and its own thickness (a hairline
 *  to a heavy stroke), so no two clouds look alike. With `hide`, each line also hides a thin
 *  band under it, for cloud lying round a mountain's top. */
export function streaks(k: Ink, rng: Rng, x: number, y: number, s: number, u: number, hide = false): void {
  const heavy = between(rng, 0.003, 0.009) * u;
  let sy = y;
  for (let j = 1 + Math.floor(rng() * 5); j > 0; j--) {
    const len = between(rng, 0.3, 1) * s;
    const [sx, bow] = [x + between(rng, -0.4, 0.3) * s, between(rng, -0.015, 0.015) * s];
    // A line stays a line: never thicker than a fortieth of its length, or it reads as an oval.
    const thick = Math.min(heavy * between(rng, 0.2, 1), len / 40);
    const line = sample(8, (v): Pt => [sx + v * len, sy + Math.sin(v * Math.PI) * bow]);
    // Around a peak a cloud hides the mountain in a thin band under each line.
    if (hide) k.cover([...line, ...[...line].reverse().map((p, n): Pt => [p[0], p[1] + 0.012 * u * swell(1 - n / 8)])]);
    k.stroke(line, thick, swell, 0.3);
    sy += thick + between(rng, 0.006, 0.02) * u;
  }
}

/** Clouds high in the sky: a few lines of varied length and weight, used sparingly. */
export function cloudChunk(w: InkWorld, noise: Noise2, base: number): (i: number) => Mark[] {
  const span = 0.8 * w.u;
  return (i) => {
    const rng = chunkRng(base, 7, i);
    const k = new Ink(noise);
    // Sparingly: most stretches of sky are empty, and a cloud is one small group of lines.
    for (let n = rng() < 0.3 ? 1 : 0; n > 0; n--) {
      const [x, y] = [i * span + rng() * span, between(rng, 0.05, 0.34) * w.u];
      const s = (rng() < 0.3 ? between(rng, 0.4, 0.75) : between(rng, 0.12, 0.35)) * w.u;
      streaks(k, rng, x, y, s, w.u);
    }
    return [k.done(null, 0.32, 0, 0, 0)];
  };
}

/** Fog lying across ranges between heights y0 and y1 (shares of the frame), in ink `a`. */
export function fogChunk(
  w: InkWorld,
  noise: Noise2,
  base: number,
  salt: number,
  y0: number,
  y1: number,
  a: number,
  thick = 1,
) {
  const span = 0.9 * w.u;
  return (i: number): Mark[] => {
    const k = new Ink(noise);
    fog(k, chunkRng(base, salt, i), i * span, span, y0 * w.u, y1 * w.u, w.u, thick);
    return [k.done(null, a, 0, 0, 0)];
  };
}

/** Birds: now and then a skein of cranes gliding in a loose V, or small birds far off. They
 *  face left, the way the scroll carries them, and rise and fall a little (the marks' `bob`). */
export function skyChunk(w: InkWorld, noise: Noise2, base: number): (i: number) => Mark[] {
  const span = 1.2 * w.u;
  return (i) => {
    const rng = chunkRng(base, 6, i);
    const roll = rng();
    if (roll > 0.55) return [];
    const k = new Ink(noise);
    const [x, y] = [i * span + between(rng, 0.2, 0.8) * span, between(rng, 0.07, 0.3) * w.u];
    const cranes = roll < 0.3;
    const n = cranes ? 3 + Math.floor(rng() * 5) : 4 + Math.floor(rng() * 6);
    for (let b = 0; b < n; b++) {
      const side = b % 2 ? 1 : -1;
      const rank = Math.ceil(b / 2);
      const bx = x + rank * (cranes ? 0.07 : 0.035) * w.u + between(rng, -0.01, 0.01) * w.u;
      const by = y + side * rank * (cranes ? 0.025 : 0.015) * w.u + between(rng, -0.008, 0.008) * w.u;
      if (cranes) flyingCrane(k, bx, by, between(rng, 0.045, 0.065) * w.u, -1, rng() < 0.5);
      else smallBird(k, bx, by, between(rng, 0.01, 0.018) * w.u, rng() < 0.5);
    }
    return [k.done(cranes ? 'cranes' : 'birds', cranes ? 0.7 : 0.5, x, y, 0.08 * w.u, rng() * 6)];
  };
}
