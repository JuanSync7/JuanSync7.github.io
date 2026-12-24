import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** How hatching draws depth (article, 1 December 2026): hatching shows depth by how close its lines sit, and
 *  drawing one graphics card (a GPU) in code, draft after draft, taught what that asks of every face. The exercise
 *  ended as a playbook, written rules any later drawing follows.
 *
 *  Beats, in the article's order:
 *  1. the pen lays its lines across the paper, stroke after stroke as it moves along (the one working part);
 *  2. the new drawing lifts off the stack of earlier drafts, to be set beside them and compared;
 *  3. a page of the playbook turns: what the drafts taught is written down.
 *  The GPU stands still in its case: it is what is being drawn, not what moves.
 *  Then, as in the world: the playbook's page is turned back, the drawing is laid down on the stack, and the
 *  pen's carriage runs home for the next sheet.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** Three beats over 9 s under one clock; all at rest from 8.2 s until the loop joins. */
const CYCLE = 9;

/** The pen's carriage runs along the sheet while the pen strokes up and down it: the hatching. */
const ALONG = thenBack(
  [
    [0, 0.13],
    [0.8, 0.3],
    [2.6, 0.66],
  ],
  7.0,
  1.0,
);
const STROKES: [number, number][] = [[0, 0], [0.3, -0.36], [0.6, -0.04], [0.9, -0.4], [1.2, -0.46], [1.5, -0.1], [1.8, -0.5], [2.1, -0.14], [2.4, -0.5], [2.6, 0]]; // prettier-ignore

const spec: Spec = {
  id: '2026-12-24-hatching-for-depth',
  day: '2026-12-24',
  source: 'article: hatching shows depth by how close its lines sit; drawing one GPU in code, draft after draft, ended as a playbook of written rules', // prettier-ignore
  concepts: [
    { concept: 'the pen’s lines', why: 'every face is a set of lines, closer where the light does not reach, and the code lays each one', parts: ['desk', 'pen'] }, // prettier-ignore
    { concept: 'the graphics card', why: 'one real object, a graphics card, drawn face by face until it read as the real thing', parts: ['card'] }, // prettier-ignore
    { concept: 'the drafts', why: 'the flat box, the rounded try that was rejected, the version with more planes, each kept and compared', parts: ['drafts'] }, // prettier-ignore
    { concept: 'the playbook', why: 'the exercise ended as written rules, so the next drawing starts from them', parts: ['rules'] }, // prettier-ignore
  ],
  floor: 2.0,
  parts: [
    { id: 'rules', part: 'music-stand', at: [0.38, 0.42], means: 'the playbook, the rules written down' },
    { id: 'desk', part: 'table', at: [1.43, 0.53], params: { w: 1.1, d: 1.0, h: 0.92 }, role: 'host', means: 'the drawing desk' }, // prettier-ignore
    { id: 'pen', part: 'chart-recorder', at: [1.43, 0.53], on: 'desk.top', means: 'the pen laying its lines across the sheet' }, // prettier-ignore
    { id: 'side', part: 'table', at: [0.5, 1.52], params: { w: 0.9, d: 0.7, h: 0.92 }, role: 'host', means: 'the table the drafts pile on' }, // prettier-ignore
    { id: 'drafts', part: 'paper-stack', at: [0.5, 1.52], on: 'side.top', means: 'the drafts, the newest on top' },
    { id: 'card', part: 'workstation-tower', at: [1.58, 1.62], means: 'the GPU being drawn, seen through the case’s glass side' }, // prettier-ignore
  ],
  hot: 'pen.trace',
  signature: { part: 'card', noun: 'GPU' },
  motion: {
    cycle: CYCLE,
    says: 'the pen runs along the sheet laying its lines, stroke after stroke; the newest drawing lifts off the stack of drafts to be compared; then a page of the playbook turns', // prettier-ignore
    lead: 'trace',
    tracks: [
      { mover: 'pen.trace', action: 'trace', keys: thenBack([[0, 0.2], [0.8, 0.45], [2.6, 1]], 6.4, 0.4) }, // prettier-ignore
      { mover: 'pen.gantry', action: 'slide', keys: ALONG },
      { mover: 'pen.pen', action: 'slide', channel: 'moveX', keys: ALONG },
      { mover: 'pen.pen', action: 'slide', channel: 'moveZ', keys: STROKES },
      { mover: 'drafts.card', action: 'lift', keys: thenBack([[2.2, 0], [3.0, 0.14]], 5.8, 0.5) }, // prettier-ignore
      { mover: 'rules.page', action: 'open', keys: thenBack([[3.2, 0], [4.4, 2.7]], 5.0, 1.0) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
