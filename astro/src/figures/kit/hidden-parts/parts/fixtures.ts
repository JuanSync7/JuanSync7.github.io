// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';

/** Test fixtures at their real size: a clamshell bed-of-nails fixture that checks a board with a planted fault. */

/** The lid's hinge height and its half-width (z), length (x) and thickness. */
const HY = 0.24;
const [LW, LL, LT] = [0.27, 0.44, 0.015];
const PINS: [number, number][] = [];
for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) PINS.push([-0.16 + i * 0.08, -0.15 + j * 0.1]);

export const nailFixture = definePart({
  id: 'nail-fixture',
  name: 'Clamshell nail-bed fixture',
  depicts:
    'A clamshell bed-of-nails test fixture, 52 by 60 by 29 cm: a base with a plate of sprung pins, a board with a 14 cm chip lying on them, the planted fault, two hinge posts at the back, and a 44 by 54 cm lid that swings down onto the board',
  labels: ['mutation', 'mutation gate', 'planted bug', 'fault injection', 'bed of nails', 'assertion', 'test fixture', 'harness', 'catch', 'coverage'], // prettier-ignore
  category: 'machine',
  stands: 'top',
  front: 'x',
  from: '2026-12-04-ai4fpv',
  box: () => [-0.27, 0, -0.3, 0.251, HY - LT, 0.3],
  foot: () => [-0.25, -0.3, 0.25, 0.3],
  movers: () => [
    {
      name: 'lid',
      pivot: [-0.22, HY, 0],
      does: [act('open', 'turnZ', [0, 1.3], 'its hinge along the back edge')],
      reach: [-0.27, HY - LT, -0.28, 0.25, 0.7, 0.28],
      means: 'the lid: turnZ 0 closed on the board, 1.3 swung open on its hinge',
    },
    { name: 'fault', pivot: [0.01, 0.182, 0], does: [act('lift', 'moveY', [0, 0.02], 'its pads on the board')], means: 'the planted fault, a chip on the board: moveY 0 seated, up to 0.02 lifted as it is set in' }, // prettier-ignore
  ],
  hot: ['fault'],
  build(k, _p, o) {
    k.object('body', () => {
      k.box(-0.25, 0, -0.3, 0.25, 0.1, 0.3);
      k.rect('x', 0.251, 0.03, -0.2, 0.08, 0.2, 'soft');
      k.box(-0.2, 0.1, -0.25, 0.2, 0.12, 0.25);
      for (const [x, z] of PINS) k.cyl(x, 0.12, z, 0.005, 0.05);
      k.box(-0.15, 0.17, -0.2, 0.15, 0.182, 0.2);
      for (const z of [-0.28, 0.24]) k.box(-0.27, 0.1, z, -0.23, HY - 0.015, z + 0.04);
    });
    k.moving('lid', [-0.22, HY, 0], () => {
      k.box(0, -LT, -LW, LL, LT, LW);
      k.box(LL - 0.06, LT, -0.06, LL, 0.05, 0.06);
    });
    // The planted fault: a chip on the board, marked with a cross, that the pins under it must catch.
    const tier = toneOf(o, 'fault', 'soft');
    k.moving('fault', [0.01, 0.182, 0], () => {
      k.box(-0.07, 0, -0.07, 0.07, 0.018, 0.07, { tier: toneOf(o, 'fault') });
      k.line([[-0.045, 0.019, -0.045], [0.045, 0.019, 0.045]], tier); // prettier-ignore
      k.line([[-0.045, 0.019, 0.045], [0.045, 0.019, -0.045]], tier); // prettier-ignore
    });
  },
});
