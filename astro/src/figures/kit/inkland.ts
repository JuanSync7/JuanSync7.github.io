import type { Pt } from './brush';
import { leafy, pine, reeds, willow } from './inkflora';
import { pond, rock, tableBonsai } from './inkgarden';
import { Ink, swell, type Mark } from './inkpath';
import { restHouse, shrine } from './inkrest';
import { bankEdge, lilies } from './inkbank';
import { standingCrane } from './inkbird';
import { groundCover } from './inkground';
import { boat, type BoatKind } from './inkwater';
import type { Noise2 } from './noise';
import { between, mulberry32, pick, type Rng } from './rng';

/** An ink landscape that never ends: strips (sky, ranges, fog, the lake, the near bank) cut
 *  into numbered chunks. The ranges are built in `inkrange.ts`, the air in `inksky.ts`, the
 *  lake in `inklake.ts` and the near bank here. A chunk is built from its own seeded stream
 *  the first time it scrolls in, so chunk 40 is the same picture whenever it comes round, and
 *  nothing is built until it is needed. */

export type TreeKind = 'pine' | 'leafy' | 'willow';

export interface InkWorld {
  /** The frame's height in pixels: every size below is a share of it. */
  u: number;
  bottom: number;
  /** Where the water starts under the ranges, and where the near bank begins. */
  water: number;
  shore: number;
  /** Height and sharpness of the near ranges. */
  rise: number;
  peak: number;
  odds: { temple: number; pagoda: number; stream: number; boat: number; bonsai: number; pond: number };
  trees: readonly TreeKind[];
  boats: readonly BoatKind[];
}

/** The world along the journey: `at(x)` is the place where the scroll has gone `x` pixels
 *  (kit/inkplace.ts). A chunk asks with its own place in the scroll, so every strip agrees. */
export interface InkJourney {
  u: number;
  at: (x: number) => InkWorld;
}

/** One strip: chunks `span` px wide, built on demand and dropped once far behind. */
export class Strip {
  private readonly cache = new Map<number, Mark[]>();

  constructor(
    readonly span: number,
    /** Share of the scroll this strip moves: far is slow, near is fast. */
    readonly speed: number,
    private readonly build: (i: number) => Mark[],
  ) {}

  /** Marks that can show when the strip has moved `off` px, in draw order. */
  marks(off: number, w: number): Mark[] {
    const first = Math.floor(off / this.span) - 2;
    const last = Math.floor((off + w) / this.span) + 1;
    for (const key of this.cache.keys()) if (key < first - 2) this.cache.delete(key);
    const out: Mark[] = [];
    for (let i = first; i <= last; i++) {
      let got = this.cache.get(i);
      if (!got) {
        got = this.build(i);
        this.cache.set(i, got);
      }
      for (const m of got) if (m.x1 - off > -4 && m.x0 - off < w + 4) out.push(m);
    }
    return out;
  }
}

export const chunkRng = (base: number, salt: number, i: number): Rng =>
  mulberry32(base ^ Math.imul(i + 7919 * salt, 0x9e3779b1));

/** The near bank: its edge, then trees, rocks, a bonsai, a pond or reeds, and plants on the
 *  flat ground in front. */
