import { ISO_RIGHT, pathOf, type Mark, type Poly } from './geometry';
import { frontFace, SLAB_DEPTH } from './slab';
import { BASE, CX, FLAT, on, radiusAt, type Profile } from './turned';

/** The shadow a standing thing throws on the sheet, worked out from its own shape and the one light
 *  every card is drawn under: up and to the left, a little behind. Strokes are straight, laid across
 *  the way the shadow falls, evenly spaced, darkest where the thing stands and fading out along the
 *  shadow and toward each stroke's ends (the pen-and-ink playbook's R-INK-22 and 26).
 *
 *  A shadow is measured on the table: `t` runs the way the light throws it, `w` across that, both
 *  from the middle of the piece's foot. */

/** Which way the shadow falls (0 is right, 90 toward the viewer), and its length for each unit of height:
 *  it stays clear of the card's corner index and inside its bottom edge. */
const AIM = (66 * Math.PI) / 180;
const THROW = 0.4;
const GAP = 1.7;
const [COS, SIN] = [Math.cos(AIM), Math.sin(AIM)];

type Span = readonly [number, number];
/** What one part of a thing covers on the table: where across the shadow it lies at each `t`. */
export interface Caster {
  from: number;
  to: number;
  at: (t: number) => Span[];
}

/** A turned part: every level circle lands as the same circle, moved along by its height. */
export function castTurned(profile: Profile): Caster {
  const [lo, hi] = [profile[0]?.[0] ?? 0, profile[profile.length - 1]?.[0] ?? 0];
  const steps = Math.max(1, Math.ceil((hi - lo) / 0.5));
  const rings = Array.from({ length: steps + 1 }, (_, i) => {
    const h = lo + ((hi - lo) * i) / steps;
    return [h * THROW, radiusAt(profile, h)] as const;
  });
  return {
    from: Math.min(...rings.map(([c, r]) => c - r)),
    to: Math.max(...rings.map(([c, r]) => c + r)),
    at: (t) => {
      const half = Math.sqrt(Math.max(0, ...rings.map(([c, r]) => r * r - (t - c) * (t - c))));
      return half > 0 ? [[-half, half]] : [];
    },
  };
}

/** A flat face given as points on the sheet, each with its height above the table. */
export function castFace(points: readonly (readonly [number, number, number])[]): Caster {
  const flat = points.map(([x, y, h]) => {
    const [gx, gy] = [x - CX, (y + h - BASE) / FLAT];
    return [gx * COS + gy * SIN + h * THROW, gx * SIN - gy * COS] as const;
  });
  return {
    from: Math.min(...flat.map(([t]) => t)),
    to: Math.max(...flat.map(([t]) => t)),
    at: (t) => {
      const hits: number[] = [];
      flat.forEach(([t0, w0], i) => {
        const [t1, w1] = flat[(i + 1) % flat.length] ?? [t0, w0];
        if (t0 > t !== t1 > t) hits.push(w0 + ((w1 - w0) * (t - t0)) / (t1 - t0));
      });
      hits.sort((a, b) => a - b);
      return hits.flatMap((a, i) => (i % 2 ? [] : [[a, hits[i + 1] ?? a] as const]));
    },
  };
}

/** A slab cut from flat shapes (slab.ts), its lowest edge `lift` above the table. */
export function castSlab(
  shapes: readonly Poly[],
  cx: number,
  cy: number,
  size: number,
  thick = SLAB_DEPTH,
  lift = 0,
): Caster[] {
  const layers = Math.ceil((size * thick) / 1.2);
  const bottom = Math.max(...shapes.flat().map(([, y]) => y));
  return shapes.flatMap((shape) =>
    Array.from({ length: layers + 1 }, (_, k) => {
      const back = (size * thick * k) / layers;
      return castFace(
        frontFace(shape, cx, cy, size, thick).map(([x, y], i) => {
          const h = lift + size * (bottom - (shape[i]?.[1] ?? bottom));
          return [x + back * ISO_RIGHT[0], y + back * ISO_RIGHT[1], h] as const;
        }),
      );
    }),
  );
}

/** A point of a crown: a face standing on a rim. */
export const castPoint = (h: number, r: number, tipH: number, tipR: number, deg: number): Caster =>
  castFace([
    [...on(h, r, deg - 13), h],
    [...on(tipH, tipR, deg), tipH],
    [...on(h, r, deg + 13), h],
  ]);

function joined(spans: Span[]): Span[] {
  const out: [number, number][] = [];
  for (const [a, b] of [...spans].sort((p, q) => p[0] - q[0])) {
    const last = out[out.length - 1];
    if (last && a <= last[1] + 0.3) last[1] = Math.max(last[1], b);
    else out.push([a, b]);
  }
  return out;
}

const INK = [0.9, 0.7, 0.5, 0.35] as const;

/** One thing's shadow. `contact` is how far its foot reaches along the shadow: full ink up to there. */
export function castShadow(casters: readonly Caster[], contact: number): Mark[] {
  const from = Math.min(...casters.map((c) => c.from));
  const to = Math.max(...casters.map((c) => c.to));
  const paths = INK.map(() => '');
  const pen = (t: number, a: number, b: number, level: number): void => {
    const sheet = (w: number) => [CX + t * COS + w * SIN, BASE + FLAT * (t * SIN - w * COS)] as const;
    const i = Math.min(INK.length - 1, level);
    paths[i] += pathOf([sheet(a), sheet(b)], false);
  };
  for (let k = Math.ceil(from / GAP); k * GAP < to; k++) {
    const t = k * GAP + 0.01;
    const level = Math.floor(Math.max(0, Math.min(0.99, (t - contact) / (to - contact || 1))) * 3);
    for (const [a, b] of joined(casters.flatMap((c) => c.at(t)))) {
      if (b - a < 1.6) continue;
      const end = Math.min(2.4, (b - a) * 0.2);
      pen(t, a, a + end, level + 1);
      pen(t, a + end, b - end, level);
      pen(t, b - end, b, level + 1);
    }
  }
  return paths.flatMap((d, i): Mark[] => (d ? [{ d, role: 'hatch', ink: INK[i] }] : []));
}
