import type { Pt } from './brush';
import { bush, sapling } from './inkflora';
import { sample, swell, type Ink } from './inkpath';
import type { Noise2 } from './noise';
import { between, type Rng } from './rng';

/** The near riverbank in ink: stones set along the water's edge with tufts of water grass
 *  between them, and lily pads, now and then with a lotus, floating on the water. Grass grows
 *  only at a water's edge, never out on open ground or in the water. */

/** A tuft of water grass at (x, y): a few blades fanning up from one root. */
export function tuft(k: Ink, rng: Rng, x: number, y: number, u: number): void {
  for (let b = 0; b < 5; b++) {
    const lean = between(rng, -0.6, 0.6);
    const len = between(rng, 0.008, 0.02) * u;
    k.line([
      [x + b * 0.002 * u, y],
      [x + b * 0.002 * u + lean * len * 0.5, y - len],
    ]);
  }
}

/** The bank's height at x, read off its edge. */
function heightAt(edge: readonly Pt[], x: number): number {
  for (let i = 1; i < edge.length; i++) {
    const a = edge[i - 1];
    const b = edge[i];
    if (a && b && x <= b[0]) return a[1] + ((b[1] - a[1]) * (x - a[0])) / Math.max(1e-6, b[0] - a[0]);
  }
  return edge[edge.length - 1]?.[1] ?? 0;
}

/** Stones along the edge, each a lumpy outline with one crease, set half into the bank, with
 *  tufts of grass between some of them. */
export function bankEdge(k: Ink, noise: Noise2, rng: Rng, edge: readonly Pt[], u: number): void {
  const first = edge[0]?.[0] ?? 0;
  const last = edge[edge.length - 1]?.[0] ?? 0;
  for (let x = first + rng() * 0.05 * u; x < last - 0.02 * u; ) {
    // Stones of every size, some flat and wide, some tall, leaning either way, now and then
    // two set together; never a row of the same bump.
    const big = rng() < 0.2;
    const w = (big ? between(rng, 0.06, 0.1) : between(rng, 0.015, 0.055)) * u;
    const y = heightAt(edge, x) + between(rng, 0, 0.008) * u;
    const tall = between(rng, 0.2, big ? 0.55 : 0.75) * w;
    const crest = between(rng, 0.25, 0.75);
    const seed = rng() * 40;
    const rim = sample(
      9,
      (v): Pt => [
        x + (v - 0.5) * w,
        y -
          Math.pow(Math.sin(v * Math.PI), 0.6) *
            (1 - Math.abs(v - crest) * 0.8) *
            tall *
            (0.85 + 0.3 * noise(v * 3, seed)),
      ],
    );
    k.cover([...rim, [x + w / 2, y + 0.006 * u], [x - w / 2, y + 0.006 * u]]);
    k.stroke(rim, (big ? 0.008 : 0.005) * u, swell, 0.4, seed);
    k.line(rim.slice(3, 7).map((p): Pt => [p[0] + 0.15 * w, p[1] + tall * 0.45]));
    if (rng() < 0.55) tuft(k, rng, x + w * between(rng, 0.55, 0.9), y, u);
    x += rng() < 0.25 ? w * between(rng, 0.4, 0.7) : w * between(rng, 1, 3.5) + between(rng, 0, 0.06) * u;
  }
}

/** A cluster of lily pads on the water, each one turn of the brush with its notch left open
 *  (a brush mark like the rest, never an outline), and sometimes a lotus
 *  bud on its stem. They float within `wide` either side of x and between y + y0 and y + y1
 *  (by default a strip just out from a bank at y). */
export function lilies(
  k: Ink,
  rng: Rng,
  x: number,
  y: number,
  u: number,
  wide = 0.06 * u,
  y0 = -0.03 * u,
  y1 = -0.004 * u,
): void {
  for (let n = 3 + Math.floor(rng() * 5); n > 0; n--) {
    const px = x + between(rng, -1, 1) * wide;
    const py = y + between(rng, y0, y1);
    const rx = between(rng, 0.01, 0.02) * u;
    const notch = rng() * Math.PI * 2;
    // One turn of the brush round the pad's middle, stopping short of where it began: the
    // gap is the pad's notch, and the stroke is thick enough to close the middle.
    const ry = rx * 0.34;
    const pad = sample(12, (v): Pt => {
      const a = notch + 0.3 + v * (Math.PI * 2 - 0.6);
      return [px + Math.cos(a) * rx * 0.52, py + Math.sin(a) * ry * 0.52];
    });
    k.coverOval(px, py, rx, ry);
    k.stroke(pad, ry * 1.05, (v) => 0.8 + 0.2 * Math.sin(v * Math.PI), 0.35, px);
    if (rng() < 0.3) {
      k.line([
        [px, py],
        [px + rx * 0.2, py - 0.03 * u],
      ]);
      const bx = px + rx * 0.2;
      const by = py - 0.03 * u;
      for (const sd of [-1, 1])
        k.stroke(
          [
            [bx, by + 0.004 * u],
            [bx + sd * 0.006 * u, by - 0.004 * u],
            [bx, by - 0.014 * u],
          ],
          0.004 * u,
        );
    }
  }
}

/** The far bank of a lake along y, from x0 to x1: a low, uneven strip of ground whose brushed
 *  edge separates the mountains from the water, with bushes, reeds, stones and small trees
 *  growing along it. It hides the feet of what stands behind it. */
export function farBank(k: Ink, noise: Noise2, rng: Rng, x0: number, x1: number, y: number, u: number): void {
  const edge = sample(24, (v): Pt => {
    const x = x0 - 2 + (x1 - x0 + 4) * v;
    return [x, y - (0.004 + 0.012 * Math.abs(noise((x / u) * 2.5, 55))) * u];
  });
  k.cover([...edge, [x1 + 2, y + 0.004 * u], [x0 - 2, y + 0.004 * u]]);
  k.stroke(edge.slice(0, 11), 0.006 * u, swell, 0.5, x0);
  k.stroke(edge.slice(12, 20), 0.005 * u, swell, 0.5, x0 + 1);
  k.line([
    [x0, y + 0.004 * u],
    [x1, y + 0.004 * u],
  ]);
  for (let x = x0 + rng() * 0.03 * u; x < x1; x += between(rng, 0.012, 0.06) * u) {
    const ground = heightAt(edge, x) + 0.002 * u;
    const roll = rng();
    if (roll < 0.34) bush(k, rng, x, ground, between(rng, 0.014, 0.03) * u);
    else if (roll < 0.52) tuft(k, rng, x, ground, u);
    else if (roll < 0.7) sapling(k, rng, x, ground, between(rng, 0.016, 0.034) * u);
    else if (roll < 0.8) k.dab(x, ground - 0.003 * u, between(rng, 0.006, 0.012) * u, 0.004 * u);
  }
}
