import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** What a hash can and can't prove (post, 18 October 2026): a hash proves the bytes didn't change, like a wax seal
 *  on a letter, and nothing else: not that the letter is true, nor who wrote it. A read-only release area is a
 *  promise about a path; a hash is a fact about the bytes. Chaining the ledger's records, each carrying the hash
 *  of the one before, shows a record was not changed after it was written; it is worth something only when
 *  someone outside the keeper can check it. The next record is set on the chain with its seal (the one working
 *  part) while the press seals a file from the release area and the outside checker replays the chain.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The story is told in the cycle's first half and rewound in its second, so the loop has no seam. */
const CYCLE = 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);
const SET = there([[0.2, -0.25], [0.8, -0.12], [2.2, 0]]); // prettier-ignore

const spec: Spec = {
  id: '2026-12-21-what-a-hash-proves',
  day: '2026-12-21',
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
    { id: 'outside', part: 'laptop', at: [0.55, 1.45], on: 'desk.top', means: 'the outside checker, replaying the chain on a copy' }, // prettier-ignore
    { id: 'chain', part: 'chained-log', at: [1.4, 1.95], means: 'the hash chain of the ledger’s records' },
  ],
  hot: 'chain.seal',
  signature: { part: 'chain', noun: 'hash chain' },
  motion: {
    cycle: CYCLE,
    says: 'the next record is set on the hash chain with its seal and linked to the one before, while the press seals a file and the release drawer is opened', // prettier-ignore
    lead: 'stack',
    tracks: [
      { mover: 'chain.entry', action: 'stack', keys: SET },
      { mover: 'chain.seal', action: 'stack', keys: SET },
      {
        mover: 'chain.links',
        action: 'connect',
        keys: there([
          [1.6, 0],
          [2.6, 1],
        ]),
      },
      {
        mover: 'seal.ram',
        action: 'press',
        keys: there([
          [0.4, 0],
          [1.4, -0.18],
        ]),
      },
      {
        mover: 'seal.seal',
        action: 'print',
        keys: there([
          [1.4, 0],
          [2.0, 1],
        ]),
      },
      {
        mover: 'release.drawer',
        action: 'slide',
        keys: there([
          [0.5, 0],
          [2.4, 0.4],
        ]),
      },
      {
        mover: 'release.sheet',
        action: 'slide',
        keys: there([
          [0.5, 0],
          [2.4, 0.4],
        ]),
      },
    ],
  },
};

export default composed(spec);
