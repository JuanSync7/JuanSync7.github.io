// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { definePart, toneOf } from '../part.ts';

/** A bench press that puts a stamp on a result: the evidence stamp of a verification flow. */

/** The ram's pivot (x, y: the underside of the arm) and the stamp head's half-side. */
const [RX, RY, HS] = [0.04, 0.54, 0.1];

export const stampPress = definePart({
  id: 'stamp-press',
  name: 'Bench stamp press',
  depicts:
    'A bench press for an evidence stamp, 36 by 40 by 77 cm: a base with a 30 by 24 cm result card on it, a column with an arm, a lever with a ball, and a ram carrying a 20 cm stamp head that comes down onto the card',
  labels: ['stamp', 'evidence stamp', 'provenance', 'verdict stamp', 'seal', 'sign-off', 'certified', 'real tool', 'proof', 'approval'], // prettier-ignore
  category: 'machine',
  stands: 'any',
  front: 'x',
  from: '2026-11-27-silicon-forge',
  box: () => [-0.18, 0, -0.2, 0.18, 0.77, 0.2],
  foot: () => [-0.18, -0.2, 0.18, 0.2],
  movers: () => [
    { name: 'ram', pivot: [RX, RY, 0], motions: ['moveY'], means: 'the ram with its stamp head: moveY 0 raised, −0.18 down on the card' }, // prettier-ignore
  ],
  hot: ['ram'],
  build(k, _p, o) {
    k.object('body', () => {
      k.box(-0.18, 0, -0.2, 0.18, 0.04, 0.2);
      k.box(-0.12, 0.04, -0.12, 0.2 - 0.02, 0.06, 0.12);
      k.box(-0.16, 0.04, -0.05, -0.08, 0.62, 0.05);
      k.box(-0.16, 0.54, -0.07, 0.1, 0.62, 0.07);
      k.rect('x', 0.101, 0.56, -0.05, 0.6, 0.05, 'soft');
      k.cyl(-0.12, 0.62, 0, 0.012, 0.12);
      k.ball(-0.12, 0.74, 0, 0.03);
    });
    const tier = toneOf(o, 'ram');
    k.moving('ram', [RX, RY, 0], () => {
      k.cyl(0, -0.22, 0, 0.03, 0.22);
      k.box(-HS, -0.29, -HS, HS, -0.22, HS, tier === 'hot' ? { fill: 'signal', tier } : { tier });
    });
  },
});
