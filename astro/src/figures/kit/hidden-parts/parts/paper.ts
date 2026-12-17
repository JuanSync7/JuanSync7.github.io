// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';

/** A loose stack of paper cards on a desk, the top one lifted to fan out. */

/** A card's half-length (x) and half-width (z), and its thickness. */
const [HL, HW, T] = [0.15, 0.105, 0.006];
/** Each card under the top one: its offset (x, z) and its turn about the vertical. */
const CARDS: [number, number, number][] = [[0, 0, 0], [0.008, -0.006, 0.05], [-0.006, 0.004, -0.04], [0.01, 0.006, 0.09], [-0.004, -0.008, -0.07]]; // prettier-ignore
const TOP = CARDS.length * T;

export const paperStack = definePart({
  id: 'paper-stack',
  name: 'Stack of paper cards',
  depicts:
    'A loose stack of five A4 paper cards, 30 by 21 cm, each a little turned on the one below, and a sixth card on top with a sketch on it that lifts and fans out. What a model draws when it has nothing to go on but “documents”',
  labels: ['paper stack', 'stack of paper', 'cards', 'sheets', 'documents', 'default answer', 'the most likely answer', 'drafts', 'pile', 'papers', 'sketch', 'same drawing'], // prettier-ignore
  category: 'item',
  stands: 'top',
  front: 'any',
  from: '2026-12-17-the-same-drawing-fifty-times',
  box: () => [-0.17, 0, -0.13, 0.17, TOP + T + 0.001, 0.13],
  foot: () => [-0.17, -0.13, 0.17, 0.13],
  movers: () => [
    { name: 'card', pivot: [0, TOP, 0], does: [act('lift', 'moveY', [0, 0.14], 'the stack it lies on')], means: 'the top card: moveY 0 on the stack, 0.14 lifted to fan out' }, // prettier-ignore
  ],
  hot: ['card'],
  build(k, _p, o) {
    k.object(
      'stack',
      () => {
        CARDS.forEach(([x, z, yaw], i) =>
          k.at([x, i * T, z], yaw, () => k.box(-HL, 0, -HW, HL, T, HW, { tier: 'soft' })),
        );
      },
      { union: true },
    );
    k.moving('card', [0, TOP, 0], () => {
      const tier = toneOf(o, 'card');
      k.at([0, 0.001, 0], -0.12, () => {
        k.box(-HL, 0, -HW, HL, T, HW, { tier });
        // The sketch on it: a box in three lines and its shadow line.
        k.line([[-0.06, T + 0.001, -0.05], [0.05, T + 0.001, -0.05], [0.05, T + 0.001, 0.05], [-0.06, T + 0.001, 0.05], [-0.06, T + 0.001, -0.05]], tier); // prettier-ignore
        k.line([[-0.06, T + 0.001, -0.05], [-0.09, T + 0.001, -0.02], [-0.09, T + 0.001, 0.07], [-0.06, T + 0.001, 0.05]], tier); // prettier-ignore
      });
    });
  },
});
