import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** A clock target is a budget (article, 18 October 2026): "run at 2.6 GHz" is a slice of about 385 ps that
 *  clock-to-q, logic, setup, jitter, skew and margin all share, as an airport's minimum connection time is
 *  shared by the landing, the walk and the boarding. The departures board with its clock is the period: a flap
 *  falls over to the next figure (the flap is the one working part). The data walks its lane from gate to gate;
 *  the timing diagram's pick moves along the waveform from launch edge to capture edge; and the budget column
 *  fills to the share that is spent, under the cap.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The story is told in the cycle's first half and rewound in its second, so the loop has no seam. */
const CYCLE = 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);
const SPEND: [number, number][] = [[0.6, 0], [2.4, 1]]; // prettier-ignore
const HOLD = 0.66; // the hold's full height in metres: its tag rides it

const spec: Spec = {
  id: '2026-12-17-a-clock-target-is-a-budget',
  day: '2026-12-17',
  source: 'article: a clock target is a budget, about 385 ps a period that the data, the clock and every team share, like an airport’s minimum connection time', // prettier-ignore
  concepts: [
    { concept: 'the clock period', why: 'period = 1 / 2.6 GHz, about 385 ps: a minimum connection time for data', parts: ['board'] }, // prettier-ignore
    { concept: 'the timing path', why: 'a flip-flop launches a value on one edge and the next captures it on the next', parts: ['path'] }, // prettier-ignore
    { concept: 'the data’s walk', why: 'the value ripples through the gates between the two flip-flops: the walk between gates', parts: ['lane', 'data'] }, // prettier-ignore
    { concept: 'the shares', why: 'each team meets its own number, and the numbers must add up to the period', parts: ['budget'] }, // prettier-ignore
  ],
  floor: 2.0,
  parts: [
    { id: 'board', part: 'flap-board', at: [0.32, 0.62], means: 'the departures board and its clock: the period' }, // prettier-ignore
    { id: 'budget', part: 'budget-column', at: [1.45, 0.4], means: 'the period’s budget, filled share by share up to the cap' }, // prettier-ignore
    { id: 'path', part: 'witness-board', at: [0.75, 1.5], means: 'the timing diagram: launch edge, data, capture edge' }, // prettier-ignore
    { id: 'lane', part: 'lane', at: [1.5, 1.5], params: { length: 0.9, width: 0.4 }, means: 'the walk from gate to gate' }, // prettier-ignore
    { id: 'data', part: 'parcel', at: [1.2, 1.5], on: 'lane.top', carried: true, means: 'the data, walking to its capture' }, // prettier-ignore
  ],
  hot: 'board.flap',
  signature: { part: 'board', noun: 'clock' },
  motion: {
    cycle: CYCLE,
    says: 'the board’s flap falls over to the next figure as the clock runs, the data walks from gate to gate, the pick moves from launch edge to capture edge, and the budget fills share by share to the cap', // prettier-ignore
    lead: 'open',
    tracks: [
      { mover: 'board.flap', action: 'open', keys: there([[0.3, 0], [0.8, -0.8], [2.0, -3.0]]) }, // prettier-ignore
      {
        mover: 'board.hand',
        action: 'spin',
        ease: 'steady',
        keys: [
          [0, 0],
          [CYCLE, 2 * Math.PI],
        ],
      },
      { mover: 'data', action: 'travel', channel: 'moveX', keys: there([[0.6, 0], [2.4, 0.5]]) }, // prettier-ignore
      { mover: 'path.pick', action: 'slide', keys: there([[0.5, -0.25], [2.4, 0.25]]) }, // prettier-ignore
      { mover: 'budget.hold', action: 'fill', keys: there(SPEND) },
      { mover: 'budget.tag', action: 'fill', keys: there(SPEND.map(([t, v]) => [t, v * HOLD])) },
    ],
  },
};

export default composed(spec);
