import { act } from '../actions.ts';
import { definePart } from '../part.ts';
import type { V3 } from '../pen.ts';

/** Luggage packed for a flight: a suitcase open on its stand, whose lid comes down on what is heaped in it, and a
 *  cabin bag with its front off, a travel wallet going into its sleeve. */

/** The suitcase's half width and half depth, the top of its stand, the rim of its base and the lid's height. */
const [SW, SD, STAND, RIM, LH] = [0.37, 0.26, 0.4, 0.58, 0.48];
const HINGE: V3 = [0, RIM, -SD];
/** How far the lid comes down before it rests on the heap, radians. */
const SHUT = 1;

export const packedSuitcase = definePart({
  id: 'packed-suitcase',
  name: 'Packed suitcase on a luggage stand',
  depicts:
    'A hard-shell suitcase 74 by 52 cm lying open on a folding luggage stand, folded clothes heaped above its rim, a sleeve hanging over the front and its lid standing up on the back hinge. The lid swings down onto the heap and cannot shut flat',
  labels: ['suitcase', 'luggage', 'packing', 'squeeze', 'overfull', 'compaction', 'compression', 'summary', 'trim', 'hold luggage', 'left behind', 'travel'], // prettier-ignore
  category: 'storage',
  stands: 'floor',
  front: 'z',
  from: '2026-12-31-pinback',
  box: () => [-SW, 0, -SD - 0.06, SW, RIM + LH + 0.03, SD + 0.015],
  foot: () => [-SW, -SD, SW, SD],
  movers: () => [
    { name: 'lid', pivot: HINGE, does: [act('open', 'turnX', [0, SHUT], 'the hinge along the back of its base')], means: 'the lid: turnX 0 stands open, 1 rests on the heap' }, // prettier-ignore
  ],
  build(k) {
    k.object('body', () => {
      // The folding stand: two crossed pairs of legs and the two straps the case lies on.
      for (const s of [-1, 1]) {
        const x = s * 0.3;
        k.tube([[x, 0.012, -0.18], [x, STAND - 0.012, 0.18]], 0.012); // prettier-ignore
        k.tube([[x - s * 0.026, 0.012, 0.18], [x - s * 0.026, STAND - 0.012, -0.18]], 0.012); // prettier-ignore
      }
      for (const z of [-0.18, 0.18]) k.box(-0.33, STAND - 0.012, z - 0.025, 0.33, STAND + 0.012, z + 0.025);
      k.box(-SW, STAND + 0.012, -SD, SW, RIM, SD);
      k.line([[-SW + 0.02, 0.5, SD + 0.001], [SW - 0.02, 0.5, SD + 0.001]], 'soft'); // prettier-ignore
      // The heap: folded clothes in steps, lower at the back where the lid meets them first.
      k.box(-0.33, RIM, -0.17, 0.33, RIM + 0.045, 0.2);
      k.box(-0.3, RIM + 0.045, -0.09, 0.14, RIM + 0.09, 0.19);
      k.box(-0.26, RIM + 0.09, -0.01, 0.06, RIM + 0.135, 0.17);
      k.box(0.17, RIM + 0.045, -0.05, 0.31, RIM + 0.1, 0.18);
      // A sleeve that did not make it in, over the front rim.
      k.box(0.08, RIM, 0.2, 0.2, RIM + 0.012, SD + 0.012);
      k.box(0.08, 0.45, SD, 0.2, RIM + 0.012, SD + 0.012);
      k.line([[0.08, 0.48, SD + 0.013], [0.2, 0.48, SD + 0.013]], 'soft'); // prettier-ignore
    });
    k.moving('lid', HINGE, () => {
      k.box(-SW, 0.004, -0.06, SW, LH, 0);
      k.rect('z', 0.001, -SW + 0.04, 0.05, SW - 0.04, LH - 0.05, 'soft');
      k.line([[-SW + 0.04, LH * 0.55, 0.001], [SW - 0.04, LH * 0.55, 0.001]], 'soft'); // prettier-ignore
      k.box(-0.08, LH, -0.045, 0.08, LH + 0.03, -0.015);
    });
  },
});

