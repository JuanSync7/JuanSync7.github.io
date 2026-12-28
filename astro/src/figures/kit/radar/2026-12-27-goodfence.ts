import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** goodfence (radar, 27 December 2026): a stop hook asked a coding agent to stay, but words in its own finding
 *  made the hook read as missing, and the agent was let go. A gate stands on a harbour quay, held by a long iron
 *  hook. A line is written in the ledger on a pallet, the hook comes up off its staple and the gate swings open.
 *  The orange tag tied to the hook is the words that travelled with the refusal.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

const HOOK: [number, number][] = [[0, 0], [1.0, 0], [1.8, 2.2]]; // prettier-ignore
const LEAF: [number, number][] = [[0, 0], [1.7, 0], [3.1, 0.8]]; // prettier-ignore

const spec: Spec = {
  id: '2026-12-27-goodfence',
  day: '2026-12-27',
  source: 'repo: goodfence, whose stop hook asked a coding agent to stay until words in its own finding let it go',
  concepts: [
    { concept: 'the stop hook', why: 'it is what asks the agent to keep working, and what failed to hold it', parts: ['gate'] }, // prettier-ignore
    { concept: "the finding's words", why: 'the check writes them, and they read as a program that is missing', parts: ['ledger'] }, // prettier-ignore
    { concept: 'the quay it guards', why: 'the agent that should have stayed is away once it is open', parts: ['bollard'] }, // prettier-ignore
  ],
  floor: 2.2,
  parts: [
    { id: 'gate', part: 'quay-gate', at: [1.0, 0.4], means: 'the stop hook, holding the gate until its own words throw it off' }, // prettier-ignore
    { id: 'pallet', part: 'pallet', at: [0.5, 1.7], role: 'host', means: 'keeps the book off the wet quay' }, // prettier-ignore
    { id: 'ledger', part: 'ledger-book', at: [0.5, 1.72], on: 'pallet.top', means: 'the finding the check writes' }, // prettier-ignore
    { id: 'bollard', part: 'mooring-bollard', at: [1.85, 1.5], means: 'the quay the gate keeps' }, // prettier-ignore
  ],
  hot: 'gate.tag',
  signature: { part: 'gate', noun: 'hook' },
  motion: {
    cycle: 8,
    says: 'the finding is written, the hook is taken for missing and comes up off its staple, then the gate swings open, and later it shuts, the hook drops and the page is turned',
    lead: 'open',
    tracks: [
      { mover: 'ledger.entry', action: 'scribble', keys: thenBack([[0, 0], [0.2, 0], [1.1, 1]], 6.9, 0.4) }, // prettier-ignore
      { mover: 'gate.hook', action: 'swing', keys: thenBack(HOOK, 5.8, 0.8) },
      { mover: 'gate.tag', action: 'swing', keys: thenBack(HOOK, 5.8, 0.8) },
      { mover: 'gate.leaf', action: 'open', keys: thenBack(LEAF, 4.2, 1.3) },
    ],
  },
};

export default composed(spec);
