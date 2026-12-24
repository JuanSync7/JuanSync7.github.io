import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** What the number leaves out (post, 20 December 2026): tools that turn a worry into a number, and the ones
 *  worth trusting print beside it what the number cannot see. The number is a weighbridge's reading: it is
 *  exact about the load on its deck and says nothing about anything off it.
 *
 *  The beats, in the post's order: the hardware stands on the deck and the needle swings to its score (the one
 *  working part); its worst block is drawn out of the module to be looked at; then a press beside the bridge
 *  comes down and prints on its card, the words that go with the number. On the way back the ram lifts, the
 *  card is changed, the block goes home and the needle falls to zero.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

const CYCLE = 9;

const spec: Spec = {
  id: '2026-12-20-what-the-number-leaves-out',
  day: '2026-12-20',
  source: 'post: tools turn a worry into a number, a score for a block of hardware code, and the ones worth trusting print beside it what the number cannot see', // prettier-ignore
  concepts: [
    { concept: 'the score', why: 'a worry turned into a number: hairball gives a complexity score, exact about the place it was taken', parts: ['bridge'] }, // prettier-ignore
    { concept: 'the hardware block', why: 'a block of hardware code scores 45: the number is about what was put on the scale', parts: ['block'] }, // prettier-ignore
    { concept: 'print beside it', why: 'the ones worth trusting print, beside the number, what it cannot see', parts: ['stand', 'note'] }, // prettier-ignore
  ],
  floor: 2.4,
  parts: [
    { id: 'bridge', part: 'weighbridge', at: [1.21, 0.7], means: 'the number: a dial that reads what stands on the deck, and only that' }, // prettier-ignore
    { id: 'block', part: 'trainium-tray', at: [0.81, 0.7], on: 'bridge.deck', means: 'the hardware being scored' },
    { id: 'stand', part: 'table', at: [0.4, 2.05], params: { w: 0.6, d: 0.55, h: 0.45 }, role: 'host', means: 'a low stand for the press' }, // prettier-ignore
    { id: 'note', part: 'stamp-press', at: [0.4, 2.05], on: 'stand.top', means: 'the press that prints the words beside the number' }, // prettier-ignore
  ],
  hot: 'bridge.needle',
  signature: { part: 'bridge', noun: 'score' },
  motion: {
    cycle: CYCLE,
    says: 'the needle swings to the score of the hardware on the deck, the worst block is drawn out of it, then the press beside it comes down and prints the words that go with the number', // prettier-ignore
    lead: 'print',
    tracks: [
      { mover: 'bridge.needle', action: 'swing', keys: thenBack([[0.4, 1.05], [0.8, 0.6], [2.0, -0.6]], 7.2, 1.2) }, // prettier-ignore
      { mover: 'block.kernel', action: 'lift', keys: thenBack([[0.9, 0], [1.5, 0.05]], 6.6, 0.5) }, // prettier-ignore
      { mover: 'block.kernel', action: 'slide', channel: 'moveZ', keys: thenBack([[1.5, 0], [2.4, 0.45]], 5.6, 0.9) }, // prettier-ignore
      { mover: 'note.ram', action: 'press', keys: thenBack([[1.7, 0], [2.6, -0.18]], 3.4, 0.6) }, // prettier-ignore
      { mover: 'note.seal', action: 'print', keys: thenBack([[2.6, 0], [3.0, 1]], 6.4, 0.4) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
