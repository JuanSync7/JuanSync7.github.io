import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** Inference, end to end (article, 14 June 2026): every request runs in two phases. Prefill takes the whole prompt
 *  in one parallel pass, like setting a page of type at once; decode then writes one token per pass, like a
 *  typewriter striking one letter and stepping its carriage, reading back the whole KV cache each time. In
 *  speculative decoding a small draft proposes tokens and the big target model checks them in one pass.
 *
 *  Beats, in the article's order: the prompt's page stands set in the forme (prefill is done at once, so the
 *  forme stays still); decode types its line one token a stroke, the carriage and sheet stepping with each; the
 *  KV cache's drawer is drawn to look back; the target reads out its check. Back by real actions: the drawer
 *  shuts, the carriage returns and the sheet is cleared for the next line, the readout clears.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

const CYCLE = 9;
// prettier-ignore
const STEP = thenBack([[0.3, 0], [0.8, -0.03], [1.3, -0.06], [1.8, -0.09], [2.3, -0.12]], 5.6, 0.6); // a token a stroke; the carriage returns
const DRAW = thenBack([[2.0, 0], [2.9, 0.28]], 4.6, 0.7); // prettier-ignore

const spec: Spec = {
  id: '2026-12-22-inference-end-to-end',
  day: '2026-12-22',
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
    says: 'with the prompt’s page set in the forme at once, the typewriter types one token a stroke, its carriage and sheet stepping with each; then the cache’s drawer is drawn to look back, and the target reads out its check', // prettier-ignore
    lead: 'type',
    tracks: [
      { mover: 'decode.carriage', action: 'slide', keys: STEP },
      { mover: 'decode.sheet', action: 'slide', keys: STEP },
      { mover: 'decode.text', action: 'slide', keys: STEP },
      { mover: 'decode.text', action: 'type', keys: thenBack([[0.3, 0], [2.3, 1]], 5.6, 0.4) }, // prettier-ignore
      { mover: 'cache.drawer', action: 'slide', keys: DRAW },
      { mover: 'cache.card', action: 'slide', keys: DRAW },
      { mover: 'target.readout', action: 'type', keys: thenBack([[3.1, 0], [3.9, 1]], 6.6, 0.4) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
