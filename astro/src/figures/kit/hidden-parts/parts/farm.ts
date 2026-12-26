// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act, rides } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';

/** Things in a farmyard: a grain bin that shows how full it is. */

/** The bin's half width, its legs' top, the body's top, the walls' thickness and the ridge of its roof. */
const [H, LEG, TOP, T, RIDGE] = [0.5, 0.45, 1.6, 0.04, 1.82];
/** The window in the front: half width, sill and head. */
const [WZ, SILL, HEAD] = [0.25, 0.55, 1.52];
/** The grain's floor and the height of a full column: its brim is the line no total passes. */
const [Y0, FULL] = [0.56, 0.9];
/** How far the discharge gate draws out. */
const DRAW = 0.24;
/** The face of the front wall the level marker rides on, and the marker's line on it. */
const [FACE, MZ] = [H, 0.37];

export const grainBin = definePart({
  id: 'grain-bin',
  name: 'Farm grain bin with a level window',
  depicts:
    'A farmyard grain bin, 1 m square and 1.86 m high: a planked box on four braced legs over a tapered hopper with a sliding discharge gate, a pitched roof and a ladder. A tall window in its front shows the grain, a line at the brim marks the most it may hold, and a marker on the wall rides the level',
  labels: ['grain bin', 'silo', 'sum', 'running total', 'budget', 'brim', 'capacity', 'accumulator', 'level', 'store', 'farm', 'harvest'], // prettier-ignore
  category: 'storage',
  stands: 'floor',
  front: 'x',
  from: '2026-12-26-hoelder-budget-kernels',
  box: () => [-H - 0.01, 0, -H - 0.02, FACE + 0.017, RIDGE + 0.04, H + 0.02],
  foot: () => [-H, -H, H, H],
  movers: () => {
    const fills = act('fill', 'scaleY', [0, 1], 'the walls of the bin that hold it');
    const reach: [number, number, number, number, number, number] = [-0.14, 0.14, -0.14, 0.14, 0.17, 0.14 + DRAW];
    return [
      { name: 'level', pivot: [0.26, Y0, 0], does: [fills], means: 'the grain seen through the window: scaleY 0..1 of a full column, 1 at the brim line' }, // prettier-ignore
      { name: 'mark', pivot: [FACE, Y0, MZ], does: [rides({ ...fills, by: 'the grain it floats on' }, 'level', FULL, 'moveY')], means: 'the level marker on the front wall: moveY is the height of the grain (a full column times its scaleY)' }, // prettier-ignore
      { name: 'gate', pivot: [0, 0.155, 0], does: [act('slide', 'moveZ', [0, DRAW], 'the runners under the spout')], reach, means: 'the discharge gate under the spout: moveZ 0 shut, 0.24 drawn out to empty the bin' }, // prettier-ignore
    ];
  },
  hot: ['mark'],
  build(k, _p, o) {
    k.object('body', () => {
      for (const x of [-H, H - 0.07]) for (const z of [-H, H - 0.07]) k.box(x, 0, z, x + 0.07, LEG, z + 0.07);
      for (const [a, b] of [[0.04, 0.4], [0.4, 0.04]] as const) k.line([[-H + 0.07, a, H - 0.035], [H - 0.07, b, H - 0.035]], 'faint'); // prettier-ignore
      // The hopper under the body and the spout the grain leaves by.
      k.slab([[-0.09, 0.22], [0.09, 0.22], [H - 0.09, LEG], [-H + 0.09, LEG]], -0.34, 0.34); // prettier-ignore
      k.box(-0.08, 0.17, -0.08, 0.08, 0.22, 0.08);
      // The body round its hollow: a floor, the back, the two sides and a front split by the window.
      k.box(-H + T, LEG, -H + T, H - T, LEG + 0.03, H - T);
      k.box(-H, LEG, -H, -H + T, TOP, H);
      for (const z of [-H, H - T]) k.box(-H + T, LEG, z, H - T, TOP, z + T);
      k.box(H - T, LEG, -H, FACE, TOP, -WZ);
      k.box(H - T, LEG, WZ, FACE, TOP, H);
      k.box(H - T, LEG, -WZ, FACE, SILL, WZ);
      k.box(H - T, HEAD, -WZ, FACE, TOP, WZ);
      // Planks on the side, the brim rail across the window up to the marker's track, and a scale under it.
      for (let y = LEG + 0.23; y < TOP - 0.1; y += 0.23) k.line([[-H, y, H + 0.001], [H, y, H + 0.001]], 'faint'); // prettier-ignore
      k.box(FACE, Y0 + FULL - 0.012, -H + 0.03, FACE + 0.014, Y0 + FULL + 0.012, WZ + 0.01);
      k.line(
        [
          [FACE + 0.001, Y0 + FULL, WZ + 0.04],
          [FACE + 0.001, Y0 + FULL, H - 0.02],
        ],
        'edge',
      );
      for (let i = 0; i < 5; i++) k.line([[FACE + 0.001, Y0 + (i * FULL) / 5, -H + 0.05], [FACE + 0.001, Y0 + (i * FULL) / 5, -H + 0.13]], 'soft'); // prettier-ignore
      // The roof with its ridge cap.
      k.slab([[-H - 0.01, TOP], [H + 0.01, TOP], [0, RIDGE]], -H - 0.02, H + 0.02); // prettier-ignore
      k.box(-0.06, RIDGE, -0.14, 0.06, RIDGE + 0.04, 0.14);
    });
    k.object('ladder', () => {
      for (const x of [-0.16, 0.08]) k.box(x, 0, H + 0.004, x + 0.025, TOP - 0.06, H + 0.02);
      for (let y = 0.2; y < TOP - 0.1; y += 0.17) k.line([[-0.135, y, H + 0.012], [0.08, y, H + 0.012]], 'edge'); // prettier-ignore
    });
    // The grain in the hollow: its surface, and kernels scattered over the face the window shows.
    k.moving('level', [0.26, Y0, 0], () => {
      k.box(-0.11, 0, -WZ + 0.02, 0.11, FULL, WZ - 0.02);
      for (let row = 0; row < 13; row++)
        for (let col = 0; col < 6; col++) {
          const [y, z] = [0.04 + row * 0.066, -WZ + 0.05 + col * 0.072 + (row % 2) * 0.034];
          const lean = (row + col) % 3 ? 0.018 : -0.018;
          k.line(
            [
              [0.111, y, z],
              [0.111, y + lean, z + 0.026],
            ],
            'soft',
          );
        }
    });
    k.moving('mark', [FACE, Y0, MZ], () => {
      const tier = toneOf(o, 'mark');
      k.box(0.004, -0.06, -0.1, 0.016, 0.06, 0.1, { tier });
      k.line(
        [
          [0.017, 0, -0.14],
          [0.017, 0, 0.06],
        ],
        tier,
      );
      k.line(
        [
          [0.017, 0.03, -0.07],
          [0.017, 0, -0.14],
          [0.017, -0.03, -0.07],
        ],
        tier,
      );
    });
    k.moving('gate', [0, 0.155, 0], () => {
      k.box(-0.11, -0.012, -0.11, 0.11, 0.008, 0.11);
      k.box(-0.03, -0.012, 0.11, 0.03, 0.008, 0.14);
    });
  },
});
