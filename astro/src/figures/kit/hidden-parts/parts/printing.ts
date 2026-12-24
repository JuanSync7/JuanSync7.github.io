// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';

/** A letterpress imposing stone at its real size: a page of type locked in a chase, one line lifted out and set again. */

/** The stone's half-sides and top height; the chase's half-sides; the number of type lines, their pitch and length. */
const [SX, SZ, SY] = [0.45, 0.35, 0.85];
const [CX, CZ] = [0.2, 0.26];
const [ROWS, PITCH, LEN] = [8, 0.045, 0.4];
const ROW = 3;
const LY = SY + 0.03;

const rowX = (i: number) => -CX + 0.03 + i * PITCH + 0.02;

export const pageForme = definePart({
  id: 'page-forme',
  name: 'Imposing stone with a forme',
  depicts:
    'A printer’s imposing stone, 90 by 70 by 90 cm: a steel-legged table with a 40 by 52 cm chase on it holding eight lines of type, and a tall slug standing on the fourth line, lifted out of the page to be set again',
  labels: ['second edition', 'rewrite', 'reprint', 'replace the clause', 'supersede', 'press', 'page', 'new edition', 'errata', 'edit in place'], // prettier-ignore
  category: 'machine',
  stands: 'floor',
  front: 'x',
  from: '2026-12-08-relock',
  box: () => [-SX, 0, -SZ, SX, SY + 0.03, SZ],
  foot: () => [-SX, -SZ, SX, SZ],
  movers: () => [
    { name: 'clause', pivot: [rowX(ROW), LY, 0], does: [act('lift', 'moveY', [0, 0.22], 'its row in the page')],
      reach: [rowX(ROW) - 0.015, LY, -LEN / 2, rowX(ROW) + 0.015, LY + 0.31, LEN / 2], means: 'the clause: moveY 0 locked in its row, 0.22 lifted out of the page' }, // prettier-ignore
  ],
  hot: ['clause'],
  build(k, _p, o) {
    k.object('body', () => {
      k.box(-SX, SY - 0.04, -SZ, SX, SY, SZ);
      for (const x of [-SX + 0.02, SX - 0.06]) for (const z of [-SZ + 0.02, SZ - 0.06]) k.box(x, 0, z, x + 0.04, SY - 0.04, z + 0.04); // prettier-ignore
      k.box(-SX + 0.02, 0.2, -SZ + 0.02, SX - 0.02, 0.24, SZ - 0.02);
      // The chase: four bars round the page, and the lines of type locked inside it.
      k.box(-CX, SY, -CZ, CX, SY + 0.025, -CZ + 0.03);
      k.box(-CX, SY, CZ - 0.03, CX, SY + 0.025, CZ);
      k.box(-CX, SY, -CZ + 0.03, -CX + 0.03, SY + 0.025, CZ - 0.03);
      k.box(CX - 0.03, SY, -CZ + 0.03, CX, SY + 0.025, CZ - 0.03);
      for (let i = 0; i < ROWS; i++) {
        k.box(rowX(i) - 0.015, SY, -LEN / 2, rowX(i) + 0.015, SY + 0.03, LEN / 2);
      }
    });
    k.moving('clause', [rowX(ROW), LY, 0], () => k.box(-0.015, 0, -LEN / 2, 0.015, 0.09, LEN / 2, { tier: toneOf(o, 'clause') })); // prettier-ignore
  },
});
