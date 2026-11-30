import type { Pt } from './brush';
import { bush, leafy, sapling } from './inkflora';
import { root, sample, type Ink } from './inkpath';
import { between, type Rng } from './rng';

/** What grows on the flat ground nearest the viewer in an ink landscape: bushes, flowers on
 *  their stems, ferns, small stones and young trees. Everything is larger the nearer it is,
 *  and a few plants are rooted just below the frame so they lean in from the bottom edge. */

/** A clump of flowers `s` tall rooted at (x, y): bending stems, each with a head of petals. */
export function flower(k: Ink, rng: Rng, x: number, y: number, s: number): void {
  for (let n = 2 + Math.floor(rng() * 3); n > 0; n--) {
    const lean = between(rng, -0.4, 0.4) * s;
    const tall = between(rng, 0.6, 1) * s;
    const stem = sample(6, (v): Pt => [x + lean * v * v, y - tall * v]);
    k.line(stem);
    const mid = stem[2] ?? [x, y];
    k.dab(mid[0] + 0.07 * s, mid[1], 0.09 * s, 0.03 * s, -0.6);
    const head = stem[stem.length - 1] ?? [x, y - tall];
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      k.dab(head[0] + Math.cos(a) * 0.07 * s, head[1] + Math.sin(a) * 0.06 * s, 0.055 * s, 0.03 * s, a);
    }
  }
}

/** A fern `s` tall rooted at (x, y): fronds arching out from one crown. */
export function fern(k: Ink, rng: Rng, x: number, y: number, s: number): void {
  for (let n = 0; n < 6; n++) {
    const out = (n / 5 - 0.5) * 2 * between(rng, 0.7, 1.1) * s;
    const tall = (1 - Math.abs(n / 5 - 0.5)) * s;
    const frond = sample(6, (v): Pt => [x + out * v, y - tall * Math.sin(v * Math.PI * 0.75)]);
    k.stroke(frond, 0.08 * s, root, 0.15);
    for (const j of [2, 3, 4]) {
      const p = frond[j];
      if (p) k.line([p, [p[0] + (out < 0 ? 1 : -1) * 0.06 * s, p[1] + 0.1 * s]]);
    }
  }
}

/** A small stone `s` wide on y. */
function stone(k: Ink, x: number, y: number, s: number): void {
  const rim = sample(
    6,
    (v): Pt => [x + (v - 0.5) * s, y - Math.pow(Math.sin(v * Math.PI), 0.6) * 0.45 * s * (1 - (v - 0.4) * 0.4)],
  );
  k.cover(rim);
  k.stroke(rim, 0.09 * s, undefined, 0.3);
}

/** Plants at each of `spots` on ground running from `near0` (far) to `near1` (the frame's
 *  bottom), far ones first so near ones overlap them. `u` is the frame's height. */
export function groundCover(k: Ink, rng: Rng, spots: readonly Pt[], near0: number, near1: number, u: number): void {
  for (const [x, y] of [...spots].sort((a, b) => a[1] - b[1])) {
    const grow = (0.95 + 1.1 * Math.min(1.2, Math.max(0, (y - near0) / (near1 - near0)))) * u;
    const roll = rng();
    if (roll < 0.3) bush(k, rng, x, y, between(rng, 0.03, 0.05) * grow);
    else if (roll < 0.58) flower(k, rng, x, y, between(rng, 0.028, 0.045) * grow);
    else if (roll < 0.74) fern(k, rng, x, y, between(rng, 0.022, 0.035) * grow);
    else if (roll < 0.84) stone(k, x, y, between(rng, 0.02, 0.04) * grow);
    else if (roll < 0.93) sapling(k, rng, x, y, between(rng, 0.04, 0.07) * grow);
    else leafy(k, rng, x, y, between(rng, 0.07, 0.1) * grow);
  }
}
