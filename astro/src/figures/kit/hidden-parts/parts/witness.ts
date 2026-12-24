// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';
import type { V3 } from '../pen.ts';

/** Boards that put two readings of one question side by side, so a person can say which is right. */

/** The board's face (x), its lowest and highest y, the panels' depth and y range, and the pick tab's pivot
 *  height. The two panels are reading A (−z) and reading B (+z). */
const [WX, W0, W1] = [0.03, 0.5, 1.2];
const [PD, P0, P1] = [0.03, 0.58, 1.02];
const TY = 1.11;
/** Each panel's z range: reading A, then reading B. */
const PANELS: [number, number][] = [[-0.46, -0.04], [0.04, 0.46]]; // prettier-ignore

/** A square wave on a panel's face: from z0 to z1, low at y0, high at y1, toggling at each of `at` (shares 0..1). */
const wave = (z0: number, z1: number, y0: number, y1: number, at: readonly number[], high = false): V3[] => {
  const x = WX + PD + 0.001;
  const pts: V3[] = [[x, high ? y1 : y0, z0]];
  let up = high;
  for (const s of at) {
    const z = z0 + s * (z1 - z0);
    pts.push([x, up ? y1 : y0, z]);
    up = !up;
    pts.push([x, up ? y1 : y0, z]);
  }
  pts.push([x, up ? y1 : y0, z1]);
  return pts;
};

export const witnessBoard = definePart({
  id: 'witness-board',
  name: 'Two-reading witness board',
  depicts:
    'A standing board, 100 by 70 cm on two posts, with two raised panels side by side, each the same short run of a counter drawn as three waveforms (clock, enable and clear, count) that differ only at the end: reading A holds the count, reading B clears it. A 20 by 12 cm pick tab slides along the top of the board to the reading the designer says is right',
  labels: ['witness', 'counterexample', 'two readings', 'ambiguity', 'clarification', 'designer question', 'spec question', 'timing diagram', 'waveform', 'compare runs', 'pick one'], // prettier-ignore
  category: 'record',
  stands: 'floor',
  front: 'x',
  from: '2026-12-11-leanhardware',
  box: () => [-0.2, 0, -0.5, 0.2, W1, 0.5],
  foot: () => [-0.2, -0.5, 0.2, 0.5],
  movers: () => [
    { name: 'pick', pivot: [WX, TY, 0], does: [act('slide', 'moveZ', [-0.25, 0.25], 'its rail along the board')], means: 'the pick tab: moveZ 0 between the readings, −0.25 over reading A, 0.25 over reading B' }, // prettier-ignore
  ],
  hot: ['pick'],
  build(k, _p, o) {
    k.object('body', () => {
      for (const z of [-0.5, 0.4]) k.box(-0.2, 0, z, 0.2, 0.04, z + 0.1);
      for (const z of [-0.48, 0.42]) k.box(-WX, 0.04, z, WX, W0, z + 0.06);
      k.box(-WX, W0, -0.5, WX, W1, 0.5);
      for (const [z0, z1] of PANELS) k.box(WX, P0, z0, WX + PD, P1, z1);
      k.line([[WX + 0.001, TY - 0.07, -0.44], [WX + 0.001, TY - 0.07, 0.44]], 'faint'); // prettier-ignore
      for (const [i, [z0, z1]] of PANELS.entries()) {
        const [a, b] = [z0 + 0.03, z1 - 0.03];
        k.line(wave(a, b, 0.92, 0.97, [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]), 'soft');
        k.line(wave(a, b, 0.8, 0.85, [0.55, 0.85]), 'soft');
        k.line(wave(a, b, 0.64, 0.72, i === 0 ? [0.25] : [0.25, 0.65]), 'soft');
      }
    });
    // The pick: a tab on the board's face above the panels that slides to the reading chosen, not a panel.
    k.moving('pick', [WX, TY, 0], () => k.box(0, -0.06, -0.1, 0.035, 0.06, 0.1, { tier: toneOf(o, 'pick') }));
  },
});
