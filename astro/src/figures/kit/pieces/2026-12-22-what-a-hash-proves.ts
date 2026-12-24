import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** What a hash can and can't prove (post, 18 October 2026): a hash proves the bytes didn't change, like a wax seal
 *  on a letter, and nothing else: not that the letter is true, nor who wrote it. A read-only release area is a
 *  promise about a path; a hash is a fact about the bytes. Chaining the ledger's records, each carrying the hash
 *  of the one before, shows a record was not changed after it was written; it is worth something only when
 *  someone outside the keeper can check it.
 *
 *  The beats, in the post's order: the next record is set on the chain with its seal (the one working part); it
 *  is linked to the one before; then a terminal outside the keeper replays the chain on a copy and ticks it.
 *  The release cabinet and the stamp press stand still: they are the promise and the seal the post compares a
 *  hash with, not steps of it. On the way back the terminal's screen is cleared, the links are cleared, and the
 *  volume is lifted off to wait as the next record.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

const CYCLE = 9;
const SET = thenBack([[0.6, 0], [0.8, -0.03], [1.7, -0.25]], 7.4, 1.0); // prettier-ignore

const spec: Spec = {
  id: '2026-12-22-what-a-hash-proves',
  day: '2026-12-22',
  source: 'post: a hash is a wax seal on the bytes; a hash chain shows the records were not changed, and is worth something only when someone outside the keeper checks it', // prettier-ignore
  concepts: [
    { concept: 'the hash chain', why: 'chain the records so each carries the hash of the one before, and changing an old one breaks every link after it', parts: ['chain'] }, // prettier-ignore
    { concept: 'a wax seal', why: 'a seal shows nobody opened it after it was sealed; it says nothing about whether the letter is true', parts: ['seal'] }, // prettier-ignore
    { concept: 'the release area', why: 'read-only is a promise about a path: someone can still copy a new file over the old one', parts: ['release'] }, // prettier-ignore
    { concept: 'a checker outside', why: 'a replay anyone can run on a copy, under a trust the writer cannot reach', parts: ['desk', 'outside'] }, // prettier-ignore
  ],
  floor: 2.4,
  parts: [
    { id: 'release', part: 'filing-cabinet', at: [0.4, 0.45], means: 'the read-only release area, a promise about a path' }, // prettier-ignore
    { id: 'seal', part: 'stamp-press', at: [1.8, 0.5], means: 'the wax seal pressed on the bytes' },
    { id: 'desk', part: 'table', at: [0.55, 1.45], params: { w: 0.7, d: 0.6 }, means: 'a desk outside the keeper’s reach' }, // prettier-ignore
    { id: 'outside', part: 'check-terminal', at: [0.55, 1.45], on: 'desk.top', means: 'the outside checker, replaying the chain on a copy' }, // prettier-ignore
    { id: 'chain', part: 'chained-log', at: [1.4, 1.95], means: 'the hash chain of the ledger’s records' },
  ],
  hot: 'chain.seal',
  signature: { part: 'chain', noun: 'hash chain' },
  motion: {
    cycle: CYCLE,
    says: 'the next record is set on the hash chain with its seal and linked to the one before; then a terminal outside the keeper replays the chain on a copy and ticks it', // prettier-ignore
    lead: 'stack',
    tracks: [
      { mover: 'chain.entry', action: 'stack', keys: SET },
      { mover: 'chain.seal', action: 'stack', keys: SET },
      { mover: 'chain.links', action: 'connect', keys: thenBack([[1.5, 0], [2.0, 1]], 6.8, 0.4) }, // prettier-ignore
      { mover: 'outside.output', action: 'type', keys: thenBack([[1.9, 0], [2.6, 1]], 6.0, 0.4) }, // prettier-ignore
      { mover: 'outside.verdict', action: 'tick', keys: thenBack([[2.9, 0], [3.4, 1]], 6.0, 0.4) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
