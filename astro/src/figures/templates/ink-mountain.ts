import { defineTemplate } from '../defineTemplate';
import { ink } from '../kit/ink';
import { farBankChunk, waterChunk } from '../kit/inklake';
import { heaven, type Star } from '../kit/inkheaven';
import { shoreChunk, Strip } from '../kit/inkland';
import { journey, WATER } from '../kit/inkplace';
import { farChunk, midChunk } from '../kit/inkrange';
import { cloudChunk, fogChunk, skyChunk } from '../kit/inksky';
import { drawMark, type Mark } from '../kit/inkpath';
import { follow } from '../kit/motion';
import { noise2, type Noise2 } from '../kit/noise';
import { between } from '../kit/rng';

/** An ink landscape after LingDong-'s shan-shui-inf, unrolling like a hand scroll without end:
 *  clouds; pale far ranges with distant trees and fog; nearer ranges edged with shade, wooded
 *  with groves, crossed by mist, a river falling from a saddle, and temples and pagodas grown
 *  into their faces or standing at their feet; the lake's far bank with its bushes and reeds;
 *  water that mirrors it all, with boats and the shadows of fish; a near bank of stones,
 *  lilies, trees and ponds, and flowers and bushes on the ground in front. Each strip scrolls
 *  at its own depth. The kind of country drifts as the scroll goes (kit/inkplace.ts), and the sun
 *  and moon rise and set over it (kit/inkheaven.ts); the sun or moon is the only signal. The pointer slows the
 *  scroll, as a hand holds a scroll to look, and the read-out names the thing under it. */

/** Share of the scroll each strip moves, in draw order: clouds, far ranges, their fog, near
 *  ranges, their mist, the far bank, then (after the reflection) birds, water, near bank. */
const DEPTHS = [0.007, 0.012, 0.018, 0.028, 0.034, 0.03, 0.06, 0.045, 0.075] as const;
/** How fast the clouds drift on their own, in frame heights a second. */
const CLOUD_DRIFT = 0.004;

/** How long a day and its night last, in frame heights of scroll: the sky turns with the
 *  scroll, so holding the scroll holds the hour too. */
const DAY = 110;
const MOONS = [
  'thin crescent',
  'crescent',
  'fat crescent',
  'full',
  'fat crescent',
  'crescent',
  'thin crescent',
] as const;

interface P {
  /** Where in its day the scroll starts (0 dawn, 0.5 dusk) and which night of the moon's seven. */
  hour: number;
  moon: number;
  pace: number;
}

interface S {
  noise: Noise2;
  strips: Strip[];
  stars: Star[];
  scroll: number;
  slow: number;
  /** The waterline under the near ranges, and the near bank: the water lies between. */
  line: number;
  shore: number;
}

interface View {
  off: number;
  marks: Mark[];
}

/** The near ranges mirrored in the water, faint, then broken by bands of still ground that
 *  drift with the noise: a clear surface catching the mountains in pieces. */
function reflect(ctx: CanvasRenderingContext2D, s: S, w: number, h: number, t: number, paint: () => void): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, s.line, w, s.shore - s.line);
  ctx.clip();
  ctx.save();
  ctx.translate(0, 2 * s.line);
  ctx.scale(1, -1);
  paint();
  ctx.restore();
  const row = Math.max(2, h * 0.008);
  const cell = h * 0.035;
  ctx.beginPath();
  for (let y = s.line + row; y < s.shore; y += row)
    for (let x = 0; x < w; x += cell)
      if (s.noise(x / h + t * 0.08, (y / h) * 30 + t * 0.15) > 0.12) ctx.rect(x, y, cell, row * 0.5);
  ctx.fillStyle = ink.ground();
  ctx.fill();
  ctx.restore();
}

