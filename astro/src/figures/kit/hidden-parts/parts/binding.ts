// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';

/** Bookbinding: the sewing frame a book is gathered and sewn on, section by section. */

/** The base's half-depth (x) and half-width (z), its thickness, and the height of the crossbar's underside. */
const [BX, BZ, BT, CY] = [0.21, 0.31, 0.03, 0.42];
/** A section: how thick it is, how far it runs back from the spine (x) and its half-length along the spine (z). */
const [ST, SL, SZ] = [0.016, 0.16, 0.14];
/** The spine's x (the cords stand at 0, just in front of it), how many sections are sewn, and the cords' z. */
const [SX, SEWN] = [-0.012, 5];
const CORDS = [-0.09, -0.03, 0.03, 0.09];
/** The top of the sewn pile, the hinge the next section turns on (a hair above it), and how far it is held up. */
const PY = BT + SEWN * ST;
const [HX, HY, UP] = [SX - SL, PY + 0.003, 0.45];
/** A section's collating mark on its spine: each one a step further along than the one under it. */
const step = (i: number): [number, number] => [-0.115 + i * 0.04, -0.09 + i * 0.04];

export const sewingFrame = definePart({
  id: 'sewing-frame',
  name: 'Bookbinder’s sewing frame',
  depicts:
    'A bookbinder’s sewing frame, 42 by 62 by 48 cm: a base board, two turned uprights with a crossbar, four cords stretched from the bar to the base, and behind them a pile of five sewn sections, 28 by 16 cm, spines to the cords. Each section carries a collating mark on its spine, one step along from the mark under it, so the marks run up the spine as a staircase and a missing or misplaced section shows at once. The next section is held up by its spine edge over the pile and turns down onto it, its own mark the next step',
  labels: ['wiki', 'quire', 'bookbinding', 'sewing frame', 'gathering', 'sections', 'collation', 'collating marks', 'sewn book', 'interlinked pages', 'bound in order', 'signature'], // prettier-ignore
  category: 'record',
  stands: 'top',
  front: 'x',
  from: '2026-12-15-quire',
  box: () => [-BX, 0, -BZ, BX, CY + 0.06, BZ],
  foot: () => [-BX, -BZ, BX, BZ],
  movers: () => [
    { name: 'quire', pivot: [HX, HY, 0], does: [act('open', 'turnZ', [-UP, 0], 'its fore-edge on the pile')], means: `the next section, hinged at its fore-edge: turnZ 0 held up by its spine edge, −${UP} laid on the pile with its spine to the cords` }, // prettier-ignore
  ],
  hot: ['quire'],
  build(k, _p, o) {
    k.object('body', () => {
      k.box(-BX, 0, -BZ, BX, BT, BZ);
      for (const z of [-BZ + 0.03, BZ - 0.03]) {
        k.cyl(0, BT, z, 0.018, CY + 0.06 - BT);
        k.cyl(0, CY - 0.03, z, 0.032, 0.03);
      }
      k.box(-0.02, CY, -BZ, 0.02, CY + 0.03, BZ);
      for (const z of CORDS) k.tube([[0, BT, z], [0, CY, z]], 0.004); // prettier-ignore
    });
    // The sewn sections: one block, the folds drawn on its spine, and each section's mark a step along.
    k.object('book', () => {
      k.box(HX, BT, -SZ, SX, PY, SZ);
      for (let i = 0; i < SEWN; i++) {
        const [y, [z0, z1]] = [BT + i * ST, step(i)];
        if (i) k.line([[SX + 0.001, y, -SZ], [SX + 0.001, y, SZ]], 'faint'); // prettier-ignore
        k.rect('x', SX + 0.001, y + 0.004, z0, y + ST - 0.004, z1, 'soft');
      }
    });
    // The section being added, the accent: it turns down on its fore-edge, and its mark is the next step.
    const [z0, z1] = step(SEWN);
    k.moving(
      'quire',
      [HX, HY, 0],
      () =>
      k.at([0, 0, 0], 0, () => {
        k.box(0, 0, -SZ, SL, ST, SZ, { tier: toneOf(o, 'quire') });
        k.rect('x', SL + 0.001, 0.004, z0, ST - 0.004, z1, toneOf(o, 'quire', 'soft'));
      }, 0, UP), // prettier-ignore
    );
  },
});
