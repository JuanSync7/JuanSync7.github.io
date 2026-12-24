// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';
import type { Pen, Tier, V3 } from '../pen.ts';

/** An eel shop's tare pot: the sauce kept going for decades, and an eel on its skewers lifted out of it. */

/** The pot's profile, outside up and inside down (radius, height), and the sauce’s level. */
const POT: [number, number][] = [[0, 0], [0.12, 0], [0.16, 0.08], [0.165, 0.15], [0.145, 0.24], [0.14, 0.26], [0.125, 0.26], [0.13, 0.24], [0.148, 0.15], [0.14, 0.06], [0, 0.04]]; // prettier-ignore
const SAUCE = 0.2;
/** The eel's height over the pot at rest (just lifted clear of the rim) and its half-length on the skewers. */
const [EY, EL] = [0.275, 0.13];

export const tarePot = definePart({
  id: 'tare-pot',
  name: 'Tare pot with an eel on skewers',
  depicts:
    'A glazed earthenware pot, 33 cm across and 26 cm high, of the sweet soy glaze (tare) an eel restaurant keeps going for decades: every grilled eel is dipped in it, so the sauce is made by the work. Over the rim a split eel on two bamboo skewers is lifted out after its dip',
  labels: ['pot', 'tare', 'sauce', 'sauce pot', 'eel', 'kept knowledge', 'lessons kept', 'made by the work', 'what stays', 'house knowledge', 'institutional memory', 'heritage'], // prettier-ignore
  category: 'item',
  stands: 'top',
  front: 'any',
  from: '2026-12-17-aion-chip',
  box: () => [-0.165, 0, -0.2, 0.165, EY + 0.03, 0.2],
  foot: () => [-0.165, -0.165, 0.165, 0.165],
  movers: () => [
    { name: 'eel', pivot: [0, EY, 0], does: [act('lift', 'moveY', [0, 0.3], 'the pot it is dipped in')], means: 'the eel on its skewers: moveY 0 just over the rim after its dip, up to 0.3 lifted to the grill' }, // prettier-ignore
  ],
  hot: ['eel'],
  build(k, _p, o) {
    k.object('pot', () => {
      k.lathe(0, 0, 0, POT, { n: 32 });
      k.circle([0, SAUCE, 0], 0.142, 'y', 'soft', 32);
      k.circle([0, 0.2, 0], 0.158, 'y', 'faint', 32);
    });
    k.moving('eel', [0, EY, 0], () => {
      const tier = toneOf(o, 'eel');
      // The split eel, flat, and the two skewers through it, their ends past the fillet.
      k.box(-0.045, 0, -EL, 0.045, 0.012, EL, { tier });
      for (const x of [-0.025, 0.025]) k.tube([[x, 0.006, -0.2], [x, 0.006, 0.2]] as V3[], 0.003, { tier }); // prettier-ignore
      for (let i = 0; i < 5; i++) k.line([[-0.04, 0.013, -0.1 + i * 0.05], [0.04, 0.013, -0.09 + i * 0.05]], tier); // prettier-ignore
    });
  },
});

/** A cook's mise en place: a chopping board, a knife, and four prep bowls of cut ingredients, one lifted. */

/** The bowls' centre line (x), their z centres, rim radius and height; the board's x span and half-width. */
const [BX, BR, BH] = [-0.12, 0.075, 0.065];
const BOWLS = [-0.2475, -0.0825, 0.0825] as const;
const LIFTED = 0.2475;
const BOWL: [number, number][] = [[0, 0], [0.045, 0], [BR, BH - 0.004], [BR, BH], [BR - 0.005, BH], [0.041, 0.008], [0, 0.007]]; // prettier-ignore
const [CX0, CX1, CW, CT] = [-0.03, 0.195, 0.25, 0.025];
/** The diced pieces in a bowl, (x, z) about its centre. */
const DICE: [number, number][] = [[-0.015, -0.012], [0.014, -0.006], [-0.002, 0.016]]; // prettier-ignore

/** One prep bowl with three diced pieces in it, about its own centre on the ground. */
const bowl = (k: Pen, tier: Tier, inner: Tier): void => {
  k.lathe(0, 0, 0, BOWL, { n: 24, tier });
  for (const [x, z] of DICE) k.box(x - 0.008, 0.012, z - 0.008, x + 0.008, 0.028, z + 0.008, { tier: inner });
};

export const prepBoard = definePart({
  id: 'prep-board',
  name: 'Mise en place: board, knife and prep bowls',
  depicts:
    'A cook’s mise en place, 39 by 65 cm: a 50 by 22 cm chopping board with a chef’s knife on it, and behind it a row of four 15 cm prep bowls, each holding an ingredient already cut and measured. The front bowl lifts, to go into the pan once it is hot',
  labels: ['mise en place', 'prep', 'prep bowls', 'chopping board', 'kitchen', 'cook', 'ingredients', 'laid out', 'prepared', 'ready before the heat', 'plan before you build', 'everything in its place'], // prettier-ignore
  category: 'item',
  stands: 'top',
  front: 'x',
  from: '2026-12-21-decide-slowly-move-fast',
  box: () => [-0.195, 0, -0.3225, 0.195, BH, 0.3225],
  foot: () => [-0.195, -0.3225, 0.195, 0.3225],
  movers: () => [
    { name: 'bowl', pivot: [BX, 0, LIFTED], does: [act('lift', 'moveY', [0, 0.3], 'the board it stands by')], means: 'the front prep bowl: moveY 0 set down in its row, up to 0.3 lifted to tip into the pan' }, // prettier-ignore
  ],
  hot: ['bowl'],
  build(k, _p, o) {
    k.object('board', () => {
      k.box(CX0, 0, -CW, CX1, CT, CW, { tier: 'soft' });
      for (let i = 0; i < 4; i++) k.line([[0.05 + i * 0.022, CT + 0.001, -0.18], [0.06 + i * 0.022, CT + 0.001, -0.1]], 'faint'); // prettier-ignore
    });
    k.object('knife', () => {
      k.box(0.065, CT, 0.02, 0.1, CT + 0.003, 0.17);
      k.box(0.07, CT, -0.12, 0.09, CT + 0.018, 0.02);
    });
    for (const [i, z] of BOWLS.entries()) k.object(`bowl-${i}`, () => k.at([BX, 0, z], 0, () => bowl(k, 'edge', 'soft'))); // prettier-ignore
    k.moving('bowl', [BX, 0, LIFTED], () => bowl(k, toneOf(o, 'bowl'), toneOf(o, 'bowl', 'soft')));
  },
});
