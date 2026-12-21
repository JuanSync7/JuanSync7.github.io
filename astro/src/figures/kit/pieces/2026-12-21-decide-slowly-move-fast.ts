import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** Decide slowly, then move fast (post, 18 October 2026): the cheapest window a project has is before you build,
 *  and it is the one we rush. A cook's mise en place is the picture: every ingredient cut, measured and in its
 *  bowl before the pan is hot. The plan is laid out on the lectern, right or wrong, for anyone to point at; the
 *  estimate comes from the logs the machine wrote while the work ran, not from tickets. Then the prepared bowl
 *  is lifted (the one working part) and the work moves fast down the line.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The story is told in the cycle's first half and rewound in its second, so the loop has no seam. */
const CYCLE = 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);
const PLOT = there([[0.3, 0], [2.4, 0.6]]); // prettier-ignore

const spec: Spec = {
  id: '2026-12-21-decide-slowly-move-fast',
  day: '2026-12-21',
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
    { id: 'job', part: 'parcel', at: [1.0, 1.8], on: 'line.top', carried: true, means: 'the work, moving fast' },
  ],
  hot: 'prep.bowl',
  signature: { part: 'prep', noun: 'mise en place' },
  motion: {
    cycle: CYCLE,
    says: 'with everything laid out, the prepared bowl is lifted to the pan, the logs plot what happened, and the work moves fast down the line', // prettier-ignore
    lead: 'travel',
    tracks: [
      { mover: 'prep.bowl', action: 'lift', keys: there([[0, 0], [0.8, 0.1], [2.2, 0.28]]) }, // prettier-ignore
      {
        mover: 'job',
        action: 'travel',
        channel: 'moveX',
        keys: there([
          [0.6, 0],
          [2.5, 0.85],
        ]),
      },
      { mover: 'logs.trace', action: 'trace', keys: PLOT },
      { mover: 'logs.gantry', action: 'slide', keys: PLOT },
      { mover: 'logs.pen', action: 'slide', channel: 'moveX', keys: PLOT },
      { mover: 'logs.pen', action: 'slide', channel: 'moveZ', keys: there([[0.3, 0], [1.2, -0.35], [1.7, -0.1], [2.4, -0.45]]) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
