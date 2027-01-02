import { act, rides } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';
import type { V3 } from '../pen.ts';

/** A house's water with one wrong join in it: a removable pipe bridges the waste drum and the drinking tank. */

/** Where the tank and the drum stand, their radius and heights, the crossbar's height and the lift. */
const [CX, TZ, DZ, R, TH, DH, TOP, LIFT] = [-0.05, -0.37, 0.37, 0.25, 0.9, 0.6, 1.1, 0.34];

export const waterCrossConnection = definePart({
  id: 'water-cross-connection',
  name: 'Waste drum piped to the drinking tank',
  depicts:
    'A drinking-water tank 50 cm across and 90 cm high with a tap and a glass under it, a hooped waste drum 60 cm high beside it, and a removable U-shaped pipe seated on a flange on each, which joins the two and has a warning tag hanging from its middle; the pipe lifts straight off',
  labels: ['pipe', 'plumbing', 'water tank', 'drinking water', 'waste', 'cross connection', 'forbidden link', 'wrong join', 'dependency', 'contamination', 'tap', 'drum'], // prettier-ignore
  category: 'machine',
  stands: 'floor',
  front: 'x',
  box: () => [-0.3, 0, -0.62, 0.3, TOP + 0.035, 0.62],
  foot: () => [-0.3, -0.62, 0.3, 0.62],
  movers: () => [
    {
      name: 'link',
      pivot: [CX, TOP, 0],
      does: [act('lift', 'moveY', [0, LIFT], 'the two flanges it sits on')],
      means: 'the joining pipe: moveY 0 seated on both flanges, 0.34 lifted clear of them',
    },
    {
      name: 'tag',
      pivot: [CX, TOP, 0],
      does: [rides(act('lift', 'moveY', [0, LIFT], 'the pipe it hangs from'), 'link')],
      means: 'the warning tag on its string, riding the pipe',
    },
  ],
  hot: ['tag'],
  hotFill: { tag: 'solid' },
  from: '2027-01-02-dependency-cruiser',
  build(k, _p, o) {
    k.object('body', () => {
      k.cyl(CX, 0, TZ, R, TH);
      k.cyl(CX, TH, TZ, 0.065, 0.035);
      k.cyl(CX, 0, DZ, R, DH);
      for (const y of [0.18, 0.42]) k.circle([CX, y, DZ], R + 0.002, 'y', 'soft');
      k.cyl(CX, DH, DZ, 0.065, 0.035);
      // the tap on the tank's face, and the glass it fills
      const spout: V3[] = [[CX + R, 0.3, TZ], [0.262, 0.3, TZ], [0.262, 0.22, TZ]]; // prettier-ignore
      k.tube(spout, 0.018, { sharp: true });
      k.cyl(CX + R + 0.02, 0.3, TZ, 0.008, 0.06);
      k.box(CX + R + 0.005, 0.36, TZ - 0.035, CX + R + 0.035, 0.375, TZ + 0.035);
      k.cyl(0.262, 0, TZ, 0.034, 0.13);
    });
    k.moving('link', [CX, TOP, 0], () => {
      // three lengths, so that each is boxed close and the clash check sees the air under the crossbar
      const [a, b]: [number, number] = [TH + 0.068 - TOP, DH + 0.068 - TOP];
      const runs: V3[][] = [[[0, a, TZ], [0, 0, TZ]], [[0, 0, TZ], [0, 0, DZ]], [[0, 0, DZ], [0, b, DZ]]]; // prettier-ignore
      for (const run of runs) k.tube(run, 0.032);
      // the tag's string
      k.line([[0, -0.032, 0], [0, -0.12, 0]], 'soft'); // prettier-ignore
    });
    k.moving('tag', [CX, TOP, 0], () => {
      k.box(-0.006, -0.3, -0.09, 0.006, -0.123, 0.09, { tier: toneOf(o, 'tag') });
    });
  },
});
