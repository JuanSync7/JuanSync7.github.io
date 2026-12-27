import { act, rides } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';

/** Things on a harbour quay: a gate held shut by a long iron hook, and a mooring bollard with its rope. */

/** The posts' inner and outer faces (x, ±), their half depth and height, and the leaf's edge and heights. */
const [PI, PO, PD, PH] = [0.69, 0.83, 0.07, 1.6];
const [LX, LD, L0, L1] = [0.66, 0.025, 0.1, 1.35];
/** The hook's eye on the latch post, and its length to the staple on the leaf. */
const [HX, HY, HZ, HL] = [0.76, 1.0, 0.085, 0.25];
/** The planked half's top, and the iron bars above it. */
const MID = 0.72;

export const quayGate = definePart({
  id: 'quay-gate',
  name: 'Quay gate with a long hook',
  depicts:
    'A harbour quay gate 1.6 m high between two stone posts: a 1.32 m leaf, planked below and barred with iron above, on strap hinges, held shut by a 25 cm iron hook that drops over a staple, with a tag tied to the hook',
  labels: ['gate', 'quay gate', 'hook', 'latch', 'stop hook', 'hold', 'keep in', 'release', 'let go', 'harbour', 'quay', 'dock gate'], // prettier-ignore
  category: 'flow',
  stands: 'floor',
  front: 'z',
  from: '2026-12-27-goodfence',
  box: () => [-PO - 0.02, 0, -PD - 0.02, PO + 0.02, PH + 0.06, 0.115],
  foot: () => [-PO - 0.02, -PD - 0.02, PO + 0.02, PD + 0.02],
  movers: () => {
    const swung: [number, number, number, number, number, number] = [-LX, L0, -LD, PI, L1, LX + PI + 0.06];
    const lifted: [number, number, number, number, number, number] = [-PO - 0.02, HY - 0.2, HZ, HL + 0.08 - HX, HY + HL + 0.05, HZ + 0.025]; // prettier-ignore
    const swings = act('swing', 'turnZ', [0, 2.2], 'its eye on the latch post');
    return [
      { name: 'leaf', pivot: [LX, 0, 0], does: [act('open', 'turnY', [0, 1.2], 'its strap hinges on the hinge post')], reach: swung, means: 'the gate leaf: turnY 0 shut, 1.2 swung open toward the front' }, // prettier-ignore
      { name: 'hook', pivot: [-HX, HY, HZ], does: [swings], reach: lifted, means: 'the long hook: turnZ 0 dropped over the staple, 2.2 thrown back off it' }, // prettier-ignore
      { name: 'tag', pivot: [-HX, HY, HZ], does: [rides({ ...swings, by: 'the hook it is tied to' }, 'hook')], reach: lifted, means: 'the tag tied to the hook: swings with it (the same turnZ)' }, // prettier-ignore
    ];
  },
  hot: ['tag'],
  build(k, _p, o) {
    k.object('body', () => {
      for (const s of [-1, 1]) {
        const [a, b] = [Math.min(s * PI, s * PO), Math.max(s * PI, s * PO)];
        // The stone post, its joints and its capstone.
        k.box(a, 0, -PD, b, PH, PD);
        k.box(a - 0.02, PH, -PD - 0.02, b + 0.02, PH + 0.06, PD + 0.02);
        for (const y of [0.32, 0.64, 1.28]) k.line([[a, y, PD + 0.001], [b, y, PD + 0.001]], 'soft'); // prettier-ignore
      }
      // The stone sill the leaf swings clear over.
      k.box(-PI, 0, -PD, PI, 0.04, PD);
      // The hook's eye plate on the latch post.
      k.box(-HX - 0.03, HY - 0.04, PD, -HX + 0.03, HY + 0.04, HZ);
    });
    k.moving('leaf', [LX, 0, 0], () => {
      const w = 2 * LX;
      // Planks with their seams, three rails, iron bars with points, a brace and two strap hinges.
      k.box(-w, L0, -LD, 0, MID, LD);
      for (let i = 1; i < 7; i++) k.line([[(-i * w) / 7, L0, LD + 0.001], [(-i * w) / 7, MID, LD + 0.001]], 'soft'); // prettier-ignore
      for (const x of [-w, -0.07]) k.box(x, MID, -LD, x + 0.07, L1, LD);
      k.box(0.07 - w, 1.1, -LD, -0.07, 1.17, LD);
      for (let i = 1; i < 7; i++) {
        const x = 0.07 - w + (i * (w - 0.14)) / 7;
        k.box(x - 0.012, MID, -0.012, x + 0.012, 1.1, 0.012);
        k.box(x - 0.012, 1.17, -0.012, x + 0.012, L1, 0.012);
      }
      k.line([[-0.08, L0 + 0.08, LD + 0.002], [0.08 - w, MID - 0.08, LD + 0.002]], 'edge'); // prettier-ignore
      for (const y of [0.22, 0.6]) k.rect('z', LD + 0.002, -0.34, y, -0.01, y + 0.04);
      // The staple the hook drops over.
      k.box(-1.21, HY - 0.05, LD, -1.19, HY - 0.015, 0.11);
    });
    k.moving('hook', [-HX, HY, HZ], () => {
      k.box(-0.02, -0.01, 0, HL, 0.01, 0.015);
      k.box(HL - 0.018, -0.055, 0, HL, -0.01, 0.015);
    });
    // The tag hung from the hook on a short tie: the words that go with the refusal.
    k.moving('tag', [-HX, HY, HZ], () => {
      k.line([[0.14, -0.01, 0.016], [0.14, -0.035, 0.016]], toneOf(o, 'tag', 'soft')); // prettier-ignore
      k.box(0.075, -0.19, 0.016, 0.2, -0.035, 0.022, { tier: toneOf(o, 'tag') });
      for (const y of [-0.08, -0.115]) k.line([[0.1, y, 0.023], [0.175, y, 0.023]], toneOf(o, 'tag', 'soft')); // prettier-ignore
    });
  },
});

export const mooringBollard = definePart({
  id: 'mooring-bollard',
  name: 'Mooring bollard with rope',
  depicts: 'A cast-iron mooring bollard 45 cm high, a flared head on a waisted body, with two turns of rope round it',
  labels: ['mooring', 'bollard', 'quay', 'harbour', 'dock', 'berth', 'rope', 'tie up', 'port'],
  category: 'item',
  stands: 'floor',
  front: 'any',
  from: '2026-12-27-goodfence',
  box: () => [-0.15, 0, -0.15, 0.15, 0.46, 0.15],
  foot: () => [-0.15, -0.15, 0.15, 0.15],
  build(k) {
    k.object('body', () => {
      k.lathe(0, 0, 0, [[0.15, 0], [0.15, 0.04], [0.095, 0.07], [0.08, 0.31], [0.14, 0.37], [0.14, 0.42], [0.06, 0.46], [0, 0.46]]); // prettier-ignore
      // The rope's two turns lie on the body, one piece with it.
      for (const y of [0.11, 0.15]) k.at([0, y, 0], 0, () => k.torus(0, 0, 0, 0.112, 0.018), Math.PI / 2);
    });
  },
});
