// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act, rides } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';
import type { Pen, Tier } from '../pen.ts';

/** Things that call for one of several: a board of call bells, each with its name tag. */

/** The board's half-thickness (x), its lowest and highest y and its half-width (z). */
const [WX, W0, W1, HZ] = [0.03, 0.72, 1.42, 0.72];
/** Where each bell hangs: its carrier stands SX off the board's face at height PY, at each z of BELLS. */
const [SX, PY] = [0.14, 1.32];
const BELLS = [-0.48, 0, 0.48];
/** The pull's pivot on the board's face near its +z end, and how long its lever is. */
const [LX, LY, LZ, LL] = [WX + 0.025, 1.05, 0.66, 0.3];

/** How a bell rings: it swings on its sprung arm either way along the board, about the carrier it hangs from. */
const RINGS = act('swing', 'turnX', [-0.55, 0.55], 'its carrier on the board');

/** A bell on its sprung arm, drawn about the arm's pivot: the arm, the crown and the cup. */
const bell = (k: Pen): void => {
  k.tube([[0, 0, 0], [0, -0.2, 0]], 0.006); // prettier-ignore
  k.cyl(0, -0.22, 0, 0.03, 0.02);
  k.cyl(0, -0.34, 0, 0.08, 0.12, { r2: 0.03 });
};
/** The name tag that hangs under a bell, drawn about the same pivot: its thread, the card and two lines of writing. */
const tag = (k: Pen, tier: Tier, text: Tier): void => {
  k.line([[0, -0.341, 0], [0, -0.39, 0]], text); // prettier-ignore
  k.box(-0.004, -0.51, -0.1, 0.004, -0.39, 0.1, { tier });
  k.line([[0.005, -0.43, -0.07], [0.005, -0.43, 0.07]], text); // prettier-ignore
  k.line([[0.005, -0.47, -0.07], [0.005, -0.47, 0.02]], text); // prettier-ignore
};

export const bellBoard = definePart({
  id: 'bell-board',
  name: 'Call-bell board',
  depicts:
    'A call-bell board as hung below stairs in a big house, here on two posts: a 144 by 70 cm board with three 16 cm bells, each on a 20 cm sprung arm from its own carrier with a 20 by 12 cm name tag hanging under it. A call rings one bell only: the middle bell swings on its arm and its tag swings with it, and the other two hang still. The call is made at a 30 cm pull lever on the board’s face, which tips outward past the board’s end',
  labels: ['trigger', 'triggering', 'call bell', 'bell board', 'fires', 'does not fire', 'summon', 'invoke', 'activation', 'which one answers', 'false trigger', 'name tag', 'bell pull'], // prettier-ignore
  category: 'record',
  stands: 'floor',
  front: 'x',
  from: '2026-12-14-skill-doctor',
  box: () => [-0.2, 0, -HZ, SX + 0.08, W1, HZ],
  foot: () => [-0.2, -HZ, 0.2, HZ],
  movers: () => [
    { name: 'bell', pivot: [SX, PY, 0], does: [RINGS], means: 'the middle bell on its sprung arm: turnX 0 hangs still, ±0.55 is a full swing either way along the board' }, // prettier-ignore
    { name: 'pull', pivot: [LX, LY, LZ], does: [act('swing', 'turnX', [0, 0.9], 'its pivot on the board’s face')], reach: [WX, LY - 0.02, LZ - 0.04, LX + 0.04, LY + LL + 0.06, LZ + 0.34], means: 'the pull lever: turnX 0 stands upright, 0.9 is pulled outward past the board’s end' }, // prettier-ignore
    { name: 'tag', pivot: [SX, PY, 0], does: [rides({ ...RINGS, by: 'the bell it hangs under' }, 'bell')], means: 'the name tag under the middle bell: swings with it (the same turnX)' }, // prettier-ignore
  ],
  hot: ['tag'],
  build(k, _p, o) {
    k.object('body', () => {
      for (const z of [-HZ, HZ - 0.1]) k.box(-0.2, 0, z, 0.2, 0.04, z + 0.1);
      for (const z of [-HZ + 0.02, HZ - 0.08]) k.box(-WX, 0.04, z, WX, W0, z + 0.06);
      k.box(-WX, W0, -HZ, WX, W1, HZ);
      // Each bell's carrier: a bracket off the board's face, the arm hung just under it.
      for (const z of BELLS) k.box(WX, PY + 0.008, z - 0.02, SX + 0.02, PY + 0.03, z + 0.02);
      k.box(WX, LY - 0.02, LZ - 0.02, WX + 0.01, LY + 0.02, LZ + 0.02);
    });
    // The two bells that are not called hang still, each its own object clear of the board.
    for (const z of BELLS.filter((b) => b !== 0))
      k.object(`still-${z < 0 ? 'a' : 'b'}`, () =>
        k.at([SX, PY, z], 0, () => {
          bell(k);
          tag(k, 'edge', 'soft');
        }),
      );
    k.moving('bell', [SX, PY, 0], () => bell(k));
    k.moving('pull', [LX, LY, LZ], () => {
      k.box(-0.012, 0, -0.015, 0.012, LL, 0.015);
      k.cyl(0, LL, 0, 0.022, 0.05);
    });
    // The tag of the bell that rang: the accent, not the bell.
    k.moving('tag', [SX, PY, 0], () => tag(k, toneOf(o, 'tag'), toneOf(o, 'tag', 'soft')));
  },
});
