// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';

/** Things that squeeze a load smaller: a vertical baler, whose platen comes down on a bale of loose stock. */

/** The baler's half width (x) and half depth (z), the head's underside, the platen's half sides and the bale's top. */
const [HX, HZ, HEAD, PX, PZ, BALE] = [0.4, 0.36, 1.5, 0.3, 0.26, 0.65];
/** The platen hangs from the head by its rod: its top and underside, below the head. */
const [PT, PB] = [-0.51, -0.65];

export const baler = definePart({
  id: 'baler',
  name: 'Vertical baler',
  depicts:
    'A vertical baler for loose stock, 80 by 72 cm and 1.62 m high: four posts and a base round a baling chamber, a head with a hydraulic cylinder on top, a bale of stock strapped in the chamber, and a platen on a rod that comes down on the bale and presses it, with a small tag on the platen',
  labels: ['baler', 'compress', 'compression', 'codec', 'pack', 'packed', 'lossless', 'squeeze', 'compactor', 'shrink', 'smaller', 'weights', 'press the load'], // prettier-ignore
  category: 'machine',
  stands: 'floor',
  front: 'x',
  from: '2026-12-19-amafloat',
  box: () => [-HX, 0, -HZ, HX, HEAD + 0.22, HZ],
  foot: () => [-HX, -HZ, HX, HZ],
  movers: () => [
    { name: 'platen', pivot: [0, HEAD, 0], does: [act('press', 'moveY', [-0.2, 0], 'its rod down the chamber')], means: 'the platen on its rod: moveY 0 raised, −0.2 pressed down on the bale' }, // prettier-ignore
    { name: 'tag', pivot: [0, HEAD, 0], does: [act('press', 'moveY', [-0.2, 0], 'the platen it is fixed to')], means: 'the tag on the platen front: it comes down with the platen, the same moveY' }, // prettier-ignore
  ],
  hot: ['tag'],
  build(k, _p, o) {
    k.object('body', () => {
      k.box(-HX, 0, -HZ, HX, 0.1, HZ);
      for (const x of [-HX, HX - 0.06]) for (const z of [-HZ, HZ - 0.06]) k.box(x, 0.1, z, x + 0.06, HEAD, z + 0.06);
      k.box(-HX, 0.1, -HZ, HX, HEAD, -HZ + 0.03);
      k.box(-HX, 0.1, -HZ, -HX + 0.03, HEAD, HZ);
      k.box(-HX, HEAD, -HZ, HX, HEAD + 0.12, HZ);
      k.cyl(0, HEAD + 0.12, 0, 0.07, 0.1);
      k.box(-0.28, 0.1, -0.24, 0.28, BALE, 0.24);
      for (const y of [0.24, 0.38, 0.52]) k.line([[0.28 + 0.001, y, -0.24], [0.28 + 0.001, y, 0.24]], 'faint'); // prettier-ignore
      for (const z of [-0.12, 0.12]) {
        const s: [number, number, number][] = [[0.281, 0.1, z], [0.281, BALE + 0.001, z], [0, BALE + 0.001, z], [-0.28, BALE + 0.001, z]]; // prettier-ignore
        k.line(s, 'soft');
      }
    });
    k.moving('platen', [0, HEAD, 0], () => {
      k.cyl(0, PT, 0, 0.04, -PT);
      k.box(-PX, PB, -PZ, PX, PT, PZ);
    });
    // The tag fixed to the platen's front: a card with two lines written on it, a hair proud of the face.
    const tier = toneOf(o, 'tag');
    const [x, a, b] = [PX + 0.001, PB + 0.02, PT - 0.02];
    k.moving('tag', [0, HEAD, 0], () => {
      k.rect('x', x, a, -0.2, b, 0.2, tier);
      k.line(
        [
          [x, a + 0.035, -0.14],
          [x, a + 0.035, 0.14],
        ],
        tier,
      );
      k.line(
        [
          [x, a + 0.07, -0.14],
          [x, a + 0.07, 0.04],
        ],
        tier,
      );
    });
  },
});
