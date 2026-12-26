/** The random source. Every function that needs chance takes one, so a game replays from its seed. */
export type Rng = () => number;

/** A seeded source that can say where it stands, so a room can store its dice and throw on from there. */
export type Seeded = Rng & { state(): number };

/**
 * A seeded source (mulberry32). `state()` is the seed that gives the rest of this source's throws:
 * `seeded(r.state())` throws what `r` would throw next.
 */
export function seeded(seed: number): Seeded {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return Object.assign(next, { state: () => a });
}

export function int(rng: Rng, n: number): number {
  return Math.floor(rng() * n);
}

export function between(rng: Rng, lo: number, hi: number): number {
  return lo + rng() * (hi - lo);
}

export function pick<T>(rng: Rng, xs: readonly T[]): T {
  const x = xs[int(rng, xs.length)];
  if (x === undefined) throw new Error("pick: the list is empty");
  return x;
}

export function shuffled<T>(rng: Rng, xs: readonly T[]): T[] {
  const out = [...xs];
  for (let i = out.length - 1; i > 0; i--) {
    const j = int(rng, i + 1);
    const a = out[i] as T;
    out[i] = out[j] as T;
    out[j] = a;
  }
  return out;
}

/** Picks one key by its weight. Keys with no weight are never picked. */
export function weighted<K extends string>(rng: Rng, weights: ReadonlyArray<readonly [K, number]>): K | null {
  const total = weights.reduce((s, [, w]) => s + w, 0);
  if (total <= 0) return null;
  let r = rng() * total;
  for (const [k, w] of weights) {
    r -= w;
    if (r < 0) return k;
  }
  return weights[weights.length - 1]?.[0] ?? null;
}
