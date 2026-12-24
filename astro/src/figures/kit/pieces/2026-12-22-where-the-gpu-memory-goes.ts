import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** Where the GPU memory goes (article, 18 October 2026): a shared GPU is a car park. The staff cars are the
 *  weights, parked once and never moved; the visitor spaces are the KV cache, marked out before the car park
 *  opens; and a server's share of the card is a target it fills, not a cap it stays under.
 *
 *  The beats, in the article's order: the weights are already parked (the crate stands still), and the share's
 *  hold rises to its target, its tag the one working part, the spaces marked out before the car park opens;
 *  then the barrier lifts for the visitor waiting at it. The car does not drive in: it waits at the barrier, where it
 *  reads. On the way back the barrier falls after a hold, then the share falls back as the server lets go.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

const CYCLE = 9;
const HOLD = thenBack([[0.4, 0], [0.9, 0.12], [2.6, 1]], 6.6, 1.2); // prettier-ignore

const spec: Spec = {
  id: '2026-12-22-where-the-gpu-memory-goes',
  day: '2026-12-22',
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
  hot: 'share.tag',
  signature: { part: 'gate', noun: 'barrier' },
  motion: {
    cycle: CYCLE,
    says: 'the share’s hold rises to its target, the cache marked out before the car park opens; then the barrier lifts for the visitor waiting at it', // prettier-ignore
    lead: 'open',
    tracks: [
      { mover: 'share.hold', action: 'fill', keys: HOLD },
      { mover: 'share.tag', action: 'fill', keys: HOLD.map(([t, v]): [number, number] => [t, v * 0.66]) },
      { mover: 'gate.boom', action: 'open', keys: thenBack([[2.3, 0], [3.6, -1.35]], 5.2, 1.1) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
