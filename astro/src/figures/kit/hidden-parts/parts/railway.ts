// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act, rides } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';
import type { Pen, Tier } from '../pen.ts';

/** A railway signal box: the interlocking lever frame a signalman works, and the semaphore signal it sets. */

/** The frame's base: its half-depth (x), height and half-length (z). The levers' pivots stand along LX on it. */
const [BX, BH, BZ, LX] = [0.2, 0.1, 0.6, -0.04];
/** The levers' z, the one that is pulled, how far a lever leans back when normal, and its blade's length. */
const LEVERS = [-0.48, -0.32, -0.16, 0, 0.16, 0.32, 0.48];
const [ZM, LEAN, LL] = [0.16, 0.24, 0.92];
/** The locking bars along the front of the base (x), under which the tappets of each lever slide. */
const BARS = [0.1, 0.13, 0.16];

/** A lever drawn upright about its pivot: the blade with its number plate, the turned grip, the catch rod and its block. */
const lever = (k: Pen): void => {
  k.box(-0.012, 0.015, -0.02, 0.012, LL, 0.02);
  k.rect('x', 0.013, 0.5, -0.016, 0.58, 0.016, 'soft');
  k.cyl(0, LL, 0, 0.017, 0.15);
  k.tube([[0.022, LL - 0.1, 0], [0.022, 0.12, 0]], 0.005); // prettier-ignore
  k.box(0.015, 0.06, -0.016, 0.042, 0.12, 0.016);
};
/** A lever's catch handle, about the same pivot: the flat handle a hand closes against the grip to free the lever. */
const catchOf = (k: Pen, tier: Tier): void => {
  k.box(0.03, LL - 0.05, -0.022, 0.06, LL + 0.17, 0.022, { tier });
  k.line([[0.061, LL - 0.03, 0], [0.061, LL + 0.15, 0]], tier); // prettier-ignore
  k.box(0.03, LL - 0.09, -0.012, 0.046, LL - 0.05, 0.012, { tier });
};

export const leverFrame = definePart({
  id: 'lever-frame',
  name: 'Signal box lever frame',
  depicts:
    'The interlocking lever frame of a railway signal box, 1.2 m long: seven 107 cm levers in a cast base, each leaning back when normal, with a number plate, a turned grip and a catch handle whose rod runs down the blade to a block at its foot. Locking bars run along the front of the base, so a lever comes over toward the signalman only when the levers it depends on are set and none that conflicts is pulled. One lever is pulled over, and its catch handle is the accent',
  labels: ['guard', 'write guard', 'interlocking', 'lever frame', 'signal box', 'locked lever', 'deterministic check', 'permission check', 'sql firewall', 'deny by default', 'rules in steel', 'railway', 'points and signals'], // prettier-ignore
  category: 'machine',
  stands: 'floor',
  front: 'x',
  from: '2026-12-16-claix-core',
  box: () => [-0.312, 0, -BZ, BX, 1.172, BZ],
  foot: () => [-BX, -BZ, BX, BZ],
  movers: () => {
    const reach: [number, number, number, number, number, number] = [-0.32, BH, ZM - 0.03, 0.34, 1.18, ZM + 0.03];
    const over = act('swing', 'turnZ', [-2 * LEAN, 0], 'its pivot in the base');
    return [
      { name: 'lever', pivot: [LX, BH, ZM], does: [over], reach, means: `the lever that is pulled: turnZ 0 normal, leaning back, −${2 * LEAN} reversed, pulled over toward the signalman (+x)` }, // prettier-ignore
      { name: 'catch', pivot: [LX, BH, ZM], does: [rides({ ...over, by: 'the lever it is on' }, 'lever')], reach, means: 'the catch handle of the pulled lever: comes over with it (the same turnZ)' }, // prettier-ignore
    ];
  },
  hot: ['catch'],
  build(k, _p, o) {
    k.object('body', () => {
      k.box(-BX, 0, -BZ, BX, BH, BZ);
      // Each lever's slot in the quadrant plate, and the locking: three bars along the front, a tappet a lever.
      for (const z of LEVERS) {
        k.rect('y', BH + 0.001, -0.17, z - 0.03, 0.07, z + 0.03, 'faint');
        k.line([[0.085, BH + 0.001, z], [0.175, BH + 0.001, z]], 'faint'); // prettier-ignore
      }
      for (const x of BARS) k.line([[x, BH + 0.001, -BZ + 0.04], [x, BH + 0.001, BZ - 0.04]], 'soft'); // prettier-ignore
    });
    // The levers that stay normal, each its own object leaning back in its slot, its catch in the same tone.
    LEVERS.filter((z) => z !== ZM).forEach((z, i) =>
      k.object(
        `still-${i}`,
        () =>
        k.at([LX, BH, z], 0, () => {
          lever(k);
          catchOf(k, 'edge');
        }, 0, LEAN), // prettier-ignore
      ),
    );
    k.moving('lever', [LX, BH, ZM], () => k.at([0, 0, 0], 0, () => lever(k), 0, LEAN));
    // The catch of the lever that comes over: the accent, not the lever.
    k.moving('catch', [LX, BH, ZM], () => k.at([0, 0, 0], 0, () => catchOf(k, toneOf(o, 'catch')), 0, LEAN));
  },
});

