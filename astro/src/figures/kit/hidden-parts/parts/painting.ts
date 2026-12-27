// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';
import type { V3 } from '../pen.ts';

/** A Chinese hand scroll open an arm's width on a table, a fisherman painted on it, the brush on its rest. */

/** The paper's top, and the height its painted lines lie at: a hair proud of it. */
const [PT, INK] = [0.002, 0.003];
/** The open stretch along x, and the painting's far and near edges (z). */
const [PX0, PX1, PZ0, PZ1] = [-0.42, 0.44, -0.21, 0.09];
/** The two rolls: the part still rolled up (x, radius) and the part already seen. */
const ROLLS: [number, number][] = [[-0.46, 0.04], [0.47, 0.03]]; // prettier-ignore
/** The ridges, the far one first, as (x, z) on the paper: up the painting is away from the reader (−z). */
const RIDGES: [number, number][][] = [
  [[-0.38, -0.05], [-0.3, -0.14], [-0.24, -0.09], [-0.17, -0.18], [-0.08, -0.06], [-0.02, -0.1], [0.04, -0.04]], // prettier-ignore
  [[0.0, -0.13], [0.08, -0.18], [0.16, -0.12], [0.25, -0.17], [0.38, -0.1]], // prettier-ignore
];
/** Short strokes of water under the ridges: (x, z, length). */
const WATER: [number, number, number][] = [[-0.36, 0.02, 0.1], [-0.2, 0.05, 0.14], [-0.3, 0.07, 0.06], [-0.04, 0.0, 0.08]]; // prettier-ignore
/** Where the fisherman's boat floats, and the strokes he is made of, about it (x, z). */
const BOAT: V3 = [0.2, INK, 0.035];
const MAN: [number, number][][] = [
  [
    [-0.17, 0],
    [-0.12, 0.04],
    [0.12, 0.04],
    [0.18, -0.006],
    [-0.17, 0],
  ], // the boat
  [
    [-0.03, 0],
    [0.04, 0],
    [0.015, -0.07],
    [-0.03, 0],
  ], // his robe, sitting straight
  [
    [-0.035, -0.095],
    [0.012, -0.135],
    [0.06, -0.095],
    [-0.035, -0.095],
  ], // the cone hat
  [
    [0.04, -0.035],
    [0.15, -0.115],
    [0.15, 0.03],
  ], // his rod and its line
];
/** The brush rest (x, z of its centre) and the brush lying across it. */
const [RX, RZ, RH] = [0.2, 0.17, 0.03];

export const handScroll = definePart({
  id: 'hand-scroll',
  name: 'Hand scroll with a fisherman, and its brush',
  depicts:
    'A Chinese ink landscape on a hand scroll, 30 cm tall, lying on a table and unrolled an arm’s width (86 cm) between its two rolls: ridges, a round sun, strokes of water, and a fisherman a few strokes tall sitting in his boat. In front of it an ink stone, and a brush on its rest that is lifted to paint',
  labels: ['scroll', 'hand scroll', 'painting', 'ink painting', 'landscape', 'shan shui', 'brush', 'ink', 'fisherman', 'endless', 'never seen whole', 'a stretch at a time'], // prettier-ignore
  category: 'item',
  stands: 'top',
  front: 'any',
  from: '2026-12-27-a-painting-that-never-ends',
  box: () => [-0.5, 0, -0.22, 0.5, 0.08, 0.22],
  foot: () => [-0.5, -0.22, 0.5, 0.22],
  movers: () => [
    { name: 'fisherman', pivot: BOAT, does: [act('scribble', 'reveal', [0, 1], 'the paper he is painted on')], means: 'the fisherman in his boat, painted stroke by stroke as he is revealed' }, // prettier-ignore
    { name: 'brush', pivot: [RX, RH, RZ], does: [act('lift', 'moveY', [0, 0.25], 'the rest it lies on')], means: 'the brush: moveY 0 on its rest, up to 0.25 lifted in the hand to paint' }, // prettier-ignore
  ],
  hot: ['fisherman'],
  build(k, _p, o) {
    k.object(
      'scroll',
      () => {
        k.box(PX0, 0, PZ0, PX1, PT, PZ1, { tier: 'soft' });
        for (const [x, r] of ROLLS) k.at([x, r, -0.06], 0, () => k.cyl(0, -0.16, 0, r, 0.32), Math.PI / 2);
      },
      { union: true },
    );
    k.object('painting', () => {
      RIDGES.forEach((ridge, i) => k.line(ridge.map(([x, z]): V3 => [x, INK, z]), i ? 'faint' : 'soft')); // prettier-ignore
      k.circle([0.31, INK, -0.165], 0.022, 'y', 'soft', 16);
      for (const [x, z, l] of WATER) k.line([[x, INK, z], [x + l, INK, z]], 'faint'); // prettier-ignore
    });
    k.object('stone', () => {
      k.box(-0.3, 0, 0.13, -0.18, 0.025, 0.21, { tier: 'soft' });
      k.circle([-0.24, 0.026, 0.17], 0.03, 'y', 'faint', 16);
    });
    k.object('rest', () => k.box(RX - 0.03, 0, RZ - 0.015, RX + 0.03, RH, RZ + 0.015, { tier: 'soft' }));
    k.moving('fisherman', BOAT, () => {
      const tier = toneOf(o, 'fisherman', 'soft');
      for (const stroke of MAN) k.line(stroke.map(([x, z]): V3 => [x, 0, z]), tier); // prettier-ignore
      k.circle([0.015, 0, -0.084], 0.014, 'y', tier, 12);
    });
    k.moving('brush', [RX, RH, RZ], () => {
      k.tube(
        [
          [-0.13, 0.007, 0],
          [0.09, 0.007, 0],
        ] as V3[],
        0.007,
      );
      k.tube(
        [
          [0.09, 0.007, 0],
          [0.15, 0.007, 0],
        ] as V3[],
        0.004,
        { tier: 'soft' },
      );
    });
  },
});
