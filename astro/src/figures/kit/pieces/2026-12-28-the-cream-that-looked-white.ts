import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** The cream that looked white (post, 28 December 2026): every word in a terminal's theme was measured and passed,
 *  and its cream still looked pure white; papers were put up side by side and one was picked by looking.
 *
 *  Beats, in the post's order:
 *  1. the calibrator shows its number: every word was measured against the cream, and passed;
 *  2. the terminal types its answer: asked which background it draws, it sends back the cream;
 *  3. the straightedge comes down the two papers laid side by side, and stops where the eye picks
 *     (its gauge is the one working part, and the one orange thing).
 *  Then the edge goes back to the head of the papers, and both readings are cleared for the next colour.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

const PICK = thenBack([[0.6, -0.25], [2.4, 0.17]], 5.4, 1.2); // prettier-ignore

const spec: Spec = {
  id: '2026-12-28-the-cream-that-looked-white',
  day: '2026-12-28',
  source: 'post: a terminal’s cream background passed every contrast check and still looked white, so a few papers were put up side by side and one was picked by looking', // prettier-ignore
  concepts: [
    { concept: 'the terminal', why: 'the window whose cream looked pure white; asked for its background, it sent back the cream', parts: ['terminal', 'keys', 'computer'] }, // prettier-ignore
    { concept: 'the number', why: 'a contrast ratio gives everybody the same answer, and every word had passed it', parts: ['number'] }, // prettier-ignore
    { concept: 'the papers', why: 'papers put up side by side and compared at the size they are used, the one that reads as paper picked', parts: ['papers'] }, // prettier-ignore
  ],
  floor: 2,
  parts: [
    { id: 'desk', part: 'table', at: [0.5, 0.55], params: { w: 0.84, d: 1.1, h: 0.85 }, role: 'host', means: 'the desk the terminal stands on' }, // prettier-ignore
    {
      id: 'terminal',
      part: 'monitor',
      at: [0.35, 0.55],
      on: 'desk.top',
      means: 'the terminal, its background the cream',
    },
    { id: 'keys', part: 'keyboard', at: [0.72, 0.55], on: 'desk.top', means: 'the question typed to the terminal' },
    { id: 'computer', part: 'workstation-tower', at: [1.5, 0.32], means: 'the computer whose terminal it is' },
    { id: 'stand', part: 'table', at: [0.5, 1.58], params: { w: 0.72, d: 0.72, h: 0.8 }, role: 'host', means: 'the stand the number is read at' }, // prettier-ignore
    { id: 'number', part: 'reference-standard', at: [0.5, 1.56], on: 'stand.top', means: 'the contrast number, the same for everybody' }, // prettier-ignore
    { id: 'papers', part: 'figure-proof-desk', at: [1.5, 1.35], means: 'two papers side by side, the edge laid on the one picked' }, // prettier-ignore
  ],
  hot: 'papers.gauge',
  signature: { part: 'terminal', noun: 'terminal' },
  motion: {
    cycle: 9,
    says: 'the number is read and passes, the terminal answers with its background, and the edge comes down the papers laid side by side to the one picked', // prettier-ignore
    lead: 'slide',
    tracks: [
      { mover: 'number.readout', action: 'type', keys: thenBack([[0.0, 0], [0.6, 1]], 7.8, 0.4) }, // prettier-ignore
      { mover: 'terminal.screen', action: 'type', keys: thenBack([[0.3, 0], [1.3, 1]], 7.2, 0.4) }, // prettier-ignore
      { mover: 'papers.edge', action: 'slide', keys: PICK },
      { mover: 'papers.gauge', action: 'slide', keys: PICK },
    ],
  },
};

export default composed(spec);
