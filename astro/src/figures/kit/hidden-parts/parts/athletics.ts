// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act, rides } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';

/** Things on an athletics field: a high jump with its bar and landing mat. */

/** The uprights' centres (x, ±), half their side, their height and the line they stand on (z). */
const [UX, UH, UP, UZ] = [0.95, 0.025, 1.7, 0.45];
/** The bar's underside at rest (lowered), how far it lifts to the set height, and its half length. */
const [LOW, RISE, BL] = [0.75, 0.45, 0.985];
/** The landing mat: half width, height, back and front edges. */
const [MX, MH, M0, M1] = [0.82, 0.46, -0.65, 0.3];
/** The face of the uprights the rests ride on. */
const FACE = UZ + UH;

export const highJump = definePart({
  id: 'high-jump',
  name: 'High jump with its bar and mat',
  depicts:
    'A practice high jump as on a school athletics field: two 1.7 m graduated uprights on weighted bases, a 1.97 m crossbar resting on a slider on each with a height card hung from its middle, a peg on each upright at the set height, and a 1.64 m landing mat 46 cm deep behind the bar',
  labels: ['test', 'high jump', 'bar', 'crossbar', 'pass mark', 'standard', 'clear the bar', 'lowered bar', 'acceptance', 'height'], // prettier-ignore
  category: 'machine',
  stands: 'floor',
  front: 'z',
  from: '2026-12-24-redhand',
  box: () => [-1.065, 0, M0, 1.065, UP + 0.03, -M0],
  foot: () => [-1.065, M0, 1.065, -M0],
  movers: () => {
    const reach: [number, number, number, number, number, number] = [-BL, LOW - 0.21, FACE, BL, LOW + RISE + 0.05, FACE + 0.05]; // prettier-ignore
    const lifts = act('lift', 'moveY', [0, RISE], 'the sliders that carry it up the two uprights');
    return [
      { name: 'bar', pivot: [0, LOW, FACE], does: [lifts], reach, means: 'the crossbar on its two sliders: moveY 0 let down, up to 0.45 back at the set height' }, // prettier-ignore
      { name: 'tag', pivot: [0, LOW, FACE], does: [rides({ ...lifts, by: 'the crossbar it hangs from' }, 'bar')], reach, means: 'the height card hung from the bar: goes up with it (the same moveY)' }, // prettier-ignore
    ];
  },
  hot: ['tag'],
  build(k, _p, o) {
    k.object('body', () => {
      for (const s of [-1, 1]) {
        const x = s * UX;
        // The weighted base, the upright on it, its cap, its graduations and the peg at the set height.
        k.box(x - 0.11, 0, UZ - 0.2, x + 0.11, 0.07, UZ + 0.2);
        k.box(x - UH, 0.07, UZ - UH, x + UH, UP, UZ + UH);
        k.box(x - 0.04, UP, UZ - 0.04, x + 0.04, UP + 0.03, UZ + 0.04);
        for (let y = 0.2; y < 0.7; y += 0.1) k.line([[x - 0.015, y, FACE + 0.001], [x + 0.015, y, FACE + 0.001]], 'soft'); // prettier-ignore
        const out = x + s * UH;
        k.box(Math.min(out, out + s * 0.09), LOW + RISE - 0.04, UZ - 0.015, Math.max(out, out + s * 0.09), LOW + RISE - 0.015, UZ + 0.015); // prettier-ignore
      }
      // The landing mat: two layers of foam and a cover strapped across the top.
      k.box(-MX, 0, M0, MX, MH / 2, M1);
      k.box(-MX, MH / 2, M0, MX, MH, M1);
      for (const x of [-MX / 3, MX / 3]) k.line([[x, MH + 0.001, M0], [x, MH + 0.001, M1], [x, MH / 2, M1 + 0.001]], 'soft'); // prettier-ignore
      k.rect('z', M1 + 0.001, -MX + 0.07, 0.06, MX - 0.07, MH / 2 - 0.06, 'faint');
    });
    k.moving('bar', [0, LOW, FACE], () => {
      for (const s of [-1, 1]) k.box(s * UX - 0.035, -0.05, 0, s * UX + 0.035, 0, 0.045);
      k.box(-BL, 0, 0.005, BL, 0.035, 0.04);
    });
    // The card hung from the middle of the bar on two ties: the accent that shows where the bar is.
    k.moving('tag', [0, LOW, FACE], () => {
      for (const x of [-0.09, 0.09]) k.line([[x, -0.06, 0.02], [x, 0, 0.02]], toneOf(o, 'tag', 'soft')); // prettier-ignore
      k.box(-0.13, -0.2, 0.017, 0.13, -0.06, 0.023, { tier: toneOf(o, 'tag') });
      for (const y of [-0.11, -0.15]) k.line([[-0.09, y, 0.024], [0.09, y, 0.024]], toneOf(o, 'tag', 'soft')); // prettier-ignore
    });
  },
});
