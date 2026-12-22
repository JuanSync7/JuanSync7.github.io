import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** Unknown is not zero (post, 18 October 2026): a dashboard said a set of jobs wasted no memory at all, when
 *  their waste could not be worked out; a missing value had become a zero. Hospital heart monitors refuse that:
 *  when an electrode falls off, the monitor does not draw a flat line, it sounds "lead off".
 *
 *  The beats, in the post's order: the heart monitor draws its trace; the lead swings loose (the one working
 *  part) and the monitor clears its screen to show lead off, never a flat line. Then the dashboard, fed the
 *  missing values as zeros, plots on, and the meter on the trolley swings to a confident zero. On the way back
 *  the lead is plugged in again, the dashboard's chart is cleared and its pen goes home, and the meter falls
 *  back. The store behind them holds the rows the missing values came from, and stays still.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

const CYCLE = 10;
const PLOT = thenBack([[2.4, 0], [4.4, 0.6]], 7.0, 1.0); // prettier-ignore

const spec: Spec = {
  id: '2026-12-22-unknown-is-not-zero',
  day: '2026-12-22',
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
    says: 'the heart monitor draws its trace until the lead swings loose and it clears to lead off, not a flat line; then the dashboard plots the missing values on and the meter swings to a confident zero', // prettier-ignore
    lead: 'swing',
    tracks: [
      { mover: 'monitor.trace', action: 'trace', keys: thenBack([[0, 0], [0.6, 0.6]], 1.1, 0.4) }, // prettier-ignore
      { mover: 'monitor.lead', action: 'swing', keys: thenBack([[0.4, 0], [0.8, -0.15], [2.4, -0.7]], 6.0, 0.8) }, // prettier-ignore
      { mover: 'dashboard.trace', action: 'trace', keys: thenBack([[2.4, 0], [4.4, 0.6]], 7.0, 0.4) }, // prettier-ignore
      { mover: 'dashboard.gantry', action: 'slide', keys: PLOT },
      { mover: 'dashboard.pen', action: 'slide', channel: 'moveX', keys: PLOT },
      { mover: 'dashboard.pen', action: 'slide', channel: 'moveZ', keys: [[2.4, 0], [3.0, -0.4], [3.5, 0]] }, // prettier-ignore
      { mover: 'zero.needle', action: 'swing', keys: thenBack([[3.4, 0], [4.4, 1.04]], 7.3, 0.8) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
