import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** Inference, end to end (article, 14 June 2026): every request runs in two phases. Prefill takes the whole prompt
 *  in one parallel pass, like setting a page of type at once; decode then writes one token per pass, like a
 *  typewriter striking one letter and stepping its carriage, reading back the whole KV cache each time. In
 *  speculative decoding a small draft proposes tokens and the big target model checks them in one pass. The
 *  typewriter's sheet (the one working part) steps along as its line is typed, the cache's card is drawn, the
 *  page is lifted from the forme, and the checker reads out its verdict.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The story is told in the cycle's first half and rewound in its second, so the loop has no seam. */
const CYCLE = 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);
const STEP = there([[0.2, 0], [0.8, -0.03], [2.4, -0.12]]); // prettier-ignore
const DRAW = there([[0.3, 0], [2.2, 0.28]]); // prettier-ignore

const spec: Spec = {
  id: '2026-12-21-inference-end-to-end',
  day: '2026-12-21',
  source: 'article: prefill sets the whole prompt at once like a page of type, then decode writes one token per pass like a typewriter, reading back the KV cache each time', // prettier-ignore
  concepts: [
    { concept: 'decode', why: 'one forward pass per token: embed the last token, attend over the whole cache, sample, append, repeat', parts: ['desk', 'decode'] }, // prettier-ignore
    { concept: 'prefill', why: 'all prompt tokens go through every layer at once, and the KV cache is born', parts: ['prefill'] }, // prettier-ignore
    { concept: 'the KV cache', why: 'the key and value of every earlier token, kept so attention can look back without recomputing', parts: ['cache'] }, // prettier-ignore
    { concept: 'speculative decoding', why: 'a draft proposes k tokens and the target checks them all in one parallel pass', parts: ['target'] }, // prettier-ignore
  ],
  floor: 2.2,
  parts: [
    { id: 'cache', part: 'card-catalogue', at: [0.3, 1.65], means: 'the KV cache, a card for every earlier token' },
    { id: 'prefill', part: 'page-forme', at: [0.85, 0.4], means: 'prefill, the whole prompt set at once' },
    { id: 'desk', part: 'table', at: [1.6, 1.3], params: { w: 1.1, d: 0.75 }, means: 'the desk decode runs at' },
    { id: 'decode', part: 'typewriter', at: [1.32, 1.3], on: 'desk.top', means: 'decode, one token a stroke' },
    { id: 'target', part: 'reference-standard', at: [1.88, 1.3], on: 'desk.top', means: 'the target model checking the draft’s tokens' }, // prettier-ignore
  ],
  hot: 'decode.sheet',
  signature: { part: 'decode', noun: 'typewriter' },
  motion: {
    cycle: CYCLE,
    says: 'the typewriter types one token at a time, its sheet stepping along with the carriage, while the cache’s card is drawn to look back, the prompt’s page is lifted from the forme and the target reads out its check', // prettier-ignore
    lead: 'type',
    tracks: [
      { mover: 'decode.carriage', action: 'slide', keys: STEP },
      { mover: 'decode.sheet', action: 'slide', keys: STEP },
      { mover: 'decode.text', action: 'slide', keys: STEP },
      {
        mover: 'decode.text',
        action: 'type',
        keys: there([
          [0.2, 0],
          [2.4, 1],
        ]),
      },
      { mover: 'cache.drawer', action: 'slide', keys: DRAW },
      { mover: 'cache.card', action: 'slide', keys: DRAW },
      {
        mover: 'prefill.clause',
        action: 'lift',
        keys: there([
          [0.3, 0],
          [1.6, 0.2],
        ]),
      },
      {
        mover: 'target.readout',
        action: 'type',
        keys: there([
          [1.6, 0],
          [2.6, 1],
        ]),
      },
    ],
  },
};

export default composed(spec);
