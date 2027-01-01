import { act, rides } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';
import type { Pen, Tier, V3 } from '../pen.ts';

/** A grower's glasshouse with its front glass off: strawberry plants on the staging, joined by the runners that
 *  show which plant was rooted from which. */

/** The house's half length and half depth, its wall, eaves and ridge, and the staging's underside and top. */
const [HX, HZ, WALL, EAVE, RIDGE, SU, ST] = [0.8, 0.35, 0.3, 1.25, 1.6, 0.66, 0.7];
/** The three pots along the staging: the mother, the daughter joined to her, the daughter cut off. */
const [MX, DX, FX] = [-0.6, -0.08, 0.36];
/** A pot's height: the top of its rim above the staging. */
const PH = 0.14;
const LIFT = 0.24;

/** One serrated leaflet about (0, 0), its tip up, turned by `a` and set out along it. */
const leaflet = (a: number, r: number): [number, number][] => {
  const PTS: [number, number][] = [[0, 0], [0.5, 0.3], [0.4, 0.45], [0.6, 0.7], [0.3, 0.75], [0, 1], [-0.3, 0.75], [-0.6, 0.7], [-0.4, 0.45], [-0.5, 0.3]]; // prettier-ignore
  return PTS.map(([u, v]) => [r * (u * Math.cos(a) - v * Math.sin(a)), r * (u * Math.sin(a) + v * Math.cos(a))]);
};

/** A potted strawberry about its pot's foot at (0, 0, 0): each leaf is three leaflets on a stalk. */
function plant(k: Pen, leaves: readonly V3[]): void {
  k.lathe(0, 0, 0, [[0, 0], [0.065, 0], [0.085, 0.11], [0.098, 0.11], [0.098, PH], [0, PH]]); // prettier-ignore
  for (const [x, y, z] of leaves) {
    k.line([[x * 0.3, PH, z * 0.3], [x, y, z + 0.018]], 'soft'); // prettier-ignore
    k.at([x, y, z], 0, () => {
      for (const [a, dz] of [[0, 0], [1.9, 0.006], [-1.9, 0.012]] as [number, number][]) k.slab(leaflet(a, 0.075), dz, dz + 0.003); // prettier-ignore
    });
  }
}

/** A runner along `pts`: three lines a finger wide, drawn a stretch at a time, so a trace grows along it. */
function runner(k: Pen, pts: readonly V3[], tier: Tier): void {
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]];
    if (!a || !b) continue;
    k.line([a, b], tier);
    k.line([[a[0], a[1] + 0.009, a[2]], [b[0], b[1] + 0.009, b[2]]], tier); // prettier-ignore
    k.line([[a[0], a[1] + 0.018, a[2]], [b[0], b[1] + 0.018, b[2]]], tier); // prettier-ignore
  }
}

