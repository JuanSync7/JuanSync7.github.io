// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';

/** A copy stand: a camera on a column photographing a drawing laid on the baseboard, two lamps flashing. */

/** The baseboard's half-depth (x), half-width (z) and top; the column's x, radius and top. */
const [BX, BZ, BT] = [0.24, 0.3, 0.02];
const [CX, CR, CTOP] = [-0.19, 0.02, 0.9];
/** The camera's carriage height on the column at rest; the lamps' z and the shades' bottom. */
const [CY, LZ, LY] = [0.62, 0.24, 0.42];
/** The drawing's centre (x), half-length (x) and half-width (z), under the lens. */
const [SX, SL, SW] = [0.04, 0.12, 0.09];

export const copyStand = definePart({
  id: 'copy-stand',
  name: 'Copy stand with a camera',
  depicts:
    'A photographer’s copy stand, 48 by 60 cm and 90 cm high: a baseboard, a column at its back with a camera on a sliding carriage looking straight down, two lamps on rods either side, and a drawing laid flat under the lens. Every drawing is photographed the same way, from the same height, under the same light',
  labels: ['camera', 'copy stand', 'photograph', 'take a picture', 'screenshot', 'snapshot', 'visual check', 'audit', 'figure audit', 'browser test', 'capture', 'flash'], // prettier-ignore
  category: 'machine',
  stands: 'top',
  front: 'x',
  from: '2026-12-21-how-i-draw-figures',
  box: () => [-BX, 0, -BZ, BX, CTOP, BZ],
  foot: () => [-BX, -BZ, BX, BZ],
  movers: () => [
    { name: 'camera', pivot: [CX, CY, 0], does: [act('lift', 'moveY', [0, 0.15], 'its carriage on the column')], means: 'the camera on its carriage: moveY 0 at shooting height, up to 0.15 raised' }, // prettier-ignore
    { name: 'sheet', pivot: [SX, BT, 0], does: [act('slide', 'moveZ', [0, 0.1], 'the baseboard it lies on')], means: 'the drawing under the lens: moveZ 0 squared up, 0.1 slid aside for the next' }, // prettier-ignore
    { name: 'flash', pivot: [CX, LY, 0], does: [act('blink', 'reveal', [0, 1], 'the lamps’ bulbs')], means: 'the lamps’ flash, light falling on the drawing: 0 dark, 1 lit' }, // prettier-ignore
  ],
  hot: ['sheet'],
  build(k, _p, o) {
    k.object('stand', () => {
      k.box(-BX, 0, -BZ, BX, BT, BZ);
      k.rect('y', BT + 0.001, -0.12, -0.2, 0.2, 0.2, 'faint');
      k.cyl(CX, BT, 0, CR, CTOP - BT);
      k.cyl(CX, BT, 0, 0.05, 0.015);
      for (const z of [-LZ, LZ]) {
        k.cyl(CX, BT, z, 0.008, LY - BT);
        k.cyl(CX, LY, z, 0.05, 0.06, { r2: 0.015 });
      }
    });
    k.moving('camera', [CX, CY, 0], () => {
      k.box(CR + 0.001, -0.05, -0.04, 0.06, 0.05, 0.04);
      k.box(0.06, -0.015, -0.02, 0.17, 0.015, 0.02);
      k.box(0.17, -0.06, -0.07, 0.29, 0.03, 0.07);
      k.box(0.2, 0.03, -0.03, 0.26, 0.06, 0.03);
      k.cyl(0.23, -0.12, 0, 0.03, 0.06);
      k.circle([0.23, -0.121, 0], 0.02, 'y', 'soft', 16);
      k.rect('x', 0.291, -0.04, -0.05, 0.01, 0.05, 'soft');
    });
    k.moving('sheet', [SX, BT, 0], () => {
      const tier = toneOf(o, 'sheet');
      k.box(-SL, 0.001, -SW, SL, 0.003, SW, { tier });
      // The drawing on it: a box in three faces, as a figure is drawn.
      const y = 0.004;
      k.line([[-0.06, y, -0.04], [0.02, y, -0.06], [0.07, y, -0.01], [0.07, y, 0.05], [-0.01, y, 0.07], [-0.06, y, 0.02], [-0.06, y, -0.04]], tier); // prettier-ignore
      k.line([[-0.06, y, -0.04], [0, y, 0.01], [0.07, y, -0.01]], tier); // prettier-ignore
      k.line([[0, y, 0.01], [-0.01, y, 0.07]], tier); // prettier-ignore
    });
    k.moving('flash', [CX, LY, 0], () => {
      for (const s of [-1, 1])
        for (const dz of [-0.03, 0, 0.03]) k.line([[0.03, -0.01, s * LZ + dz], [0.2, -0.3, s * (LZ - 0.12) + dz]], 'faint'); // prettier-ignore
    });
  },
});
