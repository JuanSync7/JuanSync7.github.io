import type { Pt } from './brush';
import { lilies, tuft } from './inkbank';
import { reeds } from './inkflora';
import { root, sample, type Ink } from './inkpath';
import type { Noise2 } from './noise';
import { between, type Rng } from './rng';

/** The near ground of an ink landscape: rocks laid with a lumpy outline and dry cun strokes,
 *  a bonsai in its shallow pot, and a pond ringed by its bank with reeds at one end. */

/** A rock `s` wide sitting on y. Returns its height at the middle, for something to stand on. */
export function rock(k: Ink, noise: Noise2, rng: Rng, x: number, y: number, s: number): number {
  const seed = between(rng, 0, 50);
  const tall = between(rng, 0.5, 0.9) * s;
  const crest = between(rng, 0.25, 0.75);
  // A lopsided crest, not a dome: the high point sits off centre and the outline is lumpy.
  const rim = sample(16, (u): Pt => {
    const hump = Math.pow(Math.sin(u * Math.PI), 0.7) * (1 - Math.abs(u - crest) * 0.9);
    return [x + (u - 0.5) * s, y - tall * Math.max(0, hump) * (0.8 + 0.35 * noise(u * 4, seed))];
  });
  k.cover([...rim, [x + 0.5 * s, y + 0.02 * s], [x - 0.5 * s, y + 0.02 * s]]);
  k.stroke(rim, 0.05 * s, undefined, 0.4, seed);
  const fold = rim.slice(4, 12).map((p): Pt => [p[0] + 0.06 * s, p[1] + (y - p[1]) * 0.45]);
  k.stroke(fold, 0.025 * s, undefined, 0.5, seed + 1);
  for (let j = 2; j < 15; j += 2) {
    const p = rim[j];
    if (!p) continue;
    const len = (y - p[1]) * (0.3 + 0.4 * Math.abs(noise(j, seed)));
    k.line([p, [p[0] + noise(j, seed + 2) * 0.06 * s, p[1] + len]]);
  }
  for (let d = 0; d < 3; d++) {
    const p = rim[3 + d * 4];
    if (p) k.dab(p[0], p[1] + 0.03 * s, 0.03 * s, 0.018 * s);
  }
  // Where the middle of the rock is, for a pot set on it.
  return y - (rim[8]?.[1] ?? y);
}

/** A low stone table `wide` across standing on flat ground at y: a slab on two blocks. Returns
 *  the height of its top, where a pot stands. */
function stoneTable(k: Ink, x: number, y: number, wide: number): number {
  const [half, tall, slab] = [wide / 2, 0.32 * wide, 0.09 * wide];
  for (const sd of [-1, 1]) {
    const leg: Pt[] = [
      [x + sd * half * 0.78, y - tall + slab],
      [x + sd * half * 0.5, y - tall + slab],
      [x + sd * half * 0.5, y],
      [x + sd * half * 0.78, y],
    ];
    k.cover(leg);
    k.line([...leg, leg[0] ?? [x, y]]);
  }
  const top: Pt[] = [
    [x - half, y - tall],
    [x + half, y - tall],
    [x + half, y - tall + slab],
    [x - half, y - tall + slab],
  ];
  k.cover(top);
  k.stroke([top[0] ?? [x, y], top[1] ?? [x, y]], 0.05 * wide, undefined, 0.2);
  k.line([...top, top[0] ?? [x, y]]);
  k.line([
    [x - half * 1.1, y + 0.01 * wide],
    [x + half * 1.1, y + 0.01 * wide],
  ]);
  return tall;
}

