// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act, turns } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';
import type { V3 } from '../pen.ts';

/** An airport's split-flap departures board on its legs, with the clock above it. */

/** The board's back and face (x), its bottom, top and half-width (z); the cells' size and the rows' tops. */
const [BX0, BX1, BY0, BY1, BZ] = [-0.06, 0.06, 0.9, 1.4, 0.5];
const [CW, CH] = [0.17, 0.14];
const ROWS = [1.37, 1.21] as const;
const COLS = [-0.45, -0.27, -0.09, 0.09, 0.27] as const;
/** The flipping cell, the gate's two-figure cell over two columns: its row top, its left edge (z), its width,
 *  and the hinge of its flap. */
const [FY, FZ, FW] = [1.21, 0.09, 2 * CW + 0.01];
const HINGE: V3 = [BX1 + 0.02, FY - CH / 2, FZ + FW / 2];
/** The clock's centre and radius. */
const CLOCK: V3 = [0, 1.55, 0];
const CR = 0.11;

export const flapBoard = definePart({
  id: 'flap-board',
  name: 'Split-flap departures board with a clock',
  depicts:
    'An airport’s split-flap departures board, 1 m wide and 1.67 m high on two legs: two rows of five flap cells for times and gates, one flap falling over to the next figure, and a station clock above with its second hand running. The minimum connection time it shows is a budget of minutes that the plane, the walk and the boarding all share',
  labels: ['clock', 'clock period', 'departures board', 'split-flap', 'flip-flop', 'timetable', 'minimum connection time', 'airport', 'deadline', 'time budget', 'schedule', 'timing'], // prettier-ignore
  category: 'record',
  stands: 'floor',
  front: 'x',
  from: '2026-12-17-a-clock-target-is-a-budget',
  box: () => [-0.2, 0, -BZ, 0.2, CLOCK[1] + CR + 0.01, BZ],
  foot: () => [-0.2, -BZ, 0.2, BZ],
  movers: () => [
    { name: 'flap', pivot: HINGE, does: [act('open', 'turnZ', [-3.0, 0], 'the hinge across the cell’s middle')], reach: [BX1, HINGE[1] - CH / 2, FZ + 0.005, BX1 + 0.1, HINGE[1] + CH / 2, FZ + FW - 0.005], means: 'the cell’s top flap: turnZ 0 standing, −3.0 fallen over to show the next figure' }, // prettier-ignore
    { name: 'hand', pivot: [CLOCK[0] + 0.032, CLOCK[1], CLOCK[2]], does: [turns('spin', 'turnX', 2 * Math.PI, 'the clock’s centre arbor')], means: 'the second hand: one turn a period' }, // prettier-ignore
  ],
  hot: ['flap'],
  build(k, _p, o) {
    k.object('frame', () => {
      for (const s of [-1, 1]) {
        k.box(-0.2, 0, s * 0.4 - 0.03, 0.2, 0.04, s * 0.4 + 0.03);
        k.box(-0.03, 0.04, s * 0.4 - 0.03, 0.03, BY0, s * 0.4 + 0.03);
      }
      k.box(BX0, BY0, -BZ, BX1, BY1, BZ);
      // Every cell but the flipping one, each split across its middle, and a figure in each top half.
      for (const y of ROWS)
        for (const z of COLS) {
          if (y === FY && z >= FZ && z < FZ + FW) continue;
          k.rect('x', BX1 + 0.001, y - CH, z + 0.005, y, z + CW - 0.005, 'soft');
          k.line([[BX1 + 0.001, y - CH / 2, z + 0.005], [BX1 + 0.001, y - CH / 2, z + CW - 0.005]], 'faint'); // prettier-ignore
          k.line([[BX1 + 0.001, y - 0.025, z + 0.06], [BX1 + 0.001, y - 0.025, z + CW - 0.06], [BX1 + 0.001, y - CH + 0.025, z + 0.06]], 'faint'); // prettier-ignore
        }
      // The flipping cell's drum housing and its bottom half, standing proud of the face (the standing flap is its
      // top half: nothing still is drawn behind it, so no line shows through).
      k.box(BX1, FY - CH, FZ + 0.005, BX1 + 0.012, FY - CH / 2 - 0.002, FZ + FW - 0.005);
      k.line([[BX1 + 0.013, FY - CH + 0.02, FZ + 0.05], [BX1 + 0.013, FY - CH / 2 - 0.02, FZ + CW - 0.05]], 'soft'); // prettier-ignore
      // The clock on its stub.
      k.box(-0.02, BY1, -0.03, 0.02, CLOCK[1] - CR, 0.03);
      k.at([CLOCK[0] - 0.02, CLOCK[1], CLOCK[2]], 0, () => k.cyl(0, 0, 0, CR, 0.05, { n: 32 }), 0, -Math.PI / 2);
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        const [y, z] = [Math.cos(a), Math.sin(a)];
        k.line([[0.031, CLOCK[1] + y * (CR - 0.02), z * (CR - 0.02)], [0.031, CLOCK[1] + y * (CR - 0.008), z * (CR - 0.008)]], 'soft'); // prettier-ignore
      }
      k.line(
        [
          [0.031, CLOCK[1], 0],
          [0.031, CLOCK[1] + 0.06, 0.02],
        ],
        'edge',
      );
    });
    k.moving('hand', [CLOCK[0] + 0.032, CLOCK[1], CLOCK[2]], () =>
      k.line(
        [
          [0, -0.015, 0],
          [0, CR - 0.015, 0],
        ],
        'soft',
      ),
    );
    k.moving('flap', HINGE, () => {
      const tier = toneOf(o, 'flap');
      k.box(-0.006, 0.002, -FW / 2 + 0.005, -0.002, CH / 2, FW / 2 - 0.005, { tier });
      // Its two figures, a 4 and a 5 (the minutes of the connection), on the face toward +x.
      const [t, b] = [CH / 2 - 0.012, 0.012];
      k.line([[-0.001, t, -0.12], [-0.001, b + 0.02, -0.12], [-0.001, b + 0.02, -0.04], [-0.001, t, -0.06], [-0.001, b, -0.06]], tier); // prettier-ignore
      k.line([[-0.001, t, 0.12], [-0.001, t, 0.04], [-0.001, (t + b) / 2, 0.04], [-0.001, (t + b) / 2, 0.12], [-0.001, b, 0.12], [-0.001, b, 0.04]], tier); // prettier-ignore
    });
  },
});
