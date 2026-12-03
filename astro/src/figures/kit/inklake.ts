import { farBank } from './inkbank';
import { chunkRng, type InkJourney, type InkWorld } from './inkland';
import { Ink, type Mark } from './inkpath';
import { boat, fishShadow, ripples } from './inkwater';
import type { Noise2 } from './noise';
import { between, pick } from './rng';

/** The lake of an ink landscape: its far bank under the mountains, where the reflection
 *  begins, and the water itself with its ripples, boats and the shadows of fish. */

/** The far bank: a low strip of ground with bushes, reeds, stones and small trees along it. */
export function farBankChunk(w: InkWorld, noise: Noise2, base: number): (i: number) => Mark[] {
  const span = 0.7 * w.u;
  return (i) => {
    const k = new Ink(noise);
    farBank(k, noise, chunkRng(base, 8, i), i * span, (i + 1) * span, w.water + 0.012 * w.u, w.u);
    return [k.done(null, 0.6, 0, 0, 0)];
  };
}

/** The water: ripples, now and then a boat, and fish seen as shadows with rings above them. */
export function waterChunk(j: InkJourney, noise: Noise2, base: number, speed: number): (i: number) => Mark[] {
  const span = j.u;
  return (i) => {
    const w = j.at((i * span) / speed);
    const rng = chunkRng(base, 3, i);
    const k = new Ink(noise);
    const x0 = i * span;
    ripples(k, rng, x0, x0 + span, w.water + 0.03 * w.u, w.shore, 18, w.u);
    const out = [k.done(null, 0.3, 0, 0, 0)];
    if (rng() < w.odds.boat) {
      const d = between(rng, 0.25, 0.85);
      const y = w.water + (w.shore - w.water) * d;
      const x = x0 + between(rng, 0.2, 0.8) * span;
      const s = (0.12 + 0.1 * d) * w.u;
      const b = new Ink(noise);
      const kind = pick(rng, w.boats);
      boat(b, kind, x, y, s);
      out.push(b.done(kind, 0.7, x, y - 0.1 * s, s * 0.7, rng() * 6));
    }
    // A fish is a soft shadow drifting side to side (the mark's `swim`), given away by the
    // rings it sends across the surface above it.
    for (let n = rng() < 0.7 ? 1 + Math.floor(rng() * 2) : 0; n > 0; n--) {
      const y = w.water + (w.shore - w.water) * between(rng, 0.35, 0.92);
      const x = x0 + between(rng, 0.1, 0.9) * span;
      const s = between(rng, 0.04, 0.065) * w.u;
      const f = new Ink(noise);
      fishShadow(f, x, y, s, rng() < 0.5 ? -1 : 1);
      const m = f.done('fish', 0.17, x, y - 0.3 * s, 0.04 * w.u, rng() * 6);
      [m.swim, m.rings] = [between(rng, 0.015, 0.04) * w.u, between(rng, 0.9, 1.5) * s];
      out.push(m);
    }
    return out;
  };
}
