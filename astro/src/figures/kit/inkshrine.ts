import type { Pt } from './brush';
import { hall, ledge, pagoda } from './inkbuild';
import { bush, pine, sapling } from './inkflora';
import type { InkWorld } from './inkland';
import { Ink, type Mark } from './inkpath';
import type { Noise2 } from './noise';
import { between, type Rng } from './rng';

/** Where a temple or pagoda stands in an ink landscape: on a terrace cut into a mountain face
 *  under its ridge, at the mountain's foot by the water, or on the near bank. Wherever it is,
 *  it is grown into its place: a rock ledge under it, a grove behind it, bushes at its walls. */

interface Plan {
  tower: boolean;
  s: number;
  tiers: number;
  tall: number;
  half: number;
}

/** Decides the building and measures it. */
function plan(noise: Noise2, rng: Rng, w: InkWorld): Plan {
  const tower = rng() < w.odds.pagoda;
  const s = (tower ? between(rng, 0.045, 0.06) : between(rng, 0.09, 0.12)) * w.u;
  const tiers = tower ? 5 + Math.floor(rng() * 3) : rng() < 0.5 ? 1 : 2;
  const tall = (tower ? pagoda : hall)(new Ink(noise), 0, 0, s, tiers);
  return { tower, s, tiers, tall, half: s * (tower ? 0.8 : 1) };
}

/** How far from a building's middle a tree `size` tall must stand so that none of it comes in
 *  front of the building: clear of its half-width by the tree's own reach. */
export const standClear = (half: number, size: number): number => half + 0.65 * size;

/** Builds it at (x, foot), grown into its place: the rock ledge, the building, then a bush and
 *  perhaps a pine on each side. Everything that grows stands clear of the building (`standClear`),
 *  so nothing is in front of it (Juan, 30 November 2026). */
function raise(noise: Noise2, rng: Rng, w: InkWorld, p: Plan, x: number, foot: number): Mark {
  const b = new Ink(noise);
  ledge(b, noise, rng, x, foot, p.half * 1.9, w.u);
  (p.tower ? pagoda : hall)(b, x, foot, p.s, p.tiers);
  for (const sd of [-1, 1]) {
    const low = between(rng, 0.014, 0.022) * w.u;
    bush(b, rng, x + sd * (standClear(p.half, low) + between(rng, 0, 0.006) * w.u), foot + 0.004 * w.u, low);
    if (rng() < 0.75) {
      const size = between(rng, 0.025, 0.045) * w.u;
      const out = standClear(p.half, size) + 0.03 * w.u + between(rng, 0, 0.02) * w.u;
      (rng() < 0.5 ? pine : sapling)(b, rng, x + sd * out, foot + 0.006 * w.u, size);
    }
  }
  return b.done(p.tower ? 'pagoda' : 'temple', 0.6, x, foot - p.tall / 2, Math.max(p.half, p.tall) * 0.7);
}

/** A temple for a mountain whose ridge is `top` and foot is `base`, or null when none fits.
 *  On the face, the whole building sits below the lowest point of the ridge above it, so the
 *  mountain rises behind its roof, and of a few spots tried the highest that fits wins, which
 *  tucks it under a peak or a saddle. At the foot it stands just above the water. */
export function mountainTemple(noise: Noise2, rng: Rng, w: InkWorld, top: readonly Pt[], base: number): Mark | null {
  const p = plan(noise, rng, w);
  const at = (): Pt => top[Math.floor(between(rng, 0.15, 0.85) * top.length)] ?? [0, 0];
  if (rng() < 0.35) return raise(noise, rng, w, p, at()[0], base - between(rng, 0.006, 0.02) * w.u);
  let best: Pt | null = null;
  for (let tries = 0; tries < 8; tries++) {
    const q = at();
    const low = top.filter((r) => Math.abs(r[0] - q[0]) < p.half * 1.2).reduce((m, r) => Math.max(m, r[1]), q[1]);
    const foot = low + p.tall + 0.02 * w.u;
    if (foot < base - 0.07 * w.u && (!best || foot < best[1])) best = [q[0], foot];
  }
  return best ? raise(noise, rng, w, p, best[0], best[1] + between(rng, 0, 0.03) * w.u) : null;
}
