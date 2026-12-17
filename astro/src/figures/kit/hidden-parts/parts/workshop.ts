// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act, rides } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';
import type { Pen, Tier } from '../pen.ts';

/** A rolling tool chest: drawers of tools, one pulled out with the spanner the job may use. */

/** The body's back and front (x), half-width (z), plinth and top; the drawer bands, bottom to top. */
const [X0, X1, Z, Y0, Y1] = [-0.23, 0.23, 0.36, 0.12, 0.98];
const BANDS: [number, number][] = [[0.14, 0.36], [0.38, 0.56], [0.58, 0.72], [0.74, 0.84], [0.86, 0.95]]; // prettier-ignore
/** The open drawer (an index into BANDS) and its travel. */
const OPEN = 3;
const OUT = 0.32;
const [OA, OB] = BANDS[OPEN] ?? [0, 0];

const front = (k: Pen, x: number, a: number, b: number, tier: Tier = 'edge'): void => {
  k.box(x - 0.015, a, -Z + 0.03, x, b, Z - 0.03, { tier });
  k.box(x, (a + b) / 2 - 0.008, -0.15, x + 0.02, (a + b) / 2 + 0.008, 0.15, { tier: 'soft' });
};

export const toolChest = definePart({
  id: 'tool-chest',
  name: 'Rolling tool chest',
  depicts:
    'A workshop’s rolling tool chest, 46 by 72 cm and 1.06 m high on four castors: five drawers of tools with long pulls, a handle bar on each side, and one drawer slid out on its runners with a spanner lying in it. Which drawers a worker may open is the list of tools a job is allowed',
  labels: ['toolbox', 'tool chest', 'tools', 'allowed tools', 'tool list', 'permissions', 'capabilities', 'workshop', 'kit', 'what it may use', 'tool access', 'spanner'], // prettier-ignore
  category: 'storage',
  stands: 'floor',
  front: 'x',
  from: '2026-12-17-agents-across-a-company',
  box: () => [X0, 0, -Z - 0.075, X1 + 0.025, Y1 + 0.03, Z + 0.075],
  foot: () => [X0, -Z, X1, Z],
  movers: () => [
    { name: 'drawer', pivot: [0, 0, 0], does: [act('slide', 'moveX', [0, OUT], 'its runners in the chest')], means: 'the fourth drawer: moveX 0..0.32 pulls it out' }, // prettier-ignore
    { name: 'spanner', pivot: [0, OA + 0.01, 0], does: [rides(act('slide', 'moveX', [0, OUT], 'the drawer it lies in'), 'drawer')], means: 'the spanner in the open drawer, riding it' }, // prettier-ignore
  ],
  hot: ['spanner'],
  build(k, _p, o) {
    k.object('body', () => {
      for (const [x, z] of [
        [X0 + 0.05, -Z + 0.05],
        [X0 + 0.05, Z - 0.05],
        [X1 - 0.05, -Z + 0.05],
        [X1 - 0.05, Z - 0.05],
      ] as const) {
        // prettier-ignore
        k.cyl(x, 0, z, 0.04, 0.06);
        k.box(x - 0.02, 0.06, z - 0.02, x + 0.02, Y0, z + 0.02);
      }
      k.box(X0, Y0, -Z, X1, Y0 + 0.02, Z);
      k.box(X0, Y0 + 0.02, -Z, X1 - 0.015, Y1, -Z + 0.02);
      k.box(X0, Y0 + 0.02, Z - 0.02, X1 - 0.015, Y1, Z);
      k.box(X0, Y0 + 0.02, -Z + 0.02, X0 + 0.02, Y1, Z - 0.02);
      k.box(X0, Y1, -Z, X1, Y1 + 0.03, Z);
      // Filled round the open drawer's band, a hollow the drawer runs in.
      k.box(X0 + 0.02, Y0 + 0.02, -Z + 0.02, X1 - 0.015, OA - 0.01, Z - 0.02);
      k.box(X0 + 0.02, OB + 0.01, -Z + 0.02, X1 - 0.015, Y1, Z - 0.02);
      BANDS.forEach(([a, b], i) => i !== OPEN && front(k, X1, a, b));
      // The handle bar on its side.
      for (const s of [-1, 1]) {
        for (const y of [0.55, 0.95]) k.box(-0.02, y - 0.015, Math.min(s * Z, s * (Z + 0.05)), 0.02, y + 0.015, Math.max(s * Z, s * (Z + 0.05))); // prettier-ignore
        k.tube(
          [
            [0, 0.55, s * (Z + 0.06)],
            [0, 0.95, s * (Z + 0.06)],
          ],
          0.012,
        );
      }
    });
    k.moving('drawer', [0, 0, 0], () => {
      front(k, X1, OA, OB);
      const [z0, z1] = [-Z + 0.035, Z - 0.035];
      k.box(X0 + 0.04, OA - 0.005, z0, X1 - 0.015, OA + 0.005, z1);
      k.box(X0 + 0.04, OA + 0.005, z0, X1 - 0.015, OB - 0.02, z0 + 0.01);
      k.box(X0 + 0.04, OA + 0.005, z1 - 0.01, X1 - 0.015, OB - 0.02, z1);
      k.box(X0 + 0.04, OA + 0.005, z0 + 0.01, X0 + 0.05, OB - 0.02, z1 - 0.01);
      // A screwdriver beside the spanner.
      k.box(0.08, OA + 0.005, 0.165, 0.17, OA + 0.035, 0.195);
      k.box(-0.08, OA + 0.014, 0.177, 0.08, OA + 0.02, 0.183);
    });
    k.moving('spanner', [0, OA + 0.01, 0], () => {
      const tier = toneOf(o, 'spanner');
      k.box(-0.11, -0.005, -0.08, 0.09, 0.003, -0.06, { tier });
      for (const x of [-0.13, 0.11]) k.cyl(x, -0.005, -0.07, 0.025, 0.008, { tier });
      for (const x of [-0.13, 0.11]) k.circle([x, 0.004, -0.07], 0.012, 'y', tier, 12);
    });
  },
});
