import type { Pt } from './brush';
import { sample, type Ink } from './inkpath';
import { between, type Rng } from './rng';

/** Water in ink: mostly bare paper, said with a few ripple lines that lengthen as they come
 *  near; a sampan with its crew; the shadow of a fish under the surface. */

export type BoatKind = 'fisherman' | 'boatman' | 'sampan';

/** Ripple lines across [x0, x1] between two heights, longer toward the viewer. */
export function ripples(k: Ink, rng: Rng, x0: number, x1: number, y0: number, y1: number, n: number, u: number): void {
  for (let i = 0; i < n; i++) {
    const d = Math.pow(rng(), 0.7);
    const y = y0 + (y1 - y0) * d;
    const x = between(rng, x0, x1);
    const len = (0.015 + 0.06 * d) * u * between(rng, 0.6, 1.4);
    k.line([
      [x, y],
      [x + len * 0.5, y - 0.002 * u],
      [x + len, y],
    ]);
  }
}

/** A person `tall` high with seat or feet at (x, y), facing `dir`, laid down in the same hand
 *  as the rest of the painting: the robe is one bowed brush stroke, heavy at the hem and lifting
 *  off at the neck; the head a touch of the brush; the hat two short strokes pressed at the
 *  point and drawn out to the brim, which sits down over the head. Every edge wobbles as a brush does, so nothing is a clean
 *  shape. A seated figure is the same, shorter. Returns where the hands are. */
function figure(k: Ink, x: number, y: number, tall: number, dir: number, seated: boolean): Pt {
  const body = (seated ? 0.42 : 0.72) * tall;
  const neck: Pt = [x + dir * 0.08 * tall, y - body];
  const robe: Pt[] = sample(6, (v) => [x + dir * (0.08 * v - Math.sin(v * Math.PI) * 0.05) * tall, y - body * v]);
  k.stroke(robe, (seated ? 0.4 : 0.3) * tall, (v) => 1 - 0.6 * v, 0.4, x);
  const head: Pt = [neck[0] + dir * 0.01 * tall, neck[1] - 0.06 * tall];
  k.dab(head[0], head[1], 0.065 * tall, 0.06 * tall, dir * 0.4);
  // The hat sits down on the head: its brim crosses the middle of the head, so they touch.
  const point: Pt = [head[0], head[1] - 0.15 * tall];
  for (const sd of [-1, 1])
    k.stroke(
      [
        point,
        [point[0] + sd * 0.1 * tall, point[1] + 0.07 * tall],
        [point[0] + sd * 0.23 * tall, point[1] + 0.15 * tall],
      ],
      0.1 * tall,
      (v) => 1 - 0.4 * v,
      0.3,
      x + sd,
    );
  return [neck[0] + dir * 0.1 * tall, neck[1] + 0.2 * tall];
}

/** A sampan: a crescent hull, and a fisherman with his rod, a boatman with his pole, or a
 *  hooded cabin. `s` is the hull's length, `(x, y)` its middle on the water. */
export function boat(k: Ink, kind: BoatKind, x: number, y: number, s: number): void {
  const ends = (u: number): number => Math.pow(Math.abs(2 * u - 1), 3);
  const top = sample(14, (u) => [x + (u - 0.5) * s, y - 0.05 * s - 0.09 * s * ends(u)]);
  const keel = sample(14, (u) => [x + (u - 0.5) * s * 0.92, y + 0.03 * s * Math.sin(u * Math.PI) - 0.07 * s * ends(u)]);
  k.cover([...top, ...[...keel].reverse()]);
  k.stroke(top, 0.04 * s, undefined, 0.2);
  k.line(keel);
  if (kind === 'sampan') {
    const hood = sample(10, (u) => [
      x - 0.05 * s + (u - 0.5) * 0.36 * s,
      y - 0.06 * s - Math.sin(u * Math.PI) * 0.17 * s,
    ]);
    k.cover(hood);
    k.stroke(hood, 0.035 * s, undefined, 0.2);
    for (let j = 1; j < 4; j++) {
      const p = hood[j * 2 + 1];
      if (p) k.line([p, [p[0], y - 0.06 * s]]);
    }
    figure(k, x + 0.3 * s, y - 0.06 * s, 0.3 * s, 1, true);
  } else if (kind === 'fisherman') {
    const hand = figure(k, x - 0.12 * s, y - 0.06 * s, 0.34 * s, 1, true);
    const tip: Pt = [x + 0.85 * s, y - 0.4 * s];
    k.line(sample(8, (u) => [hand[0] + (tip[0] - hand[0]) * u, hand[1] + (tip[1] - hand[1]) * Math.pow(u, 0.6)]));
    k.line([tip, [tip[0] + 0.01 * s, y + 0.03 * s]]);
    k.line([
      [tip[0] - 0.04 * s, y + 0.035 * s],
      [tip[0] + 0.06 * s, y + 0.035 * s],
    ]);
  } else {
    const hand = figure(k, x + 0.28 * s, y - 0.06 * s, 0.36 * s, -1, false);
    k.line([
      [hand[0] + 0.06 * s, hand[1] - 0.24 * s],
      [hand[0] - 0.12 * s, y + 0.07 * s],
    ]);
  }
  k.line([
    [x - 0.3 * s, y + 0.06 * s],
    [x + 0.1 * s, y + 0.06 * s],
  ]);
  k.line([
    [x - 0.1 * s, y + 0.1 * s],
    [x + 0.3 * s, y + 0.1 * s],
  ]);
}

/** A fish under the water, seen only as its shadow: a soft long shape, thinner toward the
 *  tail, with no outline. `s` is its length and `dir` the way it heads. */
export function fishShadow(k: Ink, x: number, y: number, s: number, dir: number): void {
  k.dab(x + dir * 0.12 * s, y, 0.34 * s, 0.085 * s);
  k.dab(x - dir * 0.25 * s, y, 0.26 * s, 0.045 * s);
}
