// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act, turns } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';
import type { Axis, Pen, Tier, V3 } from '../pen.ts';

/** A dice tray with its cup and two large wooden dice: one lies as it fell, the other is thrown. */

/** The tray's half-length (x) and half-width (z), its floor's thickness, its wall's height and thickness. */
const [TL, TW, TF, WH, WT] = [0.28, 0.2, 0.012, 0.045, 0.014];
/** A die's half-edge and where its pips sit across a face. */
const [H, P] = [0.045, 0.024];
/** The pips of each face, 1 to 6, as (a, b) across it. */
const PIPS: [number, number][][] = [
  [[0, 0]],
  [[-P, -P], [P, P]], // prettier-ignore
  [[-P, -P], [0, 0], [P, P]], // prettier-ignore
  [[-P, -P], [-P, P], [P, -P], [P, P]], // prettier-ignore
  [[-P, -P], [-P, P], [0, 0], [P, -P], [P, P]], // prettier-ignore
  [[-P, -P], [-P, 0], [-P, P], [P, -P], [P, 0], [P, P]], // prettier-ignore
];
/** A face of the die: the axis it faces along, which side, and the number on it. */
type Face = [Axis, 1 | -1, number];

/** One die standing on the ground about its own vertical axis, each face a hair proud with its pips. */
const die = (k: Pen, faces: Face[], tier: Tier, pip: Tier): void => {
  k.box(-H, 0, -H, H, 2 * H, H, { tier });
  for (const [axis, side, n] of faces)
    for (const [a, b] of PIPS[n - 1] ?? []) {
      const d = side * (H + 0.001);
      const c: V3 = axis === 'y' ? [a, H + d, b] : axis === 'x' ? [d, H + a, b] : [a, H + b, d];
      k.circle(c, 0.009, axis, pip, 8);
    }
};

/** Where the thrown die lands in the tray. */
const THROWN: V3 = [0.14, TF, 0.06];
/** The cup the dice are shaken in, mouth up: its profile outside up and inside down (radius, height). */
const CUP: [number, number][] = [[0, 0], [0.045, 0], [0.058, 0.15], [0.05, 0.15], [0.04, 0.01], [0, 0.01]]; // prettier-ignore

export const diceTray = definePart({
  id: 'dice-tray',
  name: 'Dice tray with its cup and two dice',
  depicts:
    'A wooden dice tray, 56 by 40 cm with a low wall, the leather cup the dice are shaken in, and two large 9 cm wooden dice of the kind thrown on a lawn. One lies as it fell, showing a one; the other is thrown up, turns once in the air and lands. One roll says nothing about the next',
  labels: ['dice', 'die', 'dice tray', 'roll of the dice', 'random', 'randomness', 'chance', 'lottery', 'random number', 'seed', 'independent draw', 'luck'], // prettier-ignore
  category: 'item',
  stands: 'top',
  front: 'any',
  from: '2026-12-27-drawing-with-dice-and-noise',
  box: () => [-TL, 0, -TW, TL, TF + 0.15, TW],
  foot: () => [-TL, -TW, TL, TW],
  movers: () => [
    {
      name: 'die',
      pivot: THROWN,
      does: [act('lift', 'moveY', [0, 0.35], 'the tray it is thrown into'), turns('spin', 'turnY', 2 * Math.PI, 'its own upright axis in the air')], // prettier-ignore
      means: 'the thrown die: moveY 0 lying in the tray, up to 0.35 in the air; turnY a whole turn as it flies',
    },
  ],
  hot: ['die'],
  build(k, _p, o) {
    k.object(
      'tray',
      () => {
        k.box(-TL, 0, -TW, TL, TF, TW);
        for (const z of [-TW, TW - WT]) k.box(-TL, TF, z, TL, WH, z + WT);
        for (const x of [-TL, TL - WT]) k.box(x, TF, -TW + WT, x + WT, WH, TW - WT);
      },
      { union: true },
    );
    k.object('lying', () => k.at([-0.03, TF, -0.08], 0.35, () => die(k, [['y', 1, 1], ['x', 1, 2], ['z', 1, 3]], 'edge', 'soft'))); // prettier-ignore
    k.object('cup', () => k.lathe(-0.17, TF, 0.08, CUP, { n: 24, tier: 'soft' }));
    k.moving('die', THROWN, () => {
      const tier = toneOf(o, 'die');
      die(k, [['y', 1, 5], ['x', 1, 4], ['z', 1, 6], ['x', -1, 3], ['z', -1, 1]], tier, tier); // prettier-ignore
    });
  },
});
