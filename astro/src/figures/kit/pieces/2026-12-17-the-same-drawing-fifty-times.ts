import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** The same drawing, fifty times (post, 18 November 2026): asked for "a figure for the documents section"
 *  with nothing else to go on, five agents drew five stacks of paper; naming the object, a filing cabinet whose
 *  nearest drawer slides open, gave five cabinets; the playbook decided whether a drawing held up on the site.
 *  On the table the model's default answer, a stack of paper cards, fans its top card (the card is the one
 *  working part); the filing cabinet the prompt named opens its drawer; and at the proofing desk the playbook's
 *  gauge runs down the contact sheet of the fifty, while a judge sits apart.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The story is told in the cycle's first half and rewound in its second, so the loop has no seam. */
const CYCLE = 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);
const OPEN = there([[0.9, 0], [2.4, 0.45]]); // prettier-ignore
const GAUGE = there([[0.6, -0.25], [2.4, 0.17]]); // prettier-ignore

const spec: Spec = {
  id: '2026-12-17-the-same-drawing-fifty-times',
  day: '2026-12-17',
  source: 'post: asked for the same drawing fifty times, the model alone drew a stack of paper, naming a filing cabinet drew cabinets, and a playbook’s checks decided what held up', // prettier-ignore
  concepts: [
    { concept: 'the default answer', why: 'with nothing to go on the model picked the most likely answer, a pile of paper cards, every time', parts: ['table', 'stack', 'stack-2'] }, // prettier-ignore
    { concept: 'naming the object', why: 'asking for a filing cabinet whose nearest drawer slides open gave five cabinets', parts: ['cabinet'] }, // prettier-ignore
    { concept: 'the playbook’s checks', why: 'fifty drawings laid side by side, and checks that caught what the model never reported', parts: ['proof'] }, // prettier-ignore
    { concept: 'blind judges', why: 'fresh models that did not know which set-up made which drawing scored them', parts: ['judge'] }, // prettier-ignore
  ],
  floor: 2.2,
  parts: [
    { id: 'cabinet', part: 'filing-cabinet', at: [0.42, 0.45], means: 'the filing cabinet the prompt named' },
    { id: 'proof', part: 'figure-proof-desk', at: [1.75, 0.6], means: 'the contact sheet of the fifty, and the playbook’s gauge' }, // prettier-ignore
    { id: 'table', part: 'table', at: [0.72, 1.62], params: { w: 1.0, d: 0.6, h: 0.8 }, means: 'the table the default answers pile on' }, // prettier-ignore
    { id: 'stack', part: 'paper-stack', at: [0.95, 1.62], on: 'table.top', means: 'the model’s default answer: a stack of paper cards' }, // prettier-ignore
    { id: 'stack-2', part: 'paper-stack', at: [0.46, 1.62], on: 'table.top', means: 'the same answer again' }, // prettier-ignore
    { id: 'judge', part: 'office-chair', at: [1.7, 1.7], means: 'the blind judge’s seat' },
  ],
  hot: 'stack.card',
  signature: { part: 'cabinet', noun: 'filing cabinet' },
  motion: {
    cycle: CYCLE,
    says: 'the top paper card lifts and fans out, the same answer again, while the filing cabinet the prompt named slides its drawer open and the playbook’s gauge runs down the contact sheet', // prettier-ignore
    lead: 'lift',
    tracks: [
      { mover: 'stack.card', action: 'lift', keys: there([[0.2, 0], [0.8, 0.05], [2.2, 0.14]]) }, // prettier-ignore
      { mover: 'cabinet.drawer', action: 'slide', keys: OPEN },
      { mover: 'cabinet.sheet', action: 'slide', keys: OPEN },
      { mover: 'proof.edge', action: 'slide', keys: GAUGE },
      { mover: 'proof.gauge', action: 'slide', keys: GAUGE },
    ],
  },
};

export default composed(spec);