/** The signal's plinth half-side and height, its post's half-side and top, and the arm's pivot (x, y). */
const [QS, QH, PS, PT] = [0.16, 0.08, 0.06, 1.62];
const [AX, AY] = [0.095, 1.4];
/** The ladder's foot behind the post (−x), where it meets the post, and its stiles' z. */
const [FX, TX, TY, SZ] = [-0.3, -0.075, 1.5, 0.07];

export const semaphoreSignal = definePart({
  id: 'semaphore-signal',
  name: 'Semaphore signal',
  depicts:
    'A short-post semaphore stop signal, as stands at a platform end or a siding, 1.74 m to the top of its finial: a square timber post on a plinth, a 71 cm arm with a band near its end pivoted on a spindle in front of the post, a spectacle plate with two glasses on the far side of the pivot, an oil lamp behind the spectacle, and a ladder up the back. The arm level says stop, and it drops to say the line is clear',
  labels: ['semaphore', 'signal arm', 'stop signal', 'line clear', 'proceed', 'allow or deny', 'go or stop', 'railway signal', 'answer shown', 'decision shown', 'all clear'], // prettier-ignore
  category: 'machine',
  stands: 'floor',
  front: 'x',
  from: '2026-12-16-claix-core',
  box: () => [FX - 0.012, 0, -QS, QS, PT + 0.12, QS],
  foot: () => [-QS, -QS, QS, QS],
  movers: () => [
    { name: 'arm', pivot: [AX, AY, 0], does: [act('open', 'turnX', [-0.75, 0], 'its spindle on the post')], reach: [AX - 0.012, 0.86, -0.7, AX + 0.014, 1.66, 0.26], means: 'the arm with its spectacle: turnX 0 level (stop), −0.75 dropped (the line is clear)' }, // prettier-ignore
  ],
  build(k) {
    k.object('body', () => {
      k.box(-QS, 0, -QS, QS, QH, QS);
      k.box(-PS, QH, -PS, PS, PT, PS);
      k.cyl(0, PT, 0, 0.05, 0.12, { r2: 0.008 });
      // The spindle the arm turns on, and the lamp on the post's side, behind the spectacle.
      k.at([PS, AY, 0], 0, () => k.cyl(0, 0, 0, 0.02, 0.02), 0, -Math.PI / 2);
      k.box(-0.04, AY - 0.07, PS, 0.05, AY + 0.06, PS + 0.1);
      k.cyl(0.005, AY + 0.06, PS + 0.05, 0.025, 0.04, { r2: 0.012 });
      // The ladder up the back, drawn with the post it leans on.
      for (const z of [-SZ, SZ]) k.tube([[FX, 0.012, z], [TX, TY, z]], 0.01); // prettier-ignore
      for (let i = 1; i <= 6; i++) {
        const t = i / 7;
        k.tube([[FX + (TX - FX) * t, TY * t, -SZ], [FX + (TX - FX) * t, TY * t, SZ]], 0.006); // prettier-ignore
      }
    });
    // The arm, drawn about its pivot: the blade toward −z with its band, the spectacle and its two glasses toward +z.
    k.moving('arm', [AX, AY, 0], () => {
      k.box(-0.01, -0.065, -0.66, 0.01, 0.065, 0.07);
      k.rect('x', 0.011, -0.065, -0.56, 0.065, -0.47, 'soft');
      k.box(-0.01, -0.12, 0.07, 0.01, 0.065, 0.22);
      k.circle([0.011, 0.01, 0.145], 0.042, 'x', 'soft', 16);
      k.circle([0.011, -0.075, 0.145], 0.032, 'x', 'soft', 16);
    });
  },
});
