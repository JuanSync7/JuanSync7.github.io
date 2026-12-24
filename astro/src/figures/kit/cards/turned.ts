import { pathOf, type Mark, type Poly, type Pt } from './geometry';

/** Chess pieces turned on a lathe, drawn in isometric view on a card's sheet. */

/** How flat a level circle looks in an isometric view. */
export const FLAT = Math.tan(Math.PI / 6);
export const CX = 52;
export const BASE = 112;
/** The pieces are drawn at this size on the card. */
export const S = 1.2;

/** A turned piece's outline: its radius at each height above the table. */
export type Profile = readonly (readonly [number, number])[];

export const sized = (p: Profile): Profile => p.map(([h, r]) => [h * S, r * S] as const);

/** The foot every piece stands on. */
export const FOOT: Profile = [
  [0, 17],
  [3, 17],
  [5, 13.5],
  [8, 12],
  [10, 9],
];

export function radiusAt(profile: Profile, h: number): number {
  for (let i = 0; i + 1 < profile.length; i++) {
    const a = profile[i];
    const b = profile[i + 1];
    if (a && b && h >= a[0] && h <= b[0]) return a[1] + ((b[1] - a[1]) * (h - a[0])) / (b[0] - a[0] || 1);
  }
  return profile[profile.length - 1]?.[1] ?? 0;
}

/** A point on a level circle at a height: 0 degrees is its right edge, 90 the edge nearest you. */
export function on(h: number, r: number, deg: number): Pt {
  const t = (deg * Math.PI) / 180;
  return [CX + r * Math.cos(t), BASE - h + r * FLAT * Math.sin(t)];
}

export function arc(h: number, r: number, from: number, to: number, steps = 14): Pt[] {
  return Array.from({ length: steps + 1 }, (_, i) => on(h, r, from + ((to - from) * i) / steps));
}

/** A small ball, such as a pearl or a finial. */
export function ball(at: Pt, r: number, accent: boolean): Mark {
  const ring: Poly = Array.from({ length: 12 }, (_, i) => {
    const t = (i / 12) * Math.PI * 2;
    return [at[0] + r * Math.cos(t), at[1] + r * Math.sin(t)] as const;
  });
  return { d: pathOf(ring), role: 'line', accent };
}

/** A turned piece: its outline, the front edge of every collar, and pen strokes that bend round
 *  its shaded side. A profile may start above the table, for a part standing on a collar. A dark piece is shaded close and far round, a light one sparsely. `rims` are
 *  heights already at the card's size. */
export function turned(profile: Profile, rims: readonly number[], accent: boolean): Mark[] {
  const top = profile[profile.length - 1] ?? [0, 0];
  const foot = profile[0]?.[0] ?? 0;
  const right: Pt[] = profile.map(([h, r]) => [CX + r, BASE - h] as const);
  const left: Pt[] = profile.map(([h, r]) => [CX - r, BASE - h] as const).reverse();
  const outline: Poly = [...right, ...left, ...arc(foot, profile[0]?.[1] ?? 0, 180, 0)];
  const marks: Mark[] = [{ d: pathOf(outline), role: 'line', accent }];
  const [step, reach] = accent ? [2.6, 62] : [1.25, 118];
  for (let h = foot + 0.8; h < top[0]; h += step)
    marks.push({ d: pathOf(arc(h, radiusAt(profile, h), 8, reach, 8), false), role: 'hatch', accent });
  for (const h of rims) marks.push({ d: pathOf(arc(h, radiusAt(profile, h), 0, 180), false), role: 'frame', accent });
  marks.push({ d: pathOf(arc(top[0], top[1], 0, 360, 28)), role: 'line', accent });
  return marks;
}
