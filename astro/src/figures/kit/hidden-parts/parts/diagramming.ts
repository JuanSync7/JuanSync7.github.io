// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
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
    { name: 'gauge', pivot: [BX, GY, 0], motions: ['moveY'], means: 'the clearance gauge: moveY 0 raised above the gap, −0.4 down in it' }, // prettier-ignore
    { name: 'links', pivot: [BX, B0, 0], motions: ['reveal'], means: 'the lines between the panels, drawn in as they are routed' }, // prettier-ignore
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
    const tier = toneOf(o, 'gauge');
    k.moving('gauge', [BX, GY, 0], () => {
      k.box(0, -0.3, -GW, 0.045, 0, GW, tier === 'hot' ? { fill: 'signal', tier } : { tier });
    });
  },
});
