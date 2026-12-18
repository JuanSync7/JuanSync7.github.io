// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';
import type { V3 } from '../pen.ts';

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