/** The cabin bag's half width and half depth, its underside and top, and how far the wallet goes down. */
const [BW, BD, B0, B1, DROP] = [0.2, 0.11, 0.06, 0.56, 0.2];
/** The wallet's half width, its lower edge as drawn and its height. */
const [WW, W0, WH] = [0.085, 0.42, 0.23];

export const cabinBag = definePart({
  id: 'cabin-bag',
  name: 'Cabin bag with its front off and a travel wallet',
  depicts:
    'A two-wheeled cabin bag 40 cm wide and 56 cm high with its handle drawn up and its front panel taken off, a travel wallet with the passport standing in an inside sleeve. The wallet is set down into the sleeve',
  labels: ['cabin bag', 'carry-on', 'hand luggage', 'passport', 'travel wallet', 'keep with you', 'pinned', 'restore', 'must not lose', 'flight', 'packing', 'bag'], // prettier-ignore
  category: 'storage',
  stands: 'floor',
  front: 'z',
  from: '2026-12-31-pinback',
  box: () => [-BW, 0, -BD, BW, W0 + WH + 0.33, BD],
  foot: () => [-BW, -BD, BW, BD],
  movers: () => [
    { name: 'wallet', pivot: [0, W0, 0], does: [act('stack', 'moveY', [-DROP, 0], 'the foot of the sleeve it is set into')], means: 'the travel wallet: moveY 0 half out, -0.2 seated in its sleeve' }, // prettier-ignore
  ],
  hot: ['wallet'],
  hotFill: { wallet: 'solid' },
  build(k, _p, o) {
    k.object('body', () => {
      // Two wheels at the back and two feet at the front.
      for (const s of [-1, 1]) {
        k.at([s * 0.14, 0.03, -BD + 0.035], 0, () => k.cyl(0, -0.02, 0, 0.03, 0.04), 0, Math.PI / 2);
        k.box(s * 0.14 - 0.02, 0, BD - 0.05, s * 0.14 + 0.02, B0, BD - 0.01);
      }
      // The shell: floor, back, sides, top, and the low lip left where the front came off.
      k.box(-BW, B0, -BD, BW, B0 + 0.025, BD);
      k.box(-BW, B0 + 0.025, -BD, BW, B1, -BD + 0.025);
      for (const s of [-1, 1]) k.box(s * BW - (s > 0 ? 0.025 : 0), B0 + 0.025, -BD + 0.025, s * BW + (s > 0 ? 0 : 0.025), B1, BD); // prettier-ignore
      k.box(-BW + 0.025, B0 + 0.025, BD - 0.02, BW - 0.025, 0.14, BD);
      // The handle's two rods and its grip.
      for (const s of [-1, 1]) k.tube([[s * 0.09, B1, -BD + 0.012], [s * 0.09, 0.93, -BD + 0.012]], 0.009); // prettier-ignore
      k.box(-0.11, 0.93, -BD, 0.11, 0.965, -BD + 0.03);
      // The sleeve: a foot and two cheeks fixed to the back, which hold the wallet by its edges.
      k.box(-WW - 0.02, 0.19, -BD + 0.025, WW + 0.02, W0 - DROP, 0.03);
      for (const s of [-1, 1]) {
        k.box(s * WW - (s > 0 ? 0 : 0.02), W0 - DROP, -BD + 0.025, s * WW + (s > 0 ? 0.02 : 0), 0.47, 0.03);
      }
      // Two rolled things packed under the sleeve.
      for (const x of [-0.09, 0.07]) k.at([x, 0.135, 0], 0, () => k.cyl(0, -0.06, 0, 0.05, 0.12), 0, Math.PI / 2);
    });
    k.moving('wallet', [0, W0, 0], () => {
      k.box(-WW, 0, -0.012, WW, WH, 0.024, o.hot === 'wallet' ? { fill: 'signal', tier: 'hot' } : {});
    });
  },
});
