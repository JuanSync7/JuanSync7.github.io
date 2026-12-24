// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act, rides } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';

/** An inference accelerator chassis at its real size: four matrix-unit sleds in a row, one drawn out. */

/** The chassis half-width, half-depth and height; the sled's half-width, its height range and depth. */
const [CW, CD, CH] = [0.22, 0.275, 0.3];
const [SW, SY0, SY1, SD] = [0.04, 0.08, 0.26, 0.16];
const SX = [-0.15, -0.05, 0.05, 0.15];
/** The first sled's x: the one that draws out. */
const S0 = -0.15;

export const npuChassis = definePart({
  id: 'npu-chassis',
  name: 'Accelerator chassis',
  depicts:
    'A bench inference-accelerator chassis, 44 by 30 by 55 cm: four matrix-unit sleds in a row on its face (+z) with a handle each, a fan strip and a status panel under them, vents on top; the first sled draws out 18 cm, the die on its top',
  labels: ['NPU', 'accelerator', 'matrix unit', 'inference engine', 'compute unit', 'hardware design', 'chassis', 'systolic array', 'tensor engine', 'LLM hardware'], // prettier-ignore
  category: 'machine',
  stands: 'any',
  front: 'z',
  from: '2026-12-05-tesseract-npu',
  box: () => [-CW, 0, -CD, CW, CH, CD],
  foot: () => [-CW, -CD, CW, CD],
  movers: () => [
    {
      name: 'unit',
      pivot: [S0, SY0, CD],
      does: [act('slide', 'moveZ', [0, 0.18], 'its slot in the chassis')],
      reach: [S0 - SW, SY0, CD - SD, S0 + SW, SY1, CD + 0.2],
      means: 'the first matrix-unit sled: moveZ 0 seated, 0.18 drawn out of its slot',
    },
    {
      name: 'die',
      pivot: [S0, SY0, CD],
      does: [rides(act('slide', 'moveZ', [0, 0.18], 'the sled it is mounted on'), 'unit')],
      reach: [S0 - SW, SY0, CD - SD, S0 + SW, SY1, CD + 0.2],
      means: 'the matrix unit’s die on the sled’s top, its array of cells: moves with the sled (the same moveZ)',
    },
  ],
  hot: ['die'],
  build(k, _p, o) {
    k.object('body', () => {
      // The body round the first sled's slot, so the sled stands in a cavity and not inside the solid.
      k.box(-CW, 0, -CD, CW, CH, CD - SD);
      k.box(-CW, 0, CD - SD, CW, SY0, CD);
      k.box(-CW, SY1, CD - SD, CW, CH, CD);
      k.box(-CW, SY0, CD - SD, S0 - SW, SY1, CD);
      k.box(S0 + SW, SY0, CD - SD, CW, SY1, CD);
      for (const x of SX.slice(1)) {
        k.rect('z', CD + 0.001, x - SW, SY0, x + SW, SY1, 'soft');
        k.rect('z', CD + 0.001, x - 0.015, SY0 + 0.07, x + 0.015, SY0 + 0.085, 'faint');
      }
      for (let i = 0; i < 4; i++) k.line([[-CW + 0.02, 0.02 + i * 0.005, CD + 0.001], [CW - 0.02, 0.02 + i * 0.005, CD + 0.001]], 'faint'); // prettier-ignore
      for (let i = 0; i < 8; i++) k.line([[-0.2 + i * 0.05, CH + 0.001, -0.2], [-0.2 + i * 0.05, CH + 0.001, 0.2]], 'faint'); // prettier-ignore
    });
    const top = SY1 - SY0 - 0.015;
    k.moving('unit', [S0, SY0, CD], () => {
      k.box(-SW, 0, -SD, SW, top, 0.01);
      k.rect('z', 0.011, -0.015, 0.07, 0.015, 0.085, 'faint');
    });
    // The die on the sled's top, clear of the slot over it, ruled into its array of cells.
    const tier = toneOf(o, 'die', 'soft');
    k.moving('die', [S0, SY0, CD], () => {
      k.box(-0.03, top, -0.13, 0.03, top + 0.012, -0.02, { tier: toneOf(o, 'die') });
      for (let i = 1; i < 4; i++) k.line([[-0.028, top + 0.013, -0.13 + i * 0.0275], [0.028, top + 0.013, -0.13 + i * 0.0275]], tier); // prettier-ignore
      k.line([[0, top + 0.013, -0.128], [0, top + 0.013, -0.022]], tier); // prettier-ignore
    });
  },
});
