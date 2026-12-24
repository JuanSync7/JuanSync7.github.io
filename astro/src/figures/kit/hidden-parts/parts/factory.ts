// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act, rides } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';
import type { V3 } from '../pen.ts';

/** A line-side andon station: a post with its stack light, and the cord any worker pulls to call for help. */

/** The post's half-side and top; the arm's reach (z) along the line; the pull switch's lever pivot, its
 *  lever's length and how far the cord hangs from its tip. */
const [PS, PT, AZ] = [0.035, 1.7, 0.5];
const LEVER: V3 = [0, PT - 0.11, AZ + 0.04];
const [LL, DROP] = [0.12, 0.45];
/** The pull tag's half-width. */
const TAG = 0.08;
/** The stack light's tiers: green, amber and red, bottom to top. */
const TIERS = [0, 1, 2] as const;

export const andonStation = definePart({
  id: 'andon-station',
  name: 'Andon cord station',
  depicts:
    'A line-side andon station as on a car plant floor, 1.9 m high: a steel post on a base plate, a three-tier stack light on top, a call board on the post, and an arm out over the line with the andon cord hanging from the lever of a pull switch, with a pull handle and a pull tag at its end. Any worker pulls the cord to call for help, and the line waits until the problem is cleared',
  labels: ['andon', 'andon cord', 'pull cord', 'stop the line', 'call for help', 'raise a flag', 'escalate', 'human in the loop', 'sign-off', 'jidoka', 'stack light', 'production line'], // prettier-ignore
  category: 'machine',
  stands: 'floor',
  front: 'x',
  from: '2026-12-17-a-harness-the-size-of-a-project',
  box: () => [-0.16, 0, -0.16, 0.16, PT + 0.19, AZ + 0.225],
  foot: () => [-0.16, -0.16, 0.16, 0.16],
  movers: () => [
    { name: 'lever', pivot: LEVER, does: [act('swing', 'turnX', [0, 0.4], 'the pull switch’s spindle')], means: 'the switch lever with the cord on its tip: turnX 0 at rest, 0.4 pulled down' }, // prettier-ignore
    { name: 'handle', pivot: LEVER, does: [rides(act('swing', 'turnX', [0, 0.4], 'the cord it hangs from'), 'lever')], means: 'the pull handle at the cord’s end, riding the lever' }, // prettier-ignore
  ],
  hot: ['handle'],
  build(k, _p, o) {
    k.object('post', () => {
      k.box(-0.16, 0, -0.16, 0.16, 0.02, 0.16);
      k.box(-PS, 0.02, -PS, PS, PT, PS);
      k.box(-0.02, PT - 0.05, PS, 0.02, PT - 0.01, AZ + 0.03);
      // The pull switch under the arm's end, its spindle on the face toward the line.
      k.box(-0.04, PT - 0.15, AZ - 0.04, 0.04, PT - 0.05, AZ + 0.04);
      k.circle([0, LEVER[1], AZ + 0.041], 0.012, 'z', 'soft', 10);
      // The call board on the post's face: a frame and the station's number.
      k.box(PS, 1.25, -0.12, PS + 0.015, 1.5, 0.12);
      k.rect('x', PS + 0.016, 1.28, -0.09, 1.47, 0.09, 'soft');
      k.line([[PS + 0.016, 1.43, -0.05], [PS + 0.016, 1.43, 0.05], [PS + 0.016, 1.33, -0.02]], 'edge'); // prettier-ignore
      // The stack light: three lamp tiers on a base, and a cap.
      k.cyl(0, PT, 0, 0.045, 0.02);
      for (const i of TIERS) {
        k.cyl(0, PT + 0.02 + i * 0.05, 0, 0.04, 0.05);
        k.circle([0, PT + 0.02 + i * 0.05 + 0.025, 0], 0.041, 'y', 'faint', 20);
      }
      k.cyl(0, PT + 0.17, 0, 0.04, 0.02, { r2: 0.02 });
    });
    k.moving('lever', LEVER, () => {
      k.box(-0.012, -0.01, 0.002, 0.012, 0.01, LL);
      k.tube(
        [
          [0, -0.01, LL - 0.015],
          [0, -DROP, LL - 0.015],
        ],
        0.004,
      );
    });
    k.moving('handle', LEVER, () => {
      const tier = toneOf(o, 'handle');
      k.at([-0.06, -DROP - 0.03, LL - 0.015], 0, () => k.cyl(0, 0, 0, 0.014, 0.12, { tier }), 0, -Math.PI / 2);
      k.box(-0.008, -DROP - 0.016, LL - 0.023, 0.008, -DROP + 0.002, LL - 0.007, { tier });
      // The pull tag under the bar, as big as a hand, with its arrow pointing down on the face toward the aisle.
      const [z0, z1, y0, y1] = [LL - 0.015 - TAG, LL - 0.015 + TAG, -DROP - 0.25, -DROP - 0.07];
      k.tube([[0, -DROP - 0.03, LL - 0.015], [0, y1, LL - 0.015]], 0.003, { tier }); // prettier-ignore
      k.box(-0.006, y0, z0, 0.006, y1, z1, { tier });
      const [ax, mid] = [0.007, LL - 0.015];
      k.line([[ax, y1 - 0.03, mid], [ax, y0 + 0.03, mid]], tier); // prettier-ignore
      k.line([[ax, y0 + 0.07, mid - 0.04], [ax, y0 + 0.03, mid], [ax, y0 + 0.07, mid + 0.04]], tier); // prettier-ignore
    });
  },
});
