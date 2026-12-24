// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';
import type { Tier, V3 } from '../pen.ts';

/** A telephone exchange worked by hand: the board that stands between a caller and everyone they can reach. */

/** The upright face the jacks are set in (z), and the top of the key shelf in front of it (y). */
const [FACE, SHELF] = [-0.1, 0.8];
/** The answering cord, drawn as four close strands so it reads as one thick cable, from its plug on the key shelf, out in a slack loop, up to a jack. */
const CORD: V3[] = [
  [-0.4, SHELF + 0.06, 0.04],
  [-0.4, 1.0, 0.12],
  [-0.3, 0.9, 0.24],
  [-0.12, 0.83, 0.27],
  [0.08, 0.86, 0.24],
  [0.22, 0.98, 0.12],
  [0.28, 1.12, 0.03],
  [0.28, 1.12, FACE + 0.002],
];
/** The cord as short lines, stretch by stretch with all its strands, so it draws in along its length at full width. */
const STRETCHES: V3[][] = CORD.slice(1).flatMap((to, i) =>
  [0, 0.008, 0.016, 0.024].map((dy): V3[] => [CORD[i] ?? to, to].map(([x, y, z]): V3 => [x, y + dy, z])),
);
/** The drop shutters: the hinge line's height, their width and height, and each one's middle along the board. */
const [DY, DW, DH] = [1.33, 0.2, 0.17];
const DROPS = [-0.39, -0.13, 0.13, 0.39];

export const cordSwitchboard = definePart({
  id: 'cord-switchboard',
  name: 'Cord switchboard',
  depicts:
    'A hand-worked telephone exchange, 1.2 m wide and 1.58 m high: two side cheeks, a key shelf with a row of plugs and keys, an upright face with two rows of jacks and a row of lamps, a row of four drop shutters that fall open when a line wants an answer, and a cord plugged from the shelf up to a jack',
  labels: ['switchboard', 'telephone exchange', 'outside call', 'api call', 'connection', 'operator', 'middleman', 'routing calls', 'phone line', 'patch board'], // prettier-ignore
  category: 'machine',
  stands: 'floor',
  front: 'z',
  from: '2026-12-23-makegood',
  box: () => [-0.6, 0, -0.28, 0.6, 1.58, 0.28],
  foot: () => [-0.6, -0.28, 0.6, 0.28],
  movers: () => [
    { name: 'cord', pivot: [0, 0, 0], does: [act('connect', 'reveal', [0, 1], 'its plug on the shelf and a jack on the face')], means: 'the answering cord, drawn from the key shelf up to a jack as the line is connected' }, // prettier-ignore
    { name: 'drops', pivot: [0, DY, FACE + 0.004], does: [act('open', 'turnX', [0, 1.5], 'a hinge along its lower edge')], reach: [-0.5, DY - 0.015, FACE, 0.5, DY + DH, FACE + 0.19], means: 'the four drop shutters on one hinge line: turnX 0 is shut flat on the face, 1.5 has fallen open toward +z' }, // prettier-ignore
  ],
  hot: ['cord'],
  build(k, _p, o) {
    const cord: Tier = toneOf(o, 'cord', 'soft');
    k.object('body', () => {
      for (const x of [-0.6, 0.54]) k.box(x, 0, -0.28, x + 0.06, 0.72, 0.28);
      k.box(-0.54, 0.12, -0.28, 0.54, 0.72, -0.24);
      k.box(-0.6, 0.72, FACE, 0.6, SHELF, 0.28);
      k.box(-0.6, 0.72, -0.28, 0.6, 1.52, FACE);
      k.box(-0.6, 1.52, -0.28, 0.6, 1.58, -0.06);
      for (const x of [-0.4, -0.24, -0.08, 0.08, 0.24, 0.4]) {
        k.cyl(x, SHELF, 0.04, 0.018, 0.06);
        k.box(x - 0.025, SHELF, 0.16, x + 0.025, SHELF + 0.025, 0.21, { tier: 'soft' });
      }
      k.rect('z', FACE + 0.001, -0.54, 0.86, 0.54, 1.29, 'soft');
      for (let i = 0; i < 8; i++) {
        const x = -0.42 + i * 0.12;
        for (const y of [0.96, 1.12]) k.circle([x, y, FACE + 0.001], 0.022, 'z', 'soft');
        k.circle([x, 1.23, FACE + 0.001], 0.012, 'z', 'faint');
      }
    });
    k.moving('drops', [0, DY, FACE + 0.004], () => {
      for (const x of DROPS) k.box(x - DW / 2, 0, 0, x + DW / 2, DH, 0.012);
    });
    k.moving('cord', [0, 0, 0], () => {
      for (const stretch of STRETCHES) k.line(stretch, cord);
    });
  },
});
