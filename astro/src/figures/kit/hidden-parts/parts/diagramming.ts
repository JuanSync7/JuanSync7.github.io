// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';

/** A layout board for a diagram of boxes and lines, with the gauge that checks the gap between two boxes. */

/** The board's face (x), its lowest and highest y, the gauge's pivot height and its half-width. */
const [BX, B0, B1] = [0.03, 0.5, 1.2];
const [GY, GW] = [1.5, 0.07];

export const diagramBoard = definePart({
  id: 'diagram-board',
  name: 'Diagram layout board',
  depicts:
    'A standing layout board, 100 by 70 cm on two posts, 40 by 100 by 120 cm over its feet: three raised panels (boxes with a header), the lines between them, and a clearance gauge, a 14 cm plate that comes down into the gap between two panels',
  labels: ['diagram', 'architecture diagram', 'layout board', 'flowchart', 'system map', 'boxes and lines', 'clearance', 'named error', 'layout check', 'diagram as code'], // prettier-ignore
  category: 'machine',
  stands: 'floor',
  front: 'x',
  from: '2026-11-28-open-diagram',
  box: () => [-0.2, 0, -0.5, 0.2, GY, 0.5],
  foot: () => [-0.2, -0.5, 0.2, 0.5],
  movers: () => [
    { name: 'gauge', pivot: [BX, GY, 0], does: [act('press', 'moveY', [-0.4, 0], 'its guide over the gap')], means: 'the clearance gauge: moveY 0 raised above the gap, −0.4 down in it' }, // prettier-ignore
    { name: 'links', pivot: [BX, B0, 0], does: [act('connect', 'reveal', [0, 1], 'the panels they join')], means: 'the lines between the panels, drawn in as they are routed' }, // prettier-ignore
  ],
  hot: ['gauge'],
  build(k, _p, o) {
    k.object('body', () => {
      for (const z of [-0.5, 0.4]) k.box(-0.2, 0, z, 0.2, 0.04, z + 0.1);
      for (const z of [-0.48, 0.42]) k.box(-BX, 0.04, z, BX, B0, z + 0.06);
      k.box(-BX, B0, -0.5, BX, B1, 0.5);
      for (const [z0, z1, y0, y1] of [
        [-0.45, -0.17, 0.85, 1.15],
        [0.17, 0.45, 0.85, 1.15],
        [-0.14, 0.14, 0.54, 0.74],
      ] as [number, number, number, number][]) {
        // prettier-ignore
        k.box(BX, y0, z0, BX + 0.04, y1, z1);
        k.line(
          [
            [BX + 0.041, y1 - 0.05, z0 + 0.02],
            [BX + 0.041, y1 - 0.05, z1 - 0.02],
          ],
          'soft',
        );
        k.line(
          [
            [BX + 0.041, y1 - 0.1, z0 + 0.03],
            [BX + 0.041, y1 - 0.1, z1 - 0.1],
          ],
          'faint',
        );
      }
    });
    k.moving('links', [BX, B0, 0], () => {
      k.line(
        [
          [0.001, 0.35, -0.31],
          [0.001, 0.14, -0.31],
          [0.001, 0.14, -0.14],
        ],
        'soft',
      );
      k.line(
        [
          [0.001, 0.35, 0.31],
          [0.001, 0.14, 0.31],
          [0.001, 0.14, 0.14],
        ],
        'soft',
      );
    });
    k.moving('gauge', [BX, GY, 0], () => k.box(0, -0.3, -GW, 0.045, 0, GW, { tier: toneOf(o, 'gauge') }));
  },
});

/** The diff board's face (x), its lowest and highest y, and the cursor's pivot height. */
const [DX, D0, D1] = [0.03, 0.4, 1.12];
const CY = 1.06;
/** The two hunks: the bands of the board that are visible in the diff (y from, y to). */
const HUNKS: [number, number][] = [[0.8, 0.95], [0.5, 0.62]]; // prettier-ignore

export const citationBoard = definePart({
  id: 'citation-board',
  name: 'Diff board with a citation cursor',
  depicts:
    'A standing board, 76 by 72 cm on two posts, ruled with numbered lines, two raised bands for the changed hunks, and a 24 cm cursor that slides down the line numbers to the cited one',
  labels: ['citation', 'diff', 'hunk', 'line number', 'file and line', 'cited line', 'line range', 'review comment', 'pull request', 'changed lines'], // prettier-ignore
  category: 'record',
  stands: 'floor',
  front: 'x',
  from: '2026-11-29-briefcheck',
  box: () => [-0.2, 0, -0.4, 0.2, D1 + 0.01, 0.4],
  foot: () => [-0.2, -0.4, 0.2, 0.4],
  movers: () => [
    { name: 'cursor', pivot: [DX, CY, 0], does: [act('slide', 'moveY', [-0.2, 0], 'the margin of the sheet')], means: 'the cursor bar: moveY 0 at the top line, −0.2 on a cited line inside a hunk' }, // prettier-ignore
  ],
  hot: ['cursor'],
  build(k, _p, o) {
    k.object('body', () => {
      for (const z of [-0.4, 0.3]) k.box(-0.2, 0, z, 0.2, 0.04, z + 0.1);
      for (const z of [-0.36, 0.3]) k.box(-DX, 0.04, z, DX, D0, z + 0.06);
      k.box(-DX, D0, -0.38, DX, D1, 0.38);
      for (const [y0, y1] of HUNKS) k.box(DX, y0, -0.32, DX + 0.03, y1, 0.32);
      for (let i = 0; i < 13; i++) {
        const y = 0.44 + i * 0.05;
        k.line([[DX + 0.001, y, -0.34], [DX + 0.001, y, -0.3]], 'soft'); // prettier-ignore
        if (HUNKS.every(([y0, y1]) => y < y0 || y > y1)) k.line([[DX + 0.001, y, -0.28], [DX + 0.001, y, 0.3]], 'faint'); // prettier-ignore
      }
    });
    // The cursor: a marker over the line numbers that slides down to the cited line, not a bar over the board.
    k.moving('cursor', [DX, CY, 0], () => k.box(0, -0.03, -0.37, 0.07, 0.03, -0.13, { tier: toneOf(o, 'cursor') }));
  },
});