export default defineTemplate<P, S>({
  id: 'ink-mountain',
  title: 'Ink mountain',
  idea: 'An endless ink landscape unrolling like a hand scroll, each strip at its own depth. The country changes as it goes, from calm lakes to steep gorges and back, and the sun and moon rise and set over it; the pointer holds the scroll. Drawn live: slow waves of noise decide the kind of place, dice decide what stands where, and fixed recipes brush it in.',
  style: 'ink',
  motion: 'ambient',
  answers: true,
  bleed: true,
  aspect: 2,
  // The seed only says where the journey starts: the hour, the night of the moon, the pace.
  grammar: (rng) => ({
    hour: rng() < 0.55 ? between(rng, 0.14, 0.36) : between(rng, 0.64, 0.86),
    moon: Math.floor(rng() * 7),
    pace: between(rng, 0.8, 1.25),
  }),
  name: (p) => (p.hour < 0.5 ? (p.hour < 0.25 ? 'morning' : 'afternoon') : `${MOONS[p.moon] ?? 'full'} moon`),
  alt: (p) =>
    `An ink-brush landscape scrolling without end, its country changing as it goes: wide calm water under low hills in one stretch, steep wooded gorges in the next. Clouds drift over pale far ranges dotted with distant trees and crossed by fog. Nearer ranges, wooded with groves and wreathed in mist, hold temples and pagodas grown into rock ledges on their faces, and a river winds down a mountain to the water. Along the far bank, bushes, reeds and small trees mark where the water begins. The water mirrors the mountains in broken, shimmering pieces, rings spread where the shadows of fish pass under it, and sampans carry fishermen in conical hats. The near bank has stones and water grass, lily pads, cranes in the shallows, pines, willows and broadleaf trees, ponds and a bonsai on a stone table, with flowers, ferns and bushes on the ground in front. ${p.hour < 0.5 ? 'An orange sun crosses the sky and sets behind the mountains; then the moon rises and small stars come out' : `An orange ${MOONS[p.moon] ?? 'full'} moon crosses a sky of small stars and sets behind the mountains; then the sun rises`}. The sun or moon is the only colour, and now and then cranes glide across in a loose V.`,
  setup: ({ h, rng, params }) => {
    const noise = noise2(rng);
    const base = Math.floor(rng() * 0x7fffffff);
    const place = journey(noise, h);
    // The strips whose lines never change read them from any place: only the lines are used.
    const world = place.at(0);
    const far = WATER - 0.1;
    const builds = [
      [0.8, cloudChunk(world, noise, base)],
      [0.75, farChunk(world, noise, base)],
      [0.9, fogChunk(world, noise, base, 5, far - 0.32, far, 0.14)],
      [0.6, midChunk(place, noise, base, DEPTHS[3])],
      [0.9, fogChunk(world, noise, base, 9, WATER - 0.4, WATER - 0.05, 0.22, 0.45)],
      [0.7, farBankChunk(world, noise, base)],
      [1.2, skyChunk(world, noise, base)],
      [1, waterChunk(place, noise, base, DEPTHS[7])],
      [0.9, shoreChunk(place, noise, base, DEPTHS[8])],
    ] as const;
    const strips = builds.map(([span, build], j) => new Strip(span * h, DEPTHS[j] ?? 0, build));
    const stars = Array.from({ length: 70 }, (): Star => [rng(), rng(), rng(), rng() * 7]);
    // The seed says where on the journey to begin: a week of the moon's, a night of it, an hour.
    const scroll = (7 * Math.floor(between(rng, 1, 5)) + params.moon + params.hour) * DAY * h;
    return { noise, strips, stars, scroll, slow: 0, line: world.water + 0.01 * h, shore: world.shore };
  },
  draw: ({ ctx, w, h, t, dt, pointer, hover, still, params, state }) => {
    const holding = pointer.active && hover > 0.3 ? 1 : 0;
    state.slow = still ? holding : follow(state.slow, holding, dt, 3);
    state.scroll += dt * h * params.pace * (1 - 0.85 * state.slow);
    const views: View[] = state.strips.map((s, j) => {
      const off = state.scroll * s.speed + (j ? 0 : t * h * CLOUD_DRIFT);
      return { off, marks: s.marks(off, w) };
    });
    const sway = (m: Mark): number => (m.swim === null ? 0 : Math.sin(t * 0.35 + (m.bob ?? 0)) * m.swim);
    const bob = (m: Mark): number => (m.bob === null || m.rings !== null ? 0 : Math.sin(t * 1.1 + m.bob) * 0.004 * h);
    // The pointer only holds the scroll and names what is under it; nothing changes colour.
    let lit: Mark | null = null;
    if (holding) {
      const px = pointer.x * w;
      const py = pointer.y * h;
      let best = 1;
      for (const v of views)
        for (const m of v.marks) {
          if (!m.kind) continue;
          const d = Math.hypot(m.cx - v.off + sway(m) - px, m.cy - py) / (m.r + 0.05 * h);
          if (d < best) [best, lit] = [d, m];
        }
    }
    heaven(ctx, w, h, state.line, state.scroll / (h * DAY), t, state.stars);
    const at = (v: View, m: Mark, fade = 1): void => drawMark(ctx, m, -v.off + sway(m), bob(m), fade, t);
    const back = views.slice(0, 6);
    for (const v of back) for (const m of v.marks) at(v, m);
    // The near ranges and the far bank are what the water mirrors.
    const mirrored = [back[3], back[5]].filter((v) => v !== undefined);
    reflect(ctx, state, w, h, t, () => mirrored.forEach((v) => v.marks.forEach((m) => at(v, m, 0.3))));
    for (const v of views.slice(6)) for (const m of v.marks) at(v, m);
    return lit?.kind ?? 'rest';
  },
});
