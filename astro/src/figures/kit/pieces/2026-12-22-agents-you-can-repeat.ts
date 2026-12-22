import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** Agents you can repeat (article, 24 October 2026): the agents I trust are the ones with every decision a script
 *  could make taken away from them. A foundry ships a rule deck and a program checks every layout against it,
 *  every time; a playbook packs the rules, the kernel, the checks and the examples for one job, and workers each
 *  take one narrow brief. The beats, in the article's order:
 *  1. the reader feeds the next card of the rule deck (hot): one rule, kept with the failure that made it;
 *  2. the rule turns into a check: the gauge takes a card through its slot, the same way every time;
 *  3. the sorter posts a worker its brief: one narrow slice each;
 *  4. the worker builds with the kernel: its functions run, lit along the board's traces chip to chip.
 *  Then, after a hold, the line resets in the order it ran: the gauge's card comes back out of its slot, the
 *  reader's next card stands half fed, the posted slip goes back into its cubby, and the kernel's run clears.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

const CYCLE = 9;
const GAUGE = thenBack([[1.4, 0], [2.5, -0.435]], 5.2, 0.8); // prettier-ignore

const spec: Spec = {
  id: '2026-12-22-agents-you-can-repeat',
  day: '2026-12-22',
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
    says: 'the reader feeds the next card of the rule deck, the gauge takes a card through its slot the same way every time, the sorter posts a worker its brief, and the worker builds with the kernel', // prettier-ignore
    lead: 'slide',
    tracks: [
      { mover: 'reader.card', action: 'slide', keys: thenBack([[0.3, 0], [0.8, 0.08], [1.6, 0.28]], 6.0, 0.8) }, // prettier-ignore
      { mover: 'gauge.card', action: 'slide', keys: GAUGE },
      { mover: 'gauge.label', action: 'slide', keys: GAUGE },
      { mover: 'briefs.slip', action: 'slide', keys: thenBack([[2.4, 0], [3.2, 0.3]], 6.8, 0.7) }, // prettier-ignore
      { mover: 'kernel.traces', action: 'trace', keys: thenBack([[3.1, 0], [4.1, 1]], 7.6, 0.4) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
