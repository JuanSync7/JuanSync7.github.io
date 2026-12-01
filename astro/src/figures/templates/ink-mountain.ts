import { defineTemplate } from '../defineTemplate';
import { ink } from '../kit/ink';
import { farBankChunk, waterChunk } from '../kit/inklake';
import { shoreChunk, Strip, type InkWorld, type TreeKind } from '../kit/inkland';
import { farChunk, midChunk } from '../kit/inkrange';
import { cloudChunk, fogChunk, skyChunk } from '../kit/inksky';
import { drawMark, type Mark } from '../kit/inkpath';
import type { BoatKind } from '../kit/inkwater';
import { follow } from '../kit/motion';
import { noise2, type Noise2 } from '../kit/noise';
import { between, pick } from '../kit/rng';

/** An ink landscape after LingDong-'s shan-shui-inf, unrolling like a hand scroll without end:
 *  clouds; pale far ranges with distant trees and fog; nearer ranges edged with shade, wooded
 *  with groves, crossed by mist, a river falling from a saddle, and temples and pagodas grown
 *  into their faces or standing at their feet; the lake's far bank with its bushes and reeds;
 *  water that mirrors it all, with boats and the shadows of fish; a near bank of stones,
 *  lilies, trees and ponds, and flowers and bushes on the ground in front. Each strip scrolls
 *  at its own depth. The moon or the setting sun is the only signal. The pointer slows the
 *  scroll, as a hand holds a scroll to look, and the read-out names the thing under it. */

const SCENES = ['lake', 'river', 'gorge'] as const;
type Scene = (typeof SCENES)[number];

const SHAPE: Record<Scene, { water: number; shore: number; rise: number; peak: number }> = {
  lake: { water: 0.62, shore: 0.86, rise: 0.72, peak: 0.6 },
  river: { water: 0.68, shore: 0.85, rise: 0.88, peak: 0.8 },
  gorge: { water: 0.74, shore: 0.88, rise: 1.08, peak: 1 },
};

const GROVES: readonly (readonly TreeKind[])[] = [
  ['pine', 'pine', 'leafy'],
  ['willow', 'leafy', 'pine'],
  ['pine', 'willow'],
];

const CREWS: readonly (readonly BoatKind[])[] = [
  ['fisherman', 'fisherman', 'sampan'],
  ['boatman', 'fisherman'],
  ['sampan', 'boatman', 'fisherman'],
];

/** Share of the scroll each strip moves, in draw order: clouds, far ranges, their fog, near
 *  ranges, their mist, the far bank, then (after the reflection) birds, water, near bank. */
const DEPTHS = [0.007, 0.012, 0.018, 0.028, 0.034, 0.03, 0.06, 0.045, 0.075] as const;
/** How fast the clouds drift on their own, in frame heights a second. */
const CLOUD_DRIFT = 0.004;

interface P {
  scene: Scene;
  light: 'moon' | 'sun';
  sky: number;
  pace: number;
  temple: number;
  pagoda: number;
  stream: number;
  boat: number;
  bonsai: number;
  pond: number;
  trees: readonly TreeKind[];
  boats: readonly BoatKind[];
}

interface S {
  noise: Noise2;
  strips: Strip[];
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

const GROVE_WORDS: Record<TreeKind, string> = { pine: 'pines', leafy: 'broadleaf trees', willow: 'willows' };

export default defineTemplate<P, S>({
  id: 'ink-mountain',
  title: 'Ink mountain',
  idea: 'An endless ink landscape unrolling like a hand scroll, each strip at its own depth: wooded mountains with temples set into them, boats on the water, trees and ponds on the near bank; the pointer holds the scroll. Drawn live from one seed number: dice decide what stands where, and fixed recipes brush it in.',
  style: 'ink',
  motion: 'ambient',
  answers: true,
  bleed: true,
  aspect: 2,
  grammar: (rng) => {
    const scene = pick(rng, SCENES);
    return {
      scene,
      light: rng() < 0.6 ? 'moon' : 'sun',
      sky: between(rng, 0.15, 0.85),
      pace: between(rng, 0.8, 1.25),
      temple: between(rng, 0.5, 0.8),
      pagoda: between(rng, 0.25, 0.6),
      stream: scene === 'gorge' ? between(rng, 0.45, 0.7) : between(rng, 0.15, 0.4),
      boat: scene === 'lake' ? between(rng, 0.6, 0.85) : between(rng, 0.35, 0.6),
      bonsai: between(rng, 0.1, 0.2),
      pond: between(rng, 0.1, 0.22),
      trees: pick(rng, GROVES),
      boats: pick(rng, CREWS),
    };
  },
  name: (p) => (p.light === 'moon' ? `moonlit ${p.scene}` : `${p.scene} at sunset`),
  alt: (p) =>
    `An ink-brush landscape scrolling without end. Clouds drift over pale far ranges dotted with distant trees and crossed by fog. Nearer ranges, wooded with groves and wreathed in mist, hold temples and pagodas grown into rock ledges on their faces or standing at their feet, and a river falls from a saddle and winds down into a ${p.scene}. Along the far bank, bushes, reeds and small trees mark where the water begins. The water mirrors the mountains in broken, shimmering pieces, rings spread where the shadows of fish pass under it, and sampans carry ${p.boats.includes('fisherman') ? 'fishermen' : 'boatmen'} in conical hats. The near bank has stones and water grass, lily pads, cranes in the shallows, ${[...new Set(p.trees)].map((t) => GROVE_WORDS[t]).join(' and ')}, ponds and a bonsai on a stone table, with flowers, ferns and bushes on the ground in front. ${p.light === 'moon' ? 'A small orange moon outline hangs in the sky' : 'An orange setting sun sinks behind the far ranges'}, the only colour, and now and then cranes glide across in a loose V.`,
  setup: ({ h, rng, params }) => {
    const noise = noise2(rng);
    const base = Math.floor(rng() * 0x7fffffff);
    const shape = SHAPE[params.scene];
    const world: InkWorld = {
      u: h,
      bottom: h,
      water: shape.water * h,
      shore: shape.shore * h,
      rise: shape.rise,
      peak: shape.peak,
      odds: params,
      trees: params.trees,
      boats: params.boats,
    };
    const far = shape.water - 0.1;
    const builds = [
      [0.8, cloudChunk(world, noise, base)],
      [0.75, farChunk(world, noise, base)],
      [0.9, fogChunk(world, noise, base, 5, far - 0.32, far, 0.14)],
      [0.6, midChunk(world, noise, base)],
      [0.9, fogChunk(world, noise, base, 9, shape.water - shape.rise * 0.45, shape.water - 0.05, 0.22, 0.45)],
      [0.7, farBankChunk(world, noise, base)],
      [1.2, skyChunk(world, noise, base)],
      [1, waterChunk(world, noise, base)],
      [0.9, shoreChunk(world, noise, base)],
    ] as const;
    const strips = builds.map(([span, build], j) => new Strip(span * h, DEPTHS[j] ?? 0, build));
    // Start a little way into the scroll so the seed, not chunk 0, decides the first view.
    return {
      noise,
      strips,
      scroll: between(rng, 20, 200) * h,
      slow: 0,
      line: world.water + 0.01 * h,
      shore: world.shore,
    };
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
    const sun = params.light === 'sun';
    ctx.strokeStyle = ink.signal(0.9);
    ctx.beginPath();
    ctx.arc(params.sky * w, h * (sun ? 0.42 : 0.17), h * (sun ? 0.08 : 0.045), 0, Math.PI * 2);
    ctx.stroke();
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
