import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** Decide slowly, then move fast (post, 18 October 2026): the cheapest window a project has is before you build,
 *  and it is the one we rush. A cook's mise en place is the picture: every ingredient cut, measured and in its
 *  bowl before the pan is hot. The plan stands laid out on the lectern, right or wrong, for anyone to point at.
 *
 *  Beats, in the post's order:
 *  1. the estimate comes from what actually happened: the recorder's pen plots the logs the machine wrote while
 *     the work ran (the pen rides its gantry);
 *  2. with everything laid out and estimated, the heat goes on: the prepared bowl is lifted to the pan (the one
 *     working part).
 *  "Then move fast" is the bowl's quick lift itself; the work on the line stays still, ready, since a carried
 *  thing could only come back by running backwards.
 *  Then, as in the world: the bowl is set back down in its row, the chart is torn off, and the pen's carriage
 *  returns to the start of the next chart.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** Two beats over 8 s, each held, then put away by its own action; all at rest from 6.2 s until the loop joins. */
const CYCLE = 8;
const PLOT = [[0.1, 0], [1.3, 0.6]] as const; // prettier-ignore
/** The chart is torn off, then the carriage runs home. */
const TEAR = 5.0;
const HOME = 5.4;

const spec: Spec = {
  id: '2026-12-22-decide-slowly-move-fast',
  day: '2026-12-22',
  source: 'post: before you build is the cheapest window, so lay everything out like a cook’s mise en place, estimate from the logs of what happened, then move fast', // prettier-ignore
  concepts: [
    { concept: 'mise en place', why: 'every ingredient cut, measured and in its bowl before the pan is hot: the prep table is the cheap window', parts: ['counter', 'prep'] }, // prettier-ignore
    { concept: 'lay it all out', why: 'the workflows, the plans, the whole system on the page, right or wrong, so anyone can say this doesn’t fit', parts: ['plan'] }, // prettier-ignore
    { concept: 'logs, not tickets', why: 'activity logs remember what actually happened, written by the machine while the work ran', parts: ['cart', 'logs'] }, // prettier-ignore
    { concept: 'move fast', why: 'once it is decided, turn up the heat and implement rapidly', parts: ['line', 'job'] }, // prettier-ignore
  ],
  floor: 2.2,
  parts: [
    { id: 'counter', part: 'table', at: [0.55, 0.5], params: { w: 0.8, d: 0.7, h: 0.9 }, means: 'the prep counter' },
    { id: 'prep', part: 'prep-board', at: [0.55, 0.5], on: 'counter.top', means: 'the mise en place, every bowl ready' }, // prettier-ignore
    { id: 'cart', part: 'trolley', at: [1.62, 0.6], means: 'the cart the recorder stands on' },
    { id: 'logs', part: 'chart-recorder', at: [1.62, 0.6], on: 'cart.top', means: 'the logs the machine wrote while the work ran' }, // prettier-ignore
    { id: 'plan', part: 'lectern', at: [0.35, 1.6], means: 'the plan, laid out for anyone to point at' },
    { id: 'line', part: 'lane', at: [1.45, 1.8], params: { length: 1.2 }, means: 'the line the work runs down once decided' }, // prettier-ignore
    { id: 'job', part: 'parcel', at: [1.0, 1.8], on: 'line.top', means: 'the work, ready to move fast' },
  ],
  hot: 'prep.bowl',
  signature: { part: 'prep', noun: 'mise en place' },
  motion: {
    cycle: CYCLE,
    says: 'the logs plot what actually happened, then, with everything laid out, the prepared bowl is lifted to the pan and the work moves fast', // prettier-ignore
    lead: 'trace',
    tracks: [
      { mover: 'logs.trace', action: 'trace', keys: thenBack(PLOT, TEAR, 0.4) },
      { mover: 'logs.gantry', action: 'slide', keys: thenBack(PLOT, HOME, 0.8) },
      { mover: 'logs.pen', action: 'slide', channel: 'moveX', keys: thenBack(PLOT, HOME, 0.8) },
      { mover: 'logs.pen', action: 'slide', channel: 'moveZ', keys: thenBack([[0.1, 0], [0.5, -0.35], [0.9, -0.1], [1.3, -0.45]], HOME, 0.8) }, // prettier-ignore
      { mover: 'prep.bowl', action: 'lift', keys: thenBack([[1.0, 0], [2.6, 0.3]], 4.0, 0.8) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
