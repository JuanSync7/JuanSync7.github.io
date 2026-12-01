// The ink landscape's journey and sky (Juan, 1 December 2026): the kind of place drifts with
// the scroll instead of being fixed by the seed, and the sun and moon rise and set over it.
// Part of `npm run figures:ink:selftest`.
import { skyBody } from '../../src/figures/kit/inkheaven';
import type { InkWorld } from '../../src/figures/kit/inkland';
import { journey, SHORE, WATER } from '../../src/figures/kit/inkplace';
import { noise2 } from '../../src/figures/kit/noise';
import { mulberry32 } from '../../src/figures/kit/rng';

const U = 320;
/** One near mountain's stretch of the scroll: its chunk's width over its strip's speed. */
const STEP = (0.6 * U) / 0.028;
/** What drifts, each with the range it should travel. */
const DRIFTS: [string, (w: InkWorld) => number, number, number][] = [
  ['mountain height', (w) => w.rise, 0.6, 1.1],
  ['sharpness', (w) => w.peak, 0.45, 1],
  ['temples', (w) => w.odds.temple, 0.4, 0.85],
  ['pagodas', (w) => w.odds.pagoda, 0.2, 0.7],
  ['rivers', (w) => w.odds.stream, 0.15, 0.65],
  ['boats', (w) => w.odds.boat, 0.4, 0.8],
  ['pines', (w) => w.trees.filter((t) => t === 'pine').length / w.trees.length, 0.15, 0.6],
  ['fishermen', (w) => w.boats.filter((b) => b === 'fisherman').length / w.boats.length, 0.25, 0.6],
];

/** What is wrong with a journey sampled mountain by mountain: an empty list passes. */
function issues(at: (x: number) => InkWorld, n: number): string[] {
  const places = Array.from({ length: n }, (_, i) => at(i * STEP));
  const out: string[] = [];
  if (places.some((w) => w.water !== WATER * U || w.shore !== SHORE * U)) out.push('the water lines move');
  if (places.some((w) => Object.values(w.odds).some((o) => o < 0 || o > 1) || w.odds.pond + w.odds.bonsai > 0.5))
    out.push('odds out of range');
  if (places.some((w) => !w.trees.length || !w.boats.length)) out.push('an empty tree or boat list');
  for (const [name, read, lo, hi] of DRIFTS) {
    const xs = places.map(read);
    const span = hi - lo;
    if (Math.min(...xs) > lo + 0.2 * span || Math.max(...xs) < hi - 0.2 * span)
      out.push(`${name} never reaches both ends`);
    if (xs.some((x, i) => i > 0 && Math.abs(x - (xs[i - 1] ?? x)) > 0.5 * span))
      out.push(`${name} jumps between neighbours`);
  }
  return out;
}

export function journeyChecks(): [boolean, string][] {
  const out: [boolean, string][] = [];
  for (const seed of [7, 42, 2026]) {
    const got = issues(journey(noise2(mulberry32(seed)), U).at, 1500);
    out.push([
      got.length === 0,
      `seed ${seed}: the place drifts through its whole range without a jump (${got.join('; ') || 'ok'})`,
    ]);
  }
  const real = journey(noise2(mulberry32(7)), U);
  const fixed = issues(() => real.at(0), 1500);
  out.push([
    fixed.some((m) => m.includes('never reaches')),
    'catches a place fixed for the whole scroll (the old way)',
  ]);
  const dice = mulberry32(3);
  const jumpy = issues((x) => ({ ...real.at(x), rise: 0.6 + 0.5 * dice() }), 1500);
  out.push([jumpy.some((m) => m.includes('jumps')), 'catches a place rolled afresh for every mountain']);
  // The sky: the sun and the moon each rise from wholly under the waterline and set under it.
  const [w, h, line] = [640, 320, 214];
  const under = [0, 0.4999, 0.5, 0.9999].every((d) => {
    const b = skyBody(d, w, h, line);
    return b.y - b.r >= line;
  });
  const high = [0.25, 0.75].every((d) => skyBody(d, w, h, line).y < 0.3 * line);
  out.push([under && high, 'the sun and moon rise from under the waterline, climb high and set under it']);
  const shapes = new Set(Array.from({ length: 7 }, (_, n) => skyBody(n + 0.75, w, h, line).shape));
  out.push([
    shapes.size === 7 && [...shapes].every((f) => f === 0.5 || (f > 0.05 && f < 0.95 && Math.abs(f - 0.5) > 0.29)),
    'the moon takes seven shapes over seven nights, each a clear crescent or the full moon',
  ]);
  out.push([
    !skyBody(3.2, w, h, line).night && skyBody(3.7, w, h, line).night,
    'half of each day is daylight and half is night',
  ]);
  return out;
}