export const strawberryGlasshouse = definePart({
  id: 'strawberry-glasshouse',
  name: 'Strawberry glasshouse',
  depicts:
    'A grower’s glasshouse 1.6 m long, 70 cm deep and 1.6 m to the ridge with its front glass off: a low brick wall, glazing bars, a gabled roof, and a staging with three potted strawberries, a mother plant, a daughter joined to her by a runner and a second daughter whose runner is snipped',
  labels: ['glasshouse', 'greenhouse', 'strawberry', 'runner', 'propagation', 'source', 'provenance', 'lineage', 'derived from', 'memory', 'nursery', 'plants'], // prettier-ignore
  category: 'machine',
  stands: 'floor',
  front: 'z',
  from: '2026-12-29-cascading-forgetting',
  box: () => [-HX - 0.015, 0, -HZ - 0.015, HX + 0.015, RIDGE + 0.025, HZ + 0.015],
  foot: () => [-HX - 0.015, -HZ - 0.015, HX + 0.015, HZ + 0.015],
  movers: () => {
    const up = act('lift', 'moveY', [0, LIFT], 'the staging it stands on, by the grower’s hands');
    const trace = act('trace', 'reveal', [0, 1], 'the runner from the mother’s crown to the daughter’s pot');
    return [
      { name: 'mother', pivot: [MX, ST, 0], does: [up], means: 'the mother pot: moveY 0 on the staging, up to 0.24 lifted out' }, // prettier-ignore
      { name: 'daughter', pivot: [DX, ST, 0], does: [rides(up, 'mother')], means: 'the daughter joined by the runner: comes up with her mother' }, // prettier-ignore
      { name: 'runner', pivot: [MX, ST, 0], does: [trace, rides(up, 'mother')], means: 'the runner from mother to daughter: traced along, and lifted with them' }, // prettier-ignore
    ];
  },
  hot: ['runner'],
  build(k, _p, o) {
    k.object('body', () => {
      // The low wall at the back and the far end, and the sills of the two open sides.
      k.box(-HX, 0, -HZ, HX, WALL, -HZ + 0.04);
      k.box(-HX, 0, -HZ + 0.04, -HX + 0.04, WALL, HZ);
      for (const y of [0.1, 0.2]) k.line([[-HX + 0.04, y, -HZ + 0.041], [HX, y, -HZ + 0.041]], 'faint'); // prettier-ignore
      k.box(-HX + 0.04, 0, HZ - 0.03, HX, 0.05, HZ);
      // Corner posts, the back glazing bars and the eave rail on them, the far end's middle bar.
      for (const x of [-HX, HX - 0.03]) {
        k.box(x, 0, HZ, x + 0.03, EAVE, HZ + 0.015);
        k.box(x, WALL, -HZ, x + 0.03, EAVE, -HZ + 0.03);
      }
      for (const x of [-0.27, 0.27]) k.box(x - 0.01, WALL, -HZ, x + 0.01, EAVE, -HZ + 0.02);
      k.box(-HX, EAVE, -HZ, HX, EAVE + 0.03, -HZ + 0.03);
      k.box(-HX, WALL, -0.01, -HX + 0.02, EAVE, 0.01);
      // The two gables and the ridge between them.
      const gable: [number, number][] = [[-HZ, EAVE], [0, RIDGE], [HZ, EAVE], [HZ - 0.035, EAVE], [0, RIDGE - 0.035], [-HZ + 0.035, EAVE]]; // prettier-ignore
      for (const x of [-HX + 0.015, HX - 0.015]) k.at([x, 0, 0], Math.PI / 2, () => k.slab(gable, -0.012, 0.012));
      k.box(-HX, RIDGE, -0.012, HX, RIDGE + 0.025, 0.012);
      // The staging: a slab of bench on four legs, a board along its front.
      k.box(-0.72, SU, -0.2, 0.72, ST, 0.2);
      for (const x of [-0.7, 0.66]) for (const z of [-0.18, 0.14]) k.box(x, 0, z, x + 0.04, SU, z + 0.04);
      k.line([[-0.72, SU + 0.02, 0.201], [0.72, SU + 0.02, 0.201]], 'faint'); // prettier-ignore
      // A hand fork left lying on the staging: a handle, a neck and three tines.
      k.box(-0.44, ST, -0.14, -0.34, ST + 0.025, -0.115);
      k.line([[-0.34, ST + 0.012, -0.127], [-0.29, ST + 0.012, -0.127]], 'edge'); // prettier-ignore
      k.line([[-0.29, ST + 0.012, -0.155], [-0.29, ST + 0.012, -0.099]], 'edge'); // prettier-ignore
      for (const z of [-0.155, -0.127, -0.099]) k.line([[-0.29, ST + 0.012, z], [-0.24, ST + 0.012, z]], 'edge'); // prettier-ignore
      // The daughter whose runner is snipped: she stays, with her stub of it.
      k.at([FX, ST, 0], 0, () => plant(k, [[-0.07, 0.26, 0.03], [0.08, 0.3, -0.04], [0.04, 0.21, 0.09]])); // prettier-ignore
      runner(k, [[FX - 0.09, ST + PH, 0.09], [FX - 0.14, ST + 0.11, 0.15], [FX - 0.18, ST + 0.05, 0.17]], 'edge'); // prettier-ignore
    });
    k.moving('mother', [MX, ST, 0], () => {
      plant(k, [[-0.11, 0.3, 0.02], [0.08, 0.36, -0.05], [-0.02, 0.46, -0.02], [0.1, 0.24, 0.06], [-0.07, 0.21, 0.1]]); // prettier-ignore
      // Her fruit, hung over the rim.
      for (const x of [-0.055, 0.015]) {
        k.line([[x, PH, 0.04], [x, PH + 0.02, 0.1], [x, 0.1, 0.125]], 'soft'); // prettier-ignore
        k.lathe(x, 0.045, 0.125, [
          [0, 0],
          [0.018, 0.02],
          [0.024, 0.045],
          [0, 0.055],
        ]);
      }
    });
    k.moving('daughter', [DX, ST, 0], () => {
      plant(k, [[-0.06, 0.25, 0.03], [0.07, 0.31, -0.04], [0.05, 0.21, 0.09]]); // prettier-ignore
      runner(
        k,
        [
          [0.09, PH, 0.09],
          [0.14, 0.11, 0.15],
          [0.18, 0.05, 0.17],
        ],
        'edge',
      );
    });
    k.moving('runner', [MX, ST, 0], () => {
      const PATH: V3[] = [[0.08, PH + 0.01, 0.1], [0.13, 0.22, 0.14], [0.18, 0.2, 0.17], [0.22, 0.12, 0.19], [0.26, 0.05, 0.2], [0.33, 0.03, 0.2], [0.38, 0.08, 0.18], [0.42, 0.13, 0.14], [0.45, PH + 0.01, 0.09]]; // prettier-ignore
      runner(k, PATH, toneOf(o, 'runner', 'soft'));
    });
  },
});
