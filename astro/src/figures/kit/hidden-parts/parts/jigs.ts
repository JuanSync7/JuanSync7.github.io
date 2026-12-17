// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act, rides } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';

/** Jigs that check a thing against a limit: a go/no-go gauge for a skill's card. */

/** The jig's base (x from GXA to GXB, half-width in z), its wall (x from GWA to GWB, slot half-width and height),
 *  and the card (half-width, height, thickness) that rests in front of the wall and is pushed into the slot. */
const [GXA, GXB, GJZ, GJH] = [-0.335, 0.335, 0.27, 0.45];
const [GWA, GWB, GSZ, GSY0, GSY1] = [-0.295, -0.205, 0.158, 0.045, 0.42];
const [GCZ, GCH, GCT, GCX] = [0.15, 0.36, 0.018, 0.185];

export const skillGauge = definePart({
  id: 'skill-gauge',
  name: 'Skill go/no-go gauge',
  depicts:
    'A bench go/no-go gauge for a skill’s card, 67 by 54 by 45 cm: a base, a wall with a slot cut to the limit, and a 30 by 36 cm card that rests in front of it and is pushed into the slot, or jams',
  labels: ['skill', 'skill check', 'harness check', 'description limit', 'loads', 'go/no-go', 'limit gauge', 'static check', 'well formed', 'agent harness'], // prettier-ignore
  category: 'machine',
  stands: 'top',
  front: 'x',
  from: '2026-11-23-skillevaluator',
  box: () => [GXA, 0, -GJZ, GXB, GJH, GJZ],
  foot: () => [GXA, -GJZ, GXB, GJZ],
  anchors: () => ({
    lead: { at: [GXB, 0.02, 0.15], kind: 'port', means: 'a lead into the base’s +x end' },
  }),
  movers: () => [
    {
      name: 'card',
      pivot: [GCX, GSY0, 0],
      does: [act('slide', 'moveX', [-0.435, 0], 'the slot through the wall')],
      reach: [GWA, GSY0, -GCZ, GCX + GCT, GSY0 + GCH, GCZ],
      means: 'the skill’s card: moveX 0 rests in front of the wall, −0.435 is through the slot',
    },
    {
      name: 'label',
      pivot: [GCX, GSY0, 0],
      does: [rides(act('slide', 'moveX', [-0.435, 0], 'the card it is stuck on'), 'card')],
      reach: [GWA, GSY0, -GCZ, GCX + GCT + 0.005, GSY0 + GCH, GCZ],
      means: 'the description label on the card’s face: moves with the card (the same moveX)',
    },
  ],
  hot: ['label'],
  build(k, _p, o) {
    k.object('body', () => {
      k.box(GXA, 0, -GJZ, GXB, 0.03, GJZ);
      k.box(GWA, 0.03, -GJZ, GWB, GJH, -GSZ);
      k.box(GWA, 0.03, GSZ, GWB, GJH, GJZ);
      k.box(GWA, GSY1, -GSZ, GWB, GJH, GSZ);
      k.box(GWA, 0.03, -GSZ, GWB, GSY0, GSZ);
      k.rect('x', GWB + 0.001, GSY0 + 0.01, -GSZ + 0.01, GSY1 - 0.01, GSZ - 0.01, 'soft');
    });
    k.moving('card', [GCX, GSY0, 0], () => k.box(0, 0, -GCZ, GCT, GCH, GCZ));
    // The skill's description, a label on the card's face with its lines of text: what the slot measures.
    const tier = toneOf(o, 'label', 'soft');
    k.moving('label', [GCX, GSY0, 0], () => {
      k.box(GCT, 0.22, -0.11, GCT + 0.003, 0.31, 0.11, { tier: toneOf(o, 'label') });
      for (let i = 0; i < 3; i++) k.line([[GCT + 0.004, 0.29 - i * 0.025, -0.09], [GCT + 0.004, 0.29 - i * 0.025, i === 2 ? 0.02 : 0.09]], tier); // prettier-ignore
    });
  },
});
