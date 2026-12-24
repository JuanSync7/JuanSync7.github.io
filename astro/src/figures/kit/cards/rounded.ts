import { pathOf, type Mark, type Pt } from './geometry';
import { arc, BASE, CX, FLAT, on, radiusAt, type Profile } from './turned';

/** The rounded head of a turned piece (a pawn's ball, a bishop's mitre). `turned` joins each
 *  height's left and right edge, which is right for a stem but cuts the shoulder off a head: seen
 *  from above, a head's outline is where its surface turns away, not its widest points. */

/** How tall a ball's half is for its radius, so that its outline comes out a true circle. */
const TALL = Math.sqrt(1 - FLAT * FLAT);

/** The slope of the profile (radius over height) at a height. */
function slopeAt(profile: Profile, h: number): number {
  const e = 0.4;
  const [lo, hi] = [profile[0]?.[0] ?? 0, profile[profile.length - 1]?.[0] ?? 0];
  const [a, b] = [Math.max(lo, h - e), Math.min(hi, h + e)];
  return (radiusAt(profile, b) - radiusAt(profile, a)) / (b - a || 1);
}

const deg = (sin: number): number => (Math.asin(sin) * 180) / Math.PI;

/** A ball's profile, resting on a height; sizes are the card's. */
export function ballProfile(foot: number, r: number): Profile {
  return Array.from({ length: 41 }, (_, i) => {
    const t = (i / 40 - 0.5) * Math.PI;
    return [foot + r * TALL * (1 + Math.sin(t)), r * Math.cos(t)] as const;
  });
}

/** A head: its true outline, and the pen strokes that bend round its shaded side, each stopping
 *  where the surface turns out of sight. Shaded as `turned` shades: close and far round when dark. */
export function rounded(profile: Profile, accent: boolean): Mark[] {
  const [lo, hi] = [profile[0]?.[0] ?? 0, profile[profile.length - 1]?.[0] ?? 0];
  const [right, left]: [Pt[], Pt[]] = [[], []];
  const STEPS = 400;
  let last: Pt | undefined;
  for (let i = 0; i <= STEPS; i++) {
    const h = lo + ((hi - lo) * i) / STEPS;
    const r = radiusAt(profile, h);
    const sin = FLAT * slopeAt(profile, h);
    if (Math.abs(sin) >= 1) continue;
    const at = on(h, r, deg(sin));
    if (last && Math.hypot(at[0] - last[0], at[1] - last[1]) < 0.6) continue;
    last = at;
    right.push(at);
    left.push(on(h, r, 180 - deg(sin)));
  }
  const turn = Math.max(0, deg(Math.max(-1, Math.min(1, FLAT * slopeAt(profile, lo)))));
  const base = radiusAt(profile, lo);
  const foot = base > 0.5 ? arc(lo, base, 180 - turn, turn) : [];
  const marks: Mark[] = [{ d: pathOf([...right, ...left.reverse(), ...foot]), role: 'line', accent }];
  const [step, reach] = accent ? [2.6, 62] : [1.25, 118];
  for (let h = lo + 0.8; h < hi; h += step) {
    const sin = FLAT * slopeAt(profile, h);
    if (sin >= 1) continue;
    const from = Math.max(8, sin > -1 ? deg(sin) + 4 : 8);
    const to = Math.min(reach, 176 - (sin > 0 ? deg(sin) : 0));
    if (to - from > 8)
      marks.push({ d: pathOf(arc(h, radiusAt(profile, h), from, to, 8), false), role: 'hatch', accent });
  }
  return marks;
}

/** A saw cut into a head from its right side, `rise` up for each unit across: its dark inside, and
 *  the lit floor of the cut that a view from above sees. It opens where the head's outline turns. */
export function sawCut(profile: Profile, at: number, rise: number, gap: number, accent: boolean): Mark[] {
  const hi = profile[profile.length - 1]?.[0] ?? 0;
  const edge = (base: number, inset: number): Pt[] => {
    const pts: Pt[] = [];
    for (let a = -60; a <= 100; a += 4) {
      const across = Math.cos((a * Math.PI) / 180) * inset;
      let h = base;
      for (let k = 0; k < 30; k++) h = Math.min(hi, (h + base + rise * radiusAt(profile, h) * across) / 2);
      const seen = Math.sin((a * Math.PI) / 180) >= FLAT * slopeAt(profile, h);
      if (seen) pts.push(on(h, radiusAt(profile, h) * inset, a));
    }
    return pts;
  };
  const [low, high, floor] = [edge(at, 1), edge(at + gap, 1), edge(at, 0.6)];
  return [
    { d: pathOf([...low, ...high.reverse()]), role: 'solid', accent },
    { d: pathOf([...low, ...floor.reverse()]), role: 'wall', accent },
  ];
}

/** A flat disc round a stem, such as a collar: drawn after the stem, so it covers what passes
 *  behind its front edge and shows its top. */
export function disc(foot: number, top: number, r: number, accent: boolean): Mark[] {
  const [step, reach] = accent ? [2.6, 62] : [1.25, 118];
  const marks: Mark[] = [{ d: pathOf([...arc(foot, r, 0, 180), ...arc(top, r, 180, 360)]), role: 'line', accent }];
  for (let h = foot + 0.8; h < top; h += step)
    marks.push({ d: pathOf(arc(h, r, 8, reach, 8), false), role: 'hatch', accent });
  marks.push({ d: pathOf(arc(top, r, 0, 180), false), role: 'frame', accent });
  return marks;
}

/** A point on the piece's axis, at the card's size. */
export const onAxis = (h: number): Pt => [CX, BASE - h];
