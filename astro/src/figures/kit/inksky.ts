import type { Pt } from './brush';
import { flyingCrane, smallBird } from './inkbird';
import { chunkRng, type InkWorld } from './inkland';
import { Ink, sample, swell, type Mark } from './inkpath';
import { fog } from './inkshade';
import type { Noise2 } from './noise';
import { between, type Rng } from './rng';

/** The air of an ink landscape: clouds of three kinds high in the sky, fog and mist lying
 *  across the ranges, and birds passing. */

/** A scroll cloud `s` long, its base on y: a row of rounded heads over a long flat base that
 *  curls under at one end, the way clouds are drawn on old scrolls. */
function scrollCloud(k: Ink, rng: Rng, x: number, y: number, s: number, u: number): void {
  const n = 3 + Math.floor(rng() * 3);
  const top: Pt[] = [];
  let cx = x - s * 0.4;
  for (let j = 0; j < n; j++) {
    const r = (s / n) * between(rng, 0.45, 0.7) * (1 - Math.abs(j / (n - 1) - 0.5) * 0.6);
    const cy = y - r * between(rng, 0.1, 0.5);
    for (let a = 0; a <= 6; a++)
      top.push([cx + r - Math.cos((a / 6) * Math.PI) * r, cy - Math.sin((a / 6) * Math.PI) * r * 0.8]);
    cx += r * 1.5;
  }
  const [x0, x1] = [x - s * 0.55, cx + s * 0.1];
  k.cover([[x0, y], ...top, [x1, y]]);
  k.stroke(top, 0.004 * u, swell, 0.3);
  k.stroke(
    [
      [x0, y],
      [(x0 + x1) / 2, y + 0.003 * u],
      [x1, y],
    ],
    0.004 * u,
  );
  const [ex, rr] = rng() < 0.5 ? [x0, 0.035 * s] : [x1, -0.035 * s];
  k.line(
    sample(
      10,
      (v): Pt => [
        ex + Math.sin(v * 5) * rr * (1 - v * 0.8),
        y - Math.abs(rr) + Math.cos(v * 5) * Math.abs(rr) * (1 - v * 0.8),
      ],
    ),
  );
}

/** Long thin streaks of high cloud, a few stacked and staggered. */
function wisps(k: Ink, rng: Rng, x: number, y: number, s: number, u: number): void {
  for (let j = 2 + Math.floor(rng() * 3); j > 0; j--) {
    const len = between(rng, 0.5, 1) * s;
    const [sx, sy, bow] = [
      x + between(rng, -0.4, 0.2) * s,
      y + j * between(rng, 0.03, 0.06) * s,
      between(rng, -0.02, 0.02) * s,
    ];
    k.stroke(
      sample(8, (v): Pt => [sx + v * len, sy + Math.sin(v * Math.PI) * bow]),
      between(rng, 0.003, 0.006) * u,
      swell,
      0.3,
    );
  }
}

/** Clouds high in the sky: scroll clouds, streaks, or a soft bank, by chance. */
export function cloudChunk(w: InkWorld, noise: Noise2, base: number): (i: number) => Mark[] {
  const span = 0.8 * w.u;
  return (i) => {
    const rng = chunkRng(base, 7, i);
    const k = new Ink(noise);
    for (let n = Math.floor(rng() * 3.4); n > 0; n--) {
      const [x, y, s] = [i * span + rng() * span, between(rng, 0.06, 0.34) * w.u, between(rng, 0.14, 0.34) * w.u];
      const roll = rng();
      if (roll < 0.4) scrollCloud(k, rng, x, y, s, w.u);
      else if (roll < 0.75) wisps(k, rng, x, y, s, w.u);
      else fog(k, rng, x, s, y - 0.02 * w.u, y + 0.02 * w.u, w.u);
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
