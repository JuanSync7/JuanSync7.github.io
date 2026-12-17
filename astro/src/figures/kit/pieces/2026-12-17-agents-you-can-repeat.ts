import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** Agents you can repeat (article, 24 October 2026): the agents I trust are the ones with every decision a script
 *  could make taken away from them. A foundry ships a rule deck and a program checks every layout against it,
 *  every time; a playbook packs the rules, the kernel, the checks and the examples for one job, and workers each
 *  take one narrow brief. The card reader feeds the deck one card at a time (the card is the one working part),
 *  the gauge passes the next card through its slot the same way every time, the board is the kernel the agent
 *  builds with, and the sorter posts each worker its brief.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The story is told in the cycle's first half and rewound in its second, so the loop has no seam. */
const CYCLE = 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);

const spec: Spec = {
  id: '2026-12-17-agents-you-can-repeat',
  day: '2026-12-17',
  source: 'article: an agent you can repeat works from a rule deck that a check decides the same way every time, with a kernel to build with and workers that each take one brief', // prettier-ignore
  concepts: [
    { concept: 'the rule deck', why: 'one rule per card, each kept with the failure that created it', parts: ['reader'] }, // prettier-ignore
    { concept: 'the check', why: 'code that decides a rule, with the same verdict every time', parts: ['cart', 'gauge'] }, // prettier-ignore
    { concept: 'the kernel', why: 'the code the agent builds with, so it does not invent its own', parts: ['bench', 'kernel'] }, // prettier-ignore
    { concept: 'the workers', why: 'each takes one narrow brief, and a script starts and collects them', parts: ['briefs'] }, // prettier-ignore
  ],
  floor: 2.0,
  parts: [
    { id: 'bench', part: 'table', at: [0.85, 0.5], params: { w: 1.2, d: 0.7, h: 0.8 }, role: 'host', means: 'the bench the job is done at' }, // prettier-ignore
    { id: 'reader', part: 'card-reader', at: [0.55, 0.5], on: 'bench.top', means: 'the rule deck, fed one card at a time' }, // prettier-ignore
    { id: 'kernel', part: 'circuit-board', at: [1.15, 0.5], on: 'bench.top', means: 'the kernel the agent builds with' }, // prettier-ignore
    { id: 'cart', part: 'trolley', at: [1.42, 1.45], role: 'host', means: 'the check’s trolley' },
    { id: 'gauge', part: 'skill-gauge', at: [1.42, 1.45], on: 'cart.top', means: 'the check: the card passes its slot or it does not' }, // prettier-ignore
    { id: 'briefs', part: 'pigeonhole-sorter', at: [0.4, 1.45], means: 'one brief per worker' },
  ],
  hot: 'reader.card',
  signature: { part: 'reader', noun: 'deck' },
  motion: {
    cycle: CYCLE,
    says: 'the reader feeds the rule deck one card at a time, the gauge takes the next card through its slot the same way every time, and the sorter posts a worker its brief', // prettier-ignore
    lead: 'slide',
    tracks: [
      { mover: 'reader.card', action: 'slide', keys: there([[0.3, 0], [0.8, 0.08], [1.8, 0.28]]) }, // prettier-ignore
      { mover: 'kernel.traces', action: 'trace', keys: there([[0.6, 0], [1.6, 1]]) }, // prettier-ignore
      { mover: 'gauge.card', action: 'slide', keys: there([[1.4, 0], [2.6, -0.435]]) }, // prettier-ignore
      { mover: 'gauge.label', action: 'slide', keys: there([[1.4, 0], [2.6, -0.435]]) }, // prettier-ignore
      { mover: 'briefs.slip', action: 'slide', keys: there([[2.0, 0], [2.8, 0.3]]) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
