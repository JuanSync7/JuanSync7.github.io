import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** AmaFloat (radar, 19 December 2026): a codec that packs the weights of a language model to about two thirds of
 *  their size with no loss, keeps them packed in the graphics memory and unpacks each one only as it is read. In a
 *  loading bay, a vertical baler is the codec (its platen and the tag on it are the working part): the platen comes
 *  down on a bale of loose stock. The weights wait in a crate on a pallet, the packed stream plays off a reel
 *  recorder as it is read, and the machine that does the sums stands in front.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The story is told in the cycle's first half and rewound in its second, so the loop has no seam. */
const CYCLE = 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);
const PRESS: [number, number][] = [[0, 0], [0.8, -0.08], [2.6, -0.2]]; // prettier-ignore
const TURN: [number, number][] = [[0, 0], [CYCLE, 2 * Math.PI]]; // prettier-ignore

const spec: Spec = {
  id: '2026-12-19-amafloat',
  day: '2026-12-19',
  source: 'repo: AmaFloat, a codec that packs the weights of a language model to about two thirds of their size with no loss, keeps them packed in memory and unpacks each one only as it is read', // prettier-ignore
  concepts: [
    { concept: 'weights', why: 'the weights of the model, shipped as they are, sixteen bits each', parts: ['weights', 'pallet'] }, // prettier-ignore
    { concept: 'codec', why: 'the codec squeezes them to about two thirds with no loss, the baler pressing the load', parts: ['baler'] }, // prettier-ignore
    { concept: 'read', why: 'the packed stream is read as it plays, unpacked as it is used and never stored whole', parts: ['tape'] }, // prettier-ignore
    { concept: 'gpu', why: 'the graphics cards that multiply the unpacked values', parts: ['gpu'] },
  ],
  floor: 2.6,
  parts: [
    { id: 'baler', part: 'baler', at: [0.75, 0.7], means: 'the codec: a platen that comes down on a bale and squeezes it, with a tag on the platen' }, // prettier-ignore
    { id: 'tape', part: 'tape-recorder', at: [2.0, 0.85], means: 'the packed stream, read off the reels as it plays and unpacked as it goes' }, // prettier-ignore
    { id: 'pallet', part: 'pallet', at: [0.6, 2.05], role: 'host', means: 'the pallet the weights ship on' },
    { id: 'weights', part: 'crate', at: [0.6, 2.05], on: 'pallet.top', means: 'the weights of the model, sixteen bits each, as they ship' }, // prettier-ignore
    { id: 'gpu', part: 'workstation-tower', at: [1.9, 1.95], means: 'the graphics cards that do the sums on the unpacked values' }, // prettier-ignore
  ],
  hot: 'baler.tag',
  signature: { part: 'baler', noun: 'codec' },
  motion: {
    cycle: CYCLE,
    says: 'the platen comes down on the bale and squeezes it while the reels of the recorder turn, as the packed stream is read', // prettier-ignore
    lead: 'press',
    tracks: [
      { mover: 'baler.platen', action: 'press', keys: there(PRESS) },
      { mover: 'baler.tag', action: 'press', keys: there(PRESS) },
      { mover: 'tape.reel-a', action: 'spin', ease: 'steady', keys: TURN },
      { mover: 'tape.reel-b', action: 'spin', ease: 'steady', keys: TURN },
      { mover: 'tape.tape-a', action: 'spin', ease: 'steady', keys: TURN },
      { mover: 'tape.tape-b', action: 'spin', ease: 'steady', keys: TURN },
    ],
  },
};

export default composed(spec);
