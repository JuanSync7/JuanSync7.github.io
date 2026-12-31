import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** pinback (radar, 31 December 2026): a long session is compacted into a summary and a rule can fall out, so the
 *  pinned rules are put back whatever the summary says, and a receipt marks what it lost. In a living room the lid
 *  comes down on an overfull suitcase, the orange travel wallet goes into the cabin bag by hand, a card catalogue holds the
 *  pins and a page on a music stand turns for the receipt.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

const SQUEEZE: [number, number][] = [[0, 0], [0.3, 0], [1.7, 1]]; // prettier-ignore
const STOW: [number, number][] = [[0, 0], [0.5, 0], [2.4, -0.2]]; // prettier-ignore
const TURN: [number, number][] = [[0, 0], [2.8, 0], [4.2, 2.9]]; // prettier-ignore

const spec: Spec = {
  id: '2026-12-31-pinback',
  day: '2026-12-31',
  source:
    'repo: pinback, which puts pinned rules back after a compaction, as a travel wallet goes into the cabin bag while a lid comes down on the suitcase',
  concepts: [
    { concept: 'the compaction', why: 'a long history is squeezed into a shorter summary of it', parts: ['case'] }, // prettier-ignore
    { concept: 'the pinned rules', why: 'they are put back word for word, whatever the summary kept', parts: ['bag'] },
    { concept: 'the saved pins', why: 'a pinned rule is kept as a written card in the project, outside the conversation', parts: ['cards'] }, // prettier-ignore
    { concept: 'the receipt', why: 'a written page says which pins the summary seems to have kept', parts: ['receipt'] }, // prettier-ignore
  ],
  floor: 2.0,
  parts: [
    { id: 'case', part: 'packed-suitcase', at: [0.5, 0.45], means: 'the summary, packed tight: its lid is the compaction coming down' }, // prettier-ignore
    { id: 'cards', part: 'card-catalogue', at: [1.65, 0.4], means: 'where the pinned rules are kept, outside the conversation' }, // prettier-ignore
    { id: 'receipt', part: 'music-stand', at: [0.3, 1.45], means: 'the receipt: a page that is turned once the summary is read' }, // prettier-ignore
    { id: 'bag', part: 'cabin-bag', at: [1.2, 1.65], means: 'what is carried by hand: the pinned rules go in here' },
  ],
  hot: 'bag.wallet',
  signature: { part: 'bag', noun: 'cabin bag' },
  motion: {
    cycle: 9,
    says: 'the lid comes down on the heap, the travel wallet is set into the cabin bag, the page of the receipt turns, and then each is undone by its own action',
    lead: 'open',
    tracks: [
      { mover: 'case.lid', action: 'open', keys: thenBack(SQUEEZE, 7.2, 1.4) },
      { mover: 'bag.wallet', action: 'stack', keys: thenBack(STOW, 6.6, 1.2) },
      { mover: 'receipt.page', action: 'open', keys: thenBack(TURN, 6, 1) },
    ],
  },
};

export default composed(spec);
