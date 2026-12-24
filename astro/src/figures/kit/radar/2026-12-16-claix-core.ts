import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** claix-core (radar, 16 December 2026): a guard that answers allow, deny or needs approval for a write to a
 *  database before the write happens, with no model in the decision, and that captures the undo first. In a
 *  railway signal box, the lever comes over only when the interlocking lets it (the catch handle in the
 *  signalman's hand is the one working part), and only then does the arm of the signal outside drop to say the
 *  line is clear. The entry in the register on the desk is written before the lever moves, as the undo is
 *  captured before the write, the rules stand written on the lectern, and the low store beside the frame is
 *  the database the write is bound for.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The story is told in the cycle's first half and rewound in its second, so the loop has no seam. */
const CYCLE = 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);
const OVER = there([[0.6, 0], [1.8, -0.48]]); // prettier-ignore

const spec: Spec = {
  id: '2026-12-16-claix-core',
  day: '2026-12-16',
  source: 'repo: claix-core, a guard between an agent and a database that answers allow, deny or needs approval before a write, by rules and with no model, and captures the undo first', // prettier-ignore
  concepts: [
    { concept: 'guard', why: 'a statement is checked against written rules before it runs, and what no rule covers is denied', parts: ['frame'] }, // prettier-ignore
    { concept: 'allow or deny', why: 'the answer is one of three words, shown before anything is written', parts: ['signal'] }, // prettier-ignore
    { concept: 'database', why: 'the write is bound for a database the guard reads but never writes to itself', parts: ['store'] }, // prettier-ignore
    { concept: 'record', why: 'the rows a write would change are recorded first, so the undo exists before the write', parts: ['register'] }, // prettier-ignore
    { concept: 'spec', why: 'the rules are a written file a team reviews, compiled to one query', parts: ['rules'] }, // prettier-ignore
  ],
  floor: 2.2,
  parts: [
    { id: 'signal', part: 'semaphore-signal', at: [0.95, 0.74], means: 'the answer: the arm level says stop, dropped says the write may go' }, // prettier-ignore
    { id: 'rules', part: 'lectern', at: [1.85, 0.35], means: 'the written rules the guard decides by' }, // prettier-ignore
    { id: 'frame', part: 'lever-frame', at: [1.05, 1.52], means: 'the guard: a lever comes over only when the locking lets it' }, // prettier-ignore
    { id: 'desk', part: 'table', at: [0.42, 1.85], params: { w: 0.6, d: 0.6, h: 0.78 }, role: 'host', means: 'the signalman’s desk' }, // prettier-ignore
    { id: 'register', part: 'ledger-book', at: [0.42, 1.85], on: 'desk.top', means: 'the undo, entered in the register before the lever is pulled' }, // prettier-ignore
    { id: 'store', part: 'drawer-store', at: [1.9, 1.0], means: 'the database the write is bound for' }, // prettier-ignore
  ],
  hot: 'frame.catch',
  signature: { part: 'frame', noun: 'guard' },
  motion: {
    cycle: CYCLE,
    says: 'the entry is written in the register first, then the catch is gripped and the lever comes over because the locking lets it, and only then does the arm of the signal drop', // prettier-ignore
    lead: 'open',
    tracks: [
      { mover: 'register.entry', action: 'scribble', keys: there([[0.2, 0], [0.6, 1]]) }, // prettier-ignore
      { mover: 'frame.lever', action: 'swing', keys: OVER },
      { mover: 'frame.catch', action: 'swing', keys: OVER },
      { mover: 'signal.arm', action: 'open', keys: there([[1.8, 0], [2.5, -0.75]]) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
