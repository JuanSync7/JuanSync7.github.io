// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';
import type { V3 } from '../pen.ts';

/** The lecture room, where a claim is worked through case by case on the board. */

/** Half the board's width, its lowest and highest y, half its depth, and the writing face. */
const [BW, B0, B1, BD] = [0.8, 0.62, 1.68, 0.025];
const Z = BD + 0.001;
/** The cases: six columns and four rows of them, their centres. */
const COLS = [-0.38, -0.17, 0.04, 0.25, 0.46, 0.67];
const ROWS = [1.51, 1.27, 1.03, 0.79];
/** The one case that breaks the claim (its column, in the top row), and half a cell's side. */
const [BAD, C] = [0.46, 0.085];
/** The flag's pin, just in front of the frame, and the card's half width and length. */
const [PY, PZ, FW, FL] = [(ROWS[0] ?? 1.51) + C, 0.075, 0.09, 0.18];

/** A tick in the cell about (x, y), drawn as two strokes side by side so it reads as chalk. */
const tick = (x: number, y: number): V3[][] =>
  [0, 0.012].map((d): V3[] => [
    [x - 0.06, y - d, Z + 0.001],
    [x - 0.015, y - 0.05 - d, Z + 0.001],
    [x + 0.065, y + 0.055 - d, Z + 0.001],
  ]);

const RAISE = act('swing', 'turnZ', [0, 3.1], 'the pin it hangs from');

export const proofBoard = definePart({
  id: 'proof-board',
  name: 'Blackboard of cases',
  depicts:
    'A lecture-room blackboard on a stand, 1.7 m wide and 1.7 m high: a "for all" sign chalked at its left, twenty-four squares for the cases, a tray with two sticks of chalk and a duster, and an 18 by 19 cm card on a pin over one square of the top row. The squares are ticked a row at a time, and the card swings up over the board to mark the one case that breaks the claim',
  labels: ['blackboard', 'chalkboard', 'proof', 'every case', 'all inputs', 'truth table', 'exhaustive', 'counterexample', 'theorem', 'lecture room', 'classroom', 'coverage'], // prettier-ignore
  category: 'record',
  stands: 'floor',
  front: 'z',
  from: '2026-12-25-verilog2lean',
  box: () => [-0.87, 0, -0.27, 0.87, 1.73, 0.27],
  foot: () => [-0.87, -0.27, 0.87, 0.27],
  movers: () => [
    ...ROWS.map((y, i) => ({
      name: `row-${i + 1}`,
      pivot: [0, y, Z] as V3,
      does: [act('tick', 'reveal', [0, 1], 'the board it is chalked on')],
      means: `the ticks of row ${i + 1} of the cases, chalked left to right`,
    })),
    { name: 'flag', pivot: [BAD, PY, PZ], does: [RAISE], reach: [BAD - FL, PY - FL, PZ - 0.008, BAD + FL, PY + FL, PZ + 0.008], means: 'the card on its pin: turnZ 0 hangs over its square, 3.1 stands raised above it' }, // prettier-ignore
  ],
  hot: ['flag'],
  build(k, _p, o) {
    k.object('body', () => {
      for (const x of [-0.87, 0.81]) k.box(x, 0, -0.27, x + 0.06, 0.05, 0.27);
      for (const x of [-0.86, 0.82]) k.box(x, 0.05, -0.02, x + 0.04, 1.73, 0.02);
      k.box(-0.82, 0.3, -0.012, 0.82, 0.34, 0.012);
      k.box(-BW, B0, -BD, BW, B1, BD);
      k.rect('z', Z, -BW + 0.05, B0 + 0.05, BW - 0.05, B1 - 0.05, 'faint');
      // The chalk tray, with the chalk and the duster left on it.
      k.box(-0.74, B0 - 0.03, BD, 0.74, B0, 0.13);
      for (const x of [-0.5, -0.36]) k.box(x, B0, 0.06, x + 0.09, B0 + 0.022, 0.082);
      k.box(0.34, B0, 0.04, 0.56, B0 + 0.06, 0.11);
      // "For all", and the cases' squares.
      k.line([[-0.72, 1.55, Z], [-0.62, 1.29, Z], [-0.52, 1.55, Z]], 'soft'); // prettier-ignore
      k.line([[-0.68, 1.45, Z], [-0.56, 1.45, Z]], 'soft'); // prettier-ignore
      for (const y of ROWS) for (const x of COLS) k.rect('z', Z, x - C, y - C, x + C, y + C, 'faint');
    });
    ROWS.forEach((y, i) => {
      k.moving(`row-${i + 1}`, [0, y, Z], () => {
        for (const x of COLS) {
          if (i === 0 && x === BAD) continue;
          for (const pts of tick(x, 0)) k.line(pts.map(([a, b, c]): V3 => [a, b, c - Z]), 'soft'); // prettier-ignore
        }
      });
    });
    k.moving('flag', [BAD, PY, PZ], () => k.box(-FW, -FL, -0.008, FW, 0.01, 0.008, { tier: toneOf(o, 'flag') }));
  },
});
