import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** The same drawing, fifty times (post, 18 November 2026): asked for "a figure for the documents section"
 *  with nothing else to go on, five agents drew five stacks of paper; naming the object, a filing cabinet whose
 *  nearest drawer slides open, gave five cabinets; the playbook decided whether a drawing held up on the site.
 *
 *  Beats, in the post's order: the top paper card lifts off the stack on the table, the same default answer again
 *  (the hot piece); naming the object: the filing cabinet's nearest drawer slides open, and the card is set back
 *  down, the default put aside; the playbook's gauge runs down the contact sheet of the fifty and decides. A
 *  judge sits apart. Back by real actions, in the order the work ends: the gauge is drawn back to the head of the
 *  column for the next sheet, then the drawer is shut.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

const CYCLE = 9;
const OPEN = thenBack([[2.1, 0], [3.0, 0.45]], 6.2, 0.6); // prettier-ignore
const GAUGE = thenBack([[3.4, -0.25], [4.8, 0.17]], 5.4, 0.8); // prettier-ignore

const spec: Spec = {
  id: '2026-12-22-the-same-drawing-fifty-times',
  day: '2026-12-22',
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
    says: 'the top paper card lifts off the stack, the same answer again; then the filing cabinet the prompt named slides its drawer open as the card is set down; then the playbook’s gauge runs down the contact sheet and decides', // prettier-ignore
    lead: 'lift',
    tracks: [
      { mover: 'stack.card', action: 'lift', keys: [[0.3, 0], [0.8, 0.04], [2.2, 0.14], [2.9, 0.14], [3.4, 0]] }, // prettier-ignore
      { mover: 'cabinet.drawer', action: 'slide', keys: OPEN },
      { mover: 'cabinet.sheet', action: 'slide', keys: OPEN },
      { mover: 'proof.edge', action: 'slide', keys: GAUGE },
      { mover: 'proof.gauge', action: 'slide', keys: GAUGE },
    ],
  },
};

export default composed(spec);
