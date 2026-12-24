// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act } from '../actions.ts';
import { definePart } from '../part.ts';
import type { V3 } from '../pen.ts';

/** Things that put a number on a load: a weighbridge with its dial standing behind the deck. */

/** The deck's half length and half width, its top height; the ramps and the apron round it. */
const [HX, HZ, DY, RAMP, APRON] = [1.0, 0.5, 0.19, 0.13, 0.1];
/** The dial: its centre on the face, the scale's radius, the case round it, and the post's foot. */
const [DX, DYC, DZ, R, CASE] = [0.7, 1.2, -0.55, 0.28, 0.33];
const DIAL: V3 = [DX, DYC, DZ + 0.04];
/** The dial's face turns a reading v (0..1) to an angle: 150° at zero, 30° at full scale; the limit is marked at LIMIT. */
const angle = (v: number): number => ((150 - 120 * v) * Math.PI) / 180;
const LIMIT = 0.3;
const at = (r: number, v: number): V3 => [DX + r * Math.cos(angle(v)), DYC + r * Math.sin(angle(v)), DZ + 0.041];

/** The limit written under the dial, "15", in strokes: a 6 cm tall one, then a five. */
const GLYPHS: V3[][] = [
  [[-0.035, -0.12, 0], [-0.035, -0.06, 0]],
  [[0.045, -0.06, 0], [0.005, -0.06, 0], [0.005, -0.09, 0], [0.045, -0.09, 0], [0.045, -0.12, 0], [0.005, -0.12, 0]],
]; // prettier-ignore

export const weighbridge = definePart({
  id: 'weighbridge',
  name: 'Weighbridge',
  depicts:
    'A weighbridge for loads, 2 m long and 1 m wide: a steel deck 19 cm high with cross ribs, a ramp at each end and a concrete apron round it. Behind the deck stands a post with a 56 cm dial and its limit marked on the scale and written under it, and the needle swings from zero to the reading the load gives',
  labels: ['weighbridge', 'weighing', 'scale', 'score', 'complexity score', 'limit', 'weight limit', 'threshold', 'load', 'cognitive load', 'reading', 'overweight', 'over the limit'], // prettier-ignore
  category: 'machine',
  stands: 'floor',
  front: 'z',
  from: '2026-12-18-hairball',
  box: () => [-HX - RAMP, 0, -HZ - APRON, HX + RAMP, DYC + CASE, HZ + APRON],
  foot: () => [-HX - RAMP, -HZ - APRON, HX + RAMP, HZ + APRON],
  tops: () => ({ deck: { y: DY, area: [-HX + 0.05, -HZ + 0.05, HX - 0.05, HZ - 0.05] } }),
  movers: () => [
    { name: 'needle', pivot: DIAL, does: [act('swing', 'turnZ', [-1.05, 1.05], 'its pivot under the scale')], means: 'turnZ 0 is mid-scale; a reading v is (60 − 120 v)° in radians, 1.05 at zero and the limit at 0.52' }, // prettier-ignore
  ],
  hot: ['needle'],
  hotFill: { needle: 'solid' },
  build(k, _p, o) {
    k.object('body', () => {
      for (const z of [-HZ - APRON, HZ]) k.box(-HX - RAMP, 0, z, HX + RAMP, 0.03, z + APRON);
      k.box(-HX, 0.03, -HZ, HX, DY, HZ);
      for (const s of [-1, 1])
        k.slab(
          [
            [s * (HX + RAMP), 0],
            [s * HX, 0],
            [s * HX, DY - 0.03],
          ],
          -HZ,
          HZ,
        );
      for (let i = 1; i < 10; i++) k.line([[-HX + i * 0.2, DY + 0.001, -HZ], [-HX + i * 0.2, DY + 0.001, HZ]], 'faint'); // prettier-ignore
      // The dial on its post, behind the deck: the post, the case, the scale with the limit marked longer, the written limit.
      k.cyl(DX, 0.03, DZ, 0.04, DYC - CASE - 0.03);
      k.at([DX, DYC, DZ - 0.04], 0, () => k.cyl(0, 0, 0, CASE, 0.08), Math.PI / 2);
      k.line(Array.from({ length: 41 }, (_, i) => at(R, i / 40)), 'edge'); // prettier-ignore
      for (let i = 0; i <= 20; i++) k.line([at(R, i / 20), at(i % 5 ? R - 0.03 : R - 0.06, i / 20)], 'faint'); // prettier-ignore
      k.line([at(R + 0.03, LIMIT), at(R - 0.1, LIMIT)], 'edge');
      for (const g of GLYPHS) k.line(g.map(([x, y]): V3 => [DX + x - 0.02, DYC + y, DZ + 0.041]), 'soft'); // prettier-ignore
    });
    k.moving('needle', DIAL, () => {
      const hot = o.hot === 'needle';
      k.box(-0.011, -0.06, 0.003, 0.011, R - 0.02, 0.012, hot ? { fill: 'signal', tier: 'hot' } : {});
    });
  },
});
