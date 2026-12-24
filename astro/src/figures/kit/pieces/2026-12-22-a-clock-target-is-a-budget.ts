import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** A clock target is a budget (article, 18 October 2026): "run at 2.6 GHz" is a slice of about 385 ps that
 *  clock-to-q, logic, setup, jitter, skew and margin all share, as an airport's minimum connection time is
 *  shared by the landing, the walk and the boarding. The clock hand turns all the time, one turn a cycle: the
 *  period passing. Then the beats, in the article's order:
 *  1. the departures board's flap falls over to the next figure: the launch edge, a new period starts;
 *  2. the budget fills share by share up to its cap: clock-to-q, logic and setup, then the clock's share, then
 *     the margin (the hot tag rides the level: the budget is what the article is about);
 *  3. as the last share lands, the pick on the timing diagram moves from the launch edge to the capture edge:
 *     the path met its period.
 *  The data stands on its lane, still: its walk is what the budget pays for. After a hold the budget empties
 *  for the next period, the pick goes back to the next launch edge, and the board's next flap stands ready.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

const CYCLE = 9;
/** The level climbs in three shares (data, clock, teams), a short pause between each. */
const SPEND: [number, number][] = [[1.2, 0], [1.6, 0.4], [1.7, 0.4], [2.0, 0.7], [2.1, 0.7], [2.5, 1]]; // prettier-ignore
const EMPTY = 5.6; // the budget empties for the next period
const HOLD = 0.66; // the hold's full height in metres: its tag rides it

const spec: Spec = {
  id: '2026-12-22-a-clock-target-is-a-budget',
  day: '2026-12-22',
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
    { id: 'data', part: 'parcel', at: [1.2, 1.5], on: 'lane.top', carried: true, means: 'the data at its gate: its walk is what the budget pays for' }, // prettier-ignore
  ],
  hot: 'budget.tag',
  signature: { part: 'board', noun: 'clock' },
  motion: {
    cycle: CYCLE,
    says: 'the clock hand turns as the period passes, the board flips to the next figure at the launch edge, the budget fills share by share up to its cap, and as the last share lands the pick moves from the launch edge to the capture edge', // prettier-ignore
    lead: 'fill',
    tracks: [
      { mover: 'board.hand', action: 'spin', ease: 'steady', keys: [[0, 0], [CYCLE, 2 * Math.PI]] }, // prettier-ignore
      { mover: 'board.flap', action: 'open', keys: thenBack([[0.6, 0], [1.3, -3.0]], 7.0, 0.5) }, // prettier-ignore
      { mover: 'budget.hold', action: 'fill', keys: thenBack(SPEND, EMPTY, 0.9) },
      { mover: 'budget.tag', action: 'fill', keys: thenBack(SPEND.map(([t, v]) => [t, v * HOLD]), EMPTY, 0.9) }, // prettier-ignore
      { mover: 'path.pick', action: 'slide', keys: thenBack([[2.4, -0.25], [3.4, 0.25]], 6.4, 0.9) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