/** A bonsai `s` tall in a shallow pot standing on y: an S-bent trunk and cloud pads. */
function bonsai(k: Ink, rng: Rng, x: number, y: number, s: number): void {
  const rimY = y - 0.16 * s;
  const pot: Pt[] = [
    [x - 0.42 * s, rimY],
    [x + 0.42 * s, rimY],
    [x + 0.34 * s, y - 0.03 * s],
    [x - 0.34 * s, y - 0.03 * s],
  ];
  k.cover(pot);
  k.line([...pot, pot[0] ?? [x, y]]);
  k.line([
    [x - 0.44 * s, rimY - 0.02 * s],
    [x + 0.44 * s, rimY - 0.02 * s],
  ]);
  for (const f of [-0.26, 0.26])
    k.line([
      [x + f * s, y - 0.03 * s],
      [x + f * s, y],
    ]);
  const dir = rng() < 0.5 ? -1 : 1;
  const stem = sample(12, (u): Pt => [x + dir * (Math.sin(u * 5) * 0.12 + u * 0.18) * s, rimY - u * 0.78 * s]);
  k.stroke(stem, 0.13 * s, root, 0.3);
  const pads: [number, number][] = [
    [5, -1],
    [8, 1],
    [12, 0],
  ];
  for (const [at, side] of pads) {
    const p = stem[at];
    if (!p) continue;
    const c: Pt = [p[0] + side * dir * 0.28 * s, p[1] - 0.06 * s];
    k.stroke([p, c], 0.05 * s, root, 0.2);
    k.coverOval(c[0], c[1], 0.24 * s, 0.075 * s);
    for (let d = 0; d < 20; d++) {
      const v = between(rng, -1, 1);
      k.dab(c[0] + v * 0.21 * s, c[1] - (1 - v * v) * between(rng, 0, 0.07) * s, 0.03 * s, 0.014 * s, rng());
    }
    k.stroke(
      sample(6, (u) => [c[0] + (u - 0.5) * 0.46 * s, c[1] + 0.02 * s + Math.sin(u * Math.PI) * 0.01 * s]),
      0.014 * s,
    );
  }
}

/** A bonsai `s` tall on its stone table, the table's feet on flat ground at (x, y). This is
 *  the only way a bonsai is drawn, so its pot cannot float or sit on a rock (Juan, 30 November
 *  2026). Returns the height of the table's top. */
export function tableBonsai(k: Ink, rng: Rng, x: number, y: number, s: number): number {
  const lift = stoneTable(k, x, y, s);
  bonsai(k, rng, x, y - lift, s);
  return lift;
}

/** A pond `s` across, its middle at (x, y): a bank broken in two strokes, ripples, lily pads
 *  floating on it, water grass on its far rim and reeds at one end. */
export function pond(k: Ink, rng: Rng, x: number, y: number, s: number, u: number): void {
  const rx = s / 2;
  const ry = s * 0.12;
  k.coverOval(x, y, rx, ry);
  const arc = (a0: number, a1: number): Pt[] =>
    sample(14, (v) => [x + Math.cos(a0 + (a1 - a0) * v) * rx, y + Math.sin(a0 + (a1 - a0) * v) * ry]);
  k.stroke(arc(0.15, Math.PI - 0.1), 0.03 * s, undefined, 0.3);
  k.stroke(arc(Math.PI + 0.25, Math.PI * 2 - 0.3), 0.016 * s, undefined, 0.3);
  for (let j = 0; j < 3; j++) {
    const py = y + between(rng, -0.4, 0.4) * ry;
    const px = x + between(rng, -0.4, 0.2) * rx;
    k.line([
      [px, py],
      [px + between(rng, 0.1, 0.25) * s, py],
    ]);
  }
  lilies(k, rng, x - rx * 0.1, y + ry * 0.15, u, rx * 0.5, -ry * 0.35, ry * 0.35);
  // Water grass on the far rim, reeds at one end: the pond's edge, not its water.
  for (let j = 0; j < 3; j++) {
    const a = Math.PI + between(rng, 0.35, Math.PI - 0.35);
    tuft(k, rng, x + Math.cos(a) * rx, y + Math.sin(a) * ry, u);
  }
  const end = rng() < 0.5 ? -1 : 1;
  reeds(k, rng, x + end * rx * 0.85, y + ry * 0.2, s * 0.35);
}
