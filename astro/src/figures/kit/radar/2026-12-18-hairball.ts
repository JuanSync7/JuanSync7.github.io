import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** hairball (radar, 18 December 2026): a linter for chip code that gives every block a score for how hard it is
 *  to follow and fails the run when one block is over its limit. At a quarry gate, the weighbridge is the
 *  score (its needle is the one working part): a crate, the block, is driven onto the deck, the needle swings
 *  past the limit marked and written on the dial. A pallet of small parcels waits at the front, the same
 *  logic after the clean-up, each piece well under the limit.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The story is told in the cycle's first half and rewound in its second, so the loop has no seam. */
const CYCLE = 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);

const spec: Spec = {
  id: '2026-12-18-hairball',
  day: '2026-12-18',
  source: 'repo: hairball, a linter that weighs every block of Verilog and gives it a cognitive complexity score, then fails the run when one block is over its limit', // prettier-ignore
  concepts: [
    { concept: 'block', why: 'each always block of the design is weighed as one load', parts: ['block'] },
    { concept: 'score', why: 'the weighbridge gives the block a score for how hard it is to follow, against a limit', parts: ['bridge'] }, // prettier-ignore
    { concept: 'clean-up', why: 'the same logic split into small named pieces, each far under the limit', parts: ['pile', 'piece-1', 'piece-2', 'piece-3'] }, // prettier-ignore
  ],
  floor: 2.6,
  parts: [
    { id: 'bridge', part: 'weighbridge', at: [1.2, 0.8], means: 'the score: a deck to weigh a block on, a dial with the limit marked and written' }, // prettier-ignore
    { id: 'block', part: 'crate', at: [0.7, 0.8], on: 'bridge.deck', carried: true, means: 'the block of code, driven onto the deck to be weighed' }, // prettier-ignore
    { id: 'pile', part: 'pallet', at: [1.5, 2.0], role: 'host', means: 'the pallet the clean-up is stacked on' }, // prettier-ignore
    { id: 'piece-1', part: 'parcel', at: [1.17, 1.77], on: 'pile.top', means: 'one small named piece of the cleaned-up block' }, // prettier-ignore
    { id: 'piece-2', part: 'parcel', at: [1.67, 1.77], on: 'pile.top', means: 'one small named piece of the cleaned-up block' }, // prettier-ignore
    { id: 'piece-3', part: 'parcel', at: [1.5, 2.25], on: 'pile.top', means: 'one small named piece of the cleaned-up block' }, // prettier-ignore
  ],
  hot: 'bridge.needle',
  signature: { part: 'bridge', noun: 'score' },
  motion: {
    cycle: CYCLE,
    says: 'the block is driven onto the weighbridge, the needle swings past the limit marked on the dial, while the cleaned-up pieces wait on their pallet', // prettier-ignore
    lead: 'swing',
    tracks: [
      { mover: 'block', action: 'travel', channel: 'moveX', keys: there([[0, 0], [1.4, 0.6]]) }, // prettier-ignore
      { mover: 'bridge.needle', action: 'swing', keys: there([[0, 1.05], [0.8, 0.6], [2.2, -0.84]]) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
