// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';
import type { Pen, Tier, V3 } from '../pen.ts';

/** A music stand with a score open on its desk, one page turning. */

/** The legs' spread, the hub's height and the column's top; the desk's face, bottom, top and half-width. */
const [LEG, HUB, COL] = [0.16, 0.22, 0.8];
/** The box's half-side round the legs' feet (each foot a tube 8 mm round). */
const FOOT = LEG + 0.01;
const [DX, DY0, DY1, DZ] = [0.015, 0.8, 1.12, 0.26];
/** The pages' bottom, top and half-width, and where the turning page hinges (x). */
const [PY0, PY1, PW, HX] = [0.815, 1.1, 0.22, 0.024];

/** Two staves of five lines and a few notes, on a page facing +x at `x`, from z0 to z1. */
const staves = (k: Pen, x: number, z0: number, z1: number, tier: Tier): void => {
  for (const top of [1.06, 0.95]) {
    for (let i = 0; i < 5; i++) k.line([[x, top - i * 0.012, z0], [x, top - i * 0.012, z1]], 'faint'); // prettier-ignore
    for (let n = 0; n < 4; n++) k.circle([x, top - 0.012 * ((n * 3) % 5), z0 + 0.04 + n * 0.045], 0.006, 'x', tier, 8); // prettier-ignore
  }
  k.line(
    [
      [x, 0.88, z0 + 0.03],
      [x, 0.88, z1 - 0.05],
    ],
    'faint',
  );
};

export const musicStand = definePart({
  id: 'music-stand',
  name: 'Music stand with a score',
  depicts:
    'A folding music stand, 1.12 m high, on four splayed legs: a column up to a 52 by 32 cm desk with a ledge, and on it a score open at two pages of staves, the right-hand page turning over. The score says how a piece is to be played; it is not the playing',
  labels: ['sheet music', 'score', 'music stand', 'notation', 'written rules', 'style guide', 'voice rules', 'description', 'how it should sound', 'instructions', 'rules of a voice', 'page turn'], // prettier-ignore
  category: 'record',
  stands: 'floor',
  front: 'x',
  from: '2026-12-17-teaching-an-ai-my-voice',
  box: () => [-FOOT, 0, -DZ, FOOT, DY1, DZ],
  foot: () => [-FOOT, -FOOT, FOOT, FOOT],
  movers: () => [
    { name: 'page', pivot: [HX, PY0, 0], does: [act('open', 'turnY', [0, 2.9], 'the score’s spine')], reach: [-0.01, PY0, -PW - 0.01, PW + 0.03, PY1, PW + 0.01], means: 'the right-hand page: turnY 0 open on the right, 2.9 turned over to the left' }, // prettier-ignore
  ],
  hot: ['page'],
  build(k, _p, o) {
    k.object('stand', () => {
      for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) k.tube([[0, HUB, 0], [sx * LEG, 0.006, sz * LEG]] as V3[], 0.008, { sharp: true }); // prettier-ignore
      k.cyl(0, HUB - 0.03, 0, 0.022, 0.06);
      k.cyl(0, HUB + 0.03, 0, 0.011, COL - HUB - 0.03);
      k.box(-0.01, DY0 - 0.01, -DZ, DX, DY1, DZ);
      k.box(DX, DY0 - 0.01, -DZ, 0.06, DY0 + 0.005, DZ);
      k.cyl(0, COL - 0.02, 0, 0.018, 0.02);
    });
    k.object('score', () => {
      k.box(DX, PY0, -PW, 0.018, PY1, -0.002);
      staves(k, 0.019, -PW + 0.01, -0.012, 'soft');
    });
    k.moving('page', [HX, PY0, 0], () => {
      const tier = toneOf(o, 'page', 'soft');
      k.box(-0.004, 0, 0.002, -0.001, PY1 - PY0, PW, { tier: toneOf(o, 'page') });
      for (const top of [0.245, 0.135]) for (let i = 0; i < 5; i++) k.line([[0, top - i * 0.012, 0.012], [0, top - i * 0.012, PW - 0.01]], tier); // prettier-ignore
      for (let n = 0; n < 4; n++) k.circle([0, 0.245 - 0.012 * ((n * 2) % 5), 0.05 + n * 0.045], 0.006, 'x', tier, 8); // prettier-ignore
    });
  },
});