export function shoreChunk(j: InkJourney, noise: Noise2, base: number, speed: number): (i: number) => Mark[] {
  const span = 0.9 * j.u;
  const bank = (x: number): number => j.at(0).shore + noise(x / j.u, 77) * 0.02 * j.u;
  return (i) => {
    const w = j.at((i * span) / speed);
    const rng = chunkRng(base, 4, i);
    const x0 = i * span;
    const k = new Ink(noise);
    const edge = Array.from({ length: 13 }, (_, j): Pt => [x0 - 2 + ((span + 4) * j) / 12, bank(x0 + (span * j) / 12)]);
    k.cover([...edge, [x0 + span + 2, w.bottom], [x0 - 2, w.bottom]]);
    k.stroke(edge.slice(0, 8), 0.012 * w.u, swell, 0.5, i);
    k.stroke(edge.slice(9), 0.008 * w.u, swell, 0.5, i + 3);
    bankEdge(k, noise, rng, edge, w.u);
    const out = [k.done(null, 0.6, 0, 0, 0)];
    if (rng() < 0.55) {
      const lx = x0 + between(rng, 0.1, 0.9) * span;
      const l = new Ink(noise);
      lilies(l, rng, lx, bank(lx) - 0.004 * w.u, w.u);
      out.push(l.done('lilies', 0.6, lx, bank(lx) - 0.02 * w.u, 0.05 * w.u));
    }
    if (rng() < 0.3) {
      // A boat moored by the bank, its fisherman casting out over the water.
      const bx = x0 + between(rng, 0.15, 0.7) * span;
      const s = between(rng, 0.11, 0.14) * w.u;
      const b = new Ink(noise);
      boat(b, 'fisherman', bx, bank(bx) - 0.028 * w.u, s);
      out.push(b.done('fisherman', 0.7, bx, bank(bx) - 0.05 * w.u, s * 0.7, rng() * 6));
    }
    if (rng() < 0.05) {
      // Very occasionally a great rest house stands on the bank, far larger than anything by it.
      const [x, s] = [x0 + between(rng, 0.3, 0.7) * span, between(rng, 0.3, 0.4) * w.u];
      const h = new Ink(noise);
      const tall = restHouse(h, x, bank(x) + 0.008 * w.u, s);
      out.push(h.done('rest house', 0.75, x, bank(x) - tall / 2, s * 0.5));
    }
    // Things land where they land: a random count at random places, not one per slot.
    const xs = Array.from({ length: Math.floor(rng() * 4) }, () => x0 + between(rng, 0.04, 0.96) * span).sort(
      (a, b) => a - b,
    );
    const taken: [number, number, number][] = [];
    for (const x of xs) {
      const y = bank(x) + 0.008 * w.u;
      const t = new Ink(noise);
      const roll = rng();
      let kind: string;
      let cy = y;
      let r = 0.06 * w.u;
      if (roll < w.odds.temple * 0.1) {
        // A small wayside shrine, sized for the near bank (a pagoda here read as a toy).
        const s = between(rng, 0.09, 0.12) * w.u;
        const tall = shrine(t, x, y, s);
        out.push(t.done('shrine', 0.75, x, y - tall / 2, s * 0.7));
        continue;
      } else if (roll > 0.92) {
        // A crane standing in the shallows just out from the bank.
        const s = between(rng, 0.08, 0.11) * w.u;
        const cy = bank(x) - 0.008 * w.u;
        standingCrane(t, rng, x, cy, s, rng() < 0.5 ? -1 : 1);
        out.push(t.done('crane', 0.75, x, cy - s * 0.6, s * 0.5));
        continue;
      } else if (roll < w.odds.pond) {
        const py = between(rng, y + 0.06 * w.u, w.bottom - 0.035 * w.u);
        const wide = between(rng, 0.16, 0.28) * w.u;
        pond(t, rng, x, py, wide, w.u);
        [kind, cy] = ['pond', py];
        taken.push([x, py, wide * 0.6]);
      } else if (roll < w.odds.pond + w.odds.bonsai) {
        // On a stone table set on the flat ground, in from the water's edge: never on a rock.
        const ty = y + between(rng, 0.03, 0.06) * w.u;
        const lift = tableBonsai(t, rng, x, ty, 0.085 * w.u);
        [kind, cy] = ['bonsai', ty - lift - 0.04 * w.u];
        taken.push([x, ty, 0.07 * w.u]);
      } else if (roll < w.odds.pond + w.odds.bonsai + 0.45) {
        // A grove of one to three, each its own kind, size and lean; now and then one tall tree.
        kind = pick(rng, w.trees);
        let tallest = 0;
        for (let g = 1 + Math.floor(rng() * rng() * 3); g > 0; g--) {
          const s = (rng() < 0.12 ? between(rng, 0.2, 0.28) : between(rng, 0.06, 0.17)) * w.u;
          const gx = x + between(rng, -0.07, 0.07) * w.u;
          const sort = g === 1 ? kind : pick(rng, w.trees);
          (sort === 'pine' ? pine : sort === 'willow' ? willow : leafy)(t, rng, gx, bank(gx) + 0.008 * w.u, s);
          tallest = Math.max(tallest, s);
        }
        [cy, r] = [y - tallest * 0.6, Math.max(tallest * 0.4, 0.05 * w.u)];
      } else if (roll < 0.88) {
        rock(t, noise, rng, x, y, between(rng, 0.06, 0.14) * w.u);
        kind = 'rock';
      } else {
        reeds(t, rng, x, y, between(rng, 0.05, 0.08) * w.u);
        kind = 'reeds';
      }
      out.push(t.done(kind, 0.75, x, cy, r));
    }
    // The flat ground in front: plants scattered over it, clear of the ponds and the table,
    // some rooted just under the frame so they lean in from its bottom edge.
    const spots: Pt[] = [];
    for (let n = 8 + Math.floor(rng() * 7); n > 0; n--) {
      const x = x0 + rng() * span;
      const y = between(rng, bank(x) + 0.035 * w.u, w.bottom + 0.012 * w.u);
      if (!taken.some(([tx, ty, tr]) => Math.abs(x - tx) < tr && Math.abs(y - ty) < 0.05 * w.u)) spots.push([x, y]);
    }
    const g = new Ink(noise);
    groundCover(g, rng, spots, w.shore, w.bottom, w.u);
    out.push(g.done('flowers', 0.7, x0 + span / 2, (w.shore + w.bottom) / 2, 0.06 * w.u));
    return out;
  };
}
