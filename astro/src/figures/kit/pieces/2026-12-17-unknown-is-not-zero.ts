import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** Unknown is not zero (post, 18 October 2026): a dashboard said a set of jobs wasted no memory at all, when
 *  their waste could not be worked out; a missing value had become a zero. Hospital heart monitors refuse that:
 *  when an electrode falls off, the monitor does not draw a flat line, it sounds "lead off". The heart monitor
 *  draws its trace until the lead swings loose (the loose lead is the one working part); the dashboard's
 *  recorder plots on; the meter on the trolley drops to a confident zero; and the store behind them holds the
 *  rows the missing values came from.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The story is told in the cycle's first half and rewound in its second, so the loop has no seam. */
const CYCLE = 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);
const PLOT = there([[0.3, 0], [2.4, 0.6]]); // prettier-ignore

const spec: Spec = {
  id: '2026-12-17-unknown-is-not-zero',
  day: '2026-12-17',
  source: 'post: a missing value that turns into a zero looks like an answer; a heart monitor sounds lead off instead of drawing a flat line, because unknown is not zero', // prettier-ignore
  concepts: [
    { concept: 'lead off', why: 'a loose wire means nobody knows anything yet, so go and look; it is not a flat line', parts: ['monitor'] }, // prettier-ignore
    { concept: 'the dashboard', why: 'a chart line dips to zero exactly where the data is missing, instead of leaving a gap', parts: ['desk', 'dashboard'] }, // prettier-ignore
    { concept: 'a confident zero', why: 'a clean, confident number that was wrong: “we don’t know” had become “nothing was wasted”', parts: ['cart', 'zero'] }, // prettier-ignore
    { concept: 'missing stays missing', why: 'through the database, the API and the page, a missing value shows as a dash, not a zero', parts: ['store'] }, // prettier-ignore
  ],
  floor: 2.2,
  parts: [
    { id: 'monitor', part: 'patient-monitor', at: [0.45, 0.5], means: 'the heart monitor, its lead come loose' },
    { id: 'desk', part: 'table', at: [1.6, 0.6], params: { w: 1.0, d: 0.95, h: 0.72 }, means: 'the dashboard’s desk' }, // prettier-ignore
    { id: 'dashboard', part: 'chart-recorder', at: [1.6, 0.6], on: 'desk.top', means: 'the dashboard, plotting' },
    { id: 'cart', part: 'trolley', at: [0.68, 1.62], means: 'the cart the meter stands on' },
    { id: 'zero', part: 'analogue-meter', at: [0.68, 1.62], on: 'cart.top', means: 'the meter reading a confident zero' }, // prettier-ignore
    { id: 'store', part: 'drawer-store', at: [1.72, 1.72], means: 'the database the missing values came from' },
  ],
  hot: 'monitor.lead',
  signature: { part: 'monitor', noun: 'heart monitor' },
  motion: {
    cycle: CYCLE,
    says: 'the heart monitor draws its trace until the lead swings loose, which it shows as lead off and not as a flat line, while the dashboard plots on and the meter drops to a confident zero', // prettier-ignore
    lead: 'swing',
    tracks: [
      { mover: 'monitor.trace', action: 'trace', keys: there([[0, 0], [0.9, 0.6]]) }, // prettier-ignore
      { mover: 'monitor.lead', action: 'swing', keys: there([[0.4, 0], [0.8, -0.15], [2.2, -0.7]]) }, // prettier-ignore
      { mover: 'dashboard.trace', action: 'trace', keys: PLOT },
      { mover: 'dashboard.gantry', action: 'slide', keys: PLOT },
      { mover: 'dashboard.pen', action: 'slide', channel: 'moveX', keys: PLOT },
      { mover: 'dashboard.pen', action: 'slide', channel: 'moveZ', keys: there([[0.3, 0], [1.2, -0.4], [1.6, 0], [2.4, -0.3]]) }, // prettier-ignore
      { mover: 'zero.needle', action: 'swing', keys: there([[0.8, 0], [2.0, 1.0]]) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
