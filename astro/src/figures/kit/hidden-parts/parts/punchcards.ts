// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';

/** A desk-top punched-card reader: a deck in its hopper, read one card at a time under the read head. */

/** The body's half-depth (x), half-width (z) and top; a card's half-length (x) and half-width (z). */
const [BX, BZ, BT] = [0.2, 0.3, 0.2];
const [CL, CW] = [0.094, 0.042];
/** The hopper's centre (z) and the deck's top; the stacker's centre (z) and its pile's top; the card's run. */
const [HZ, DT] = [-0.19, BT + 0.07];
const [SZ, ST] = [0.14, BT + 0.025];
/** Where the top card rests, half fed out of the hopper over its low front wall, and its run to the stacker. */
const FZ = HZ + 0.05;
const RUN = SZ - FZ;

export const cardReader = definePart({
  id: 'card-reader',
  name: 'Punched-card reader with its deck',
  depicts:
    'A desk-top punched-card reader, 40 by 60 cm: a deck of 80-column cards (18.7 by 8.3 cm) stands in the input hopper, a read head bridges the track, and read cards pile in the stacker. Each card fed through is one rule of the deck, checked the same way every time, the way a foundry’s rule deck once came as a box of cards',
  labels: ['deck', 'rule deck', 'punched cards', 'card reader', 'rules', 'rule check', 'DRC', 'batch job', 'program', 'foundry rules', 'fixed procedure', 'repeatable'], // prettier-ignore
  category: 'machine',
  stands: 'top',
  front: 'x',
  from: '2026-12-17-agents-you-can-repeat',
  box: () => [-BX, 0, -BZ, BX, BT + 0.14, BZ],
  foot: () => [-BX, -BZ, BX, BZ],
  movers: () => [
    { name: 'card', pivot: [0, DT, FZ], does: [act('slide', 'moveZ', [0, RUN], 'the card track under the read head')], means: 'the top card: moveZ 0 half fed out of the hopper, 0.28 fed through to the stacker' }, // prettier-ignore
  ],
  hot: ['card'],
  build(k, _p, o) {
    k.object('body', () => {
      k.box(-BX, 0, -BZ, BX, BT, BZ);
      k.rect('x', BX + 0.001, 0.04, -BZ + 0.05, BT - 0.05, -0.05, 'soft');
      for (const z of [0.08, 0.14, 0.2]) k.circle([BX + 0.001, 0.1, z], 0.014, 'x', 'soft', 12);
      // The hopper's walls round the deck, low at the front where the card leaves.
      k.box(-CL - 0.02, BT, HZ - CW - 0.02, CL + 0.02, BT + 0.12, HZ - CW - 0.005);
      for (const s of [-1, 1]) k.box(s > 0 ? CL + 0.005 : -CL - 0.02, BT, HZ - CW - 0.005, s > 0 ? CL + 0.02 : -CL - 0.005, BT + 0.12, HZ + CW + 0.005); // prettier-ignore
      k.box(-CL - 0.02, BT, HZ + CW + 0.005, CL + 0.02, BT + 0.04, HZ + CW + 0.02);
      // The read head on its two posts across the track.
      for (const s of [-1, 1]) k.box(s * (CL + 0.012) - 0.008, BT, -0.06, s * (CL + 0.012) + 0.008, BT + 0.11, -0.02); // prettier-ignore
      k.box(-CL - 0.02, BT + 0.11, -0.065, CL + 0.02, BT + 0.135, -0.015);
      // The stacker's tray.
      k.box(-CL - 0.02, BT, SZ + CW + 0.005, CL + 0.02, BT + 0.05, SZ + CW + 0.02);
    });
    k.object('deck', () => {
      k.box(-CL, BT, HZ - CW, CL, DT, HZ + CW, { tier: 'soft' });
      k.box(-CL, BT, SZ - CW, CL, ST, SZ + CW, { tier: 'soft' });
    });
    k.moving('card', [0, DT, FZ], () => {
      const tier = toneOf(o, 'card');
      k.box(-CL, 0.001, -CW, CL, 0.004, CW, { tier });
      // Its punched holes, a few columns of them, and the clipped corner.
      for (let c = 0; c < 9; c++) for (let r = 0; r < 3; r++) if ((c + r) % 3 !== 1) k.rect('y', 0.005, -0.07 + c * 0.017, -0.025 + r * 0.02, -0.064 + c * 0.017, -0.019 + r * 0.02, tier); // prettier-ignore
      k.line(
        [
          [-CL + 0.015, 0.005, -CW],
          [-CL, 0.005, -CW + 0.015],
        ],
        tier,
      );
    });
  },
});
