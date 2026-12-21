import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** Where the GPU memory goes (article, 18 October 2026): a shared GPU is a car park. The staff cars are the
 *  weights, parked once and never moved; the visitor spaces are the KV cache, marked out before the car park
 *  opens; and a server's share of the card is a target it fills, not a cap it stays under. A visitor's car rides
 *  up the lane, the barrier lifts to let it in (the one working part), and the share's hold rises.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The story is told in the cycle's first half and rewound in its second, so the loop has no seam. */
const CYCLE = 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);
const HOLD: [number, number][] = [[0.3, 0], [1.2, 0.4], [2.4, 0.9]]; // prettier-ignore

const spec: Spec = {
  id: '2026-12-21-where-the-gpu-memory-goes',
  day: '2026-12-21',
  source: 'article: a shared GPU is a car park with a barrier, staff cars for the weights and visitor spaces for the KV cache, marked out before it opens', // prettier-ignore
  concepts: [
    { concept: 'the car park opens or it does not', why: 'it promises one conversation of the longest length before it opens; if that does not fit, the server refuses to start', parts: ['gate'] }, // prettier-ignore
    { concept: 'visitor spaces are the KV cache', why: 'each request parks one car per token of its conversation, so a long one fills a whole row', parts: ['lane', 'car'] }, // prettier-ignore
    { concept: 'staff cars are the weights', why: 'the weights are loaded once and never moved, whatever traffic comes', parts: ['weights'] }, // prettier-ignore
    { concept: 'a share is a target, not a cap', why: 'a server fills its share of the card with cache, so the share decides how much room is left for the others', parts: ['share'] }, // prettier-ignore
  ],
  floor: 2.4,
  parts: [
    { id: 'share', part: 'budget-column', at: [1.85, 0.45], means: 'the server’s share of the card, filled to its target' }, // prettier-ignore
    { id: 'weights', part: 'crate', at: [0.6, 0.6], means: 'the model’s weights, parked once' },
    { id: 'lane', part: 'lane', at: [1.2, 1.9], params: { length: 1.7 }, means: 'the visitor lane into the KV cache' },
    { id: 'car', part: 'parcel', at: [0.5, 1.9], on: 'lane.top', carried: true, means: 'a visitor: one request’s cache' }, // prettier-ignore
    { id: 'gate', part: 'barrier-gate', at: [1.5, 1.5], means: 'the car park barrier, the check before it opens' },
  ],
  hot: 'gate.boom',
  signature: { part: 'gate', noun: 'barrier' },
  motion: {
    cycle: CYCLE,
    says: 'a visitor rides up the lane, the barrier lifts to let it into the KV cache, and the share’s hold rises toward its target', // prettier-ignore
    lead: 'open',
    tracks: [
      {
        mover: 'gate.boom',
        action: 'open',
        keys: there([
          [0.6, 0],
          [1.4, -1.35],
        ]),
      },
      {
        mover: 'car',
        action: 'travel',
        channel: 'moveX',
        keys: there([
          [0.3, 0],
          [2.4, 1.35],
        ]),
      },
      { mover: 'share.hold', action: 'fill', keys: there(HOLD) },
      { mover: 'share.tag', action: 'fill', keys: there(HOLD.map(([t, v]): [number, number] => [t, v * 0.66])) },
    ],
  },
};

export default composed(spec);
