import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** A painting that never ends (post, 10 December 2026): an endless ink landscape scrolls on the site, built with
 *  an agent over five days by someone who cannot paint. Like a hand scroll it was only ever seen a stretch at a
 *  time: he looked at the stretch in front of him, said what was wrong, and had every correction kept so a later
 *  round could not lose it. The hardest part was a fisherman a few strokes tall.
 *
 *  Beats, in the post's order:
 *  1. the brush is lifted and the fisherman is painted again, stroke by stroke (the one working part);
 *  2. the drawer opens and the sentence said about him stands in it, filed where the agent reads before it draws;
 *  3. the ratchet turns one tooth and its pawl drops behind it: the correction cannot slip back in a later round.
 *  The board of shadings side by side stands still: that choice was made before the fisherman.
 *  Then, as in the world: the sheet is let down and the drawer shut, the brush is laid back on its rest, and the
 *  scroll is rolled on to a stretch with no fisherman on it yet. The ratchet stays where it clicked.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** Three beats over 9 s under one clock; all at rest from 7.6 s until the loop joins. */
const CYCLE = 9;
/** One tooth of the ratchet's wheel, radians. */
const TOOTH = (2 * Math.PI) / 12;
/** The drawer and the sheet in it are one thing, so they take the same keys. */
const DRAWER = thenBack([[1.7, 0], [2.7, 0.5]], 5.8, 0.9); // prettier-ignore

const spec: Spec = {
  id: '2026-12-27-a-painting-that-never-ends',
  day: '2026-12-27',
  source: 'post: an endless ink painting built with an agent, seen like a hand scroll one stretch at a time; each thing said about it, down to a fisherman a few strokes tall, was kept so no later round lost it', // prettier-ignore
  concepts: [
    { concept: 'the hand scroll', why: 'the viewer unrolls about an arm’s width, looks, and rolls on; nobody sees the whole painting at once', parts: ['desk', 'scroll'] }, // prettier-ignore
    { concept: 'choices side by side', why: 'I can’t paint and steered by eye: the agent drew 3 ways of shading side by side, and I picked one', parts: ['choices'] }, // prettier-ignore
    { concept: 'the sentence written down', why: 'where only an eye can judge, the sentence is written down where the agent reads it before it draws', parts: ['rules'] }, // prettier-ignore
    { concept: 'a correction that stays', why: 'a fix made in round two can be lost by round six, so each is kept as code that cannot draw the fault', parts: ['ratchet'] }, // prettier-ignore
  ],
  floor: 2.0,
  parts: [
    { id: 'rules', part: 'filing-cabinet', at: [0.42, 0.4], means: 'everything said about ink drawings, written down and kept' }, // prettier-ignore
    { id: 'ratchet', part: 'ratchet-wheel', at: [1.7, 0.42], means: 'a correction kept: the wheel cannot turn back' }, // prettier-ignore
    { id: 'choices', part: 'witness-board', at: [0.3, 1.45], means: 'the shadings drawn side by side, one picked by eye' }, // prettier-ignore
    { id: 'desk', part: 'table', at: [1.3, 1.45], params: { w: 1.2, d: 0.6, h: 0.72 }, role: 'host', means: 'the table the scroll is unrolled on' }, // prettier-ignore
    { id: 'scroll', part: 'hand-scroll', at: [1.3, 1.45], on: 'desk.top', means: 'the painting, one arm’s width of it open, the fisherman on it' }, // prettier-ignore
  ],
  hot: 'scroll.fisherman',
  signature: { part: 'scroll', noun: 'scroll' },
  motion: {
    cycle: CYCLE,
    says: 'the brush is lifted and the fisherman is painted again, stroke by stroke; the drawer opens and the sentence said about him is filed; then the ratchet turns a tooth so the correction cannot slip back', // prettier-ignore
    lead: 'scribble',
    tracks: [
      { mover: 'scroll.brush', action: 'lift', keys: thenBack([[0.2, 0], [0.8, 0.13], [1.5, 0.22]], 6.6, 0.8) }, // prettier-ignore
      { mover: 'scroll.fisherman', action: 'scribble', keys: thenBack([[0, 0.3], [0.8, 0.6], [1.8, 1]], 7.2, 0.4) }, // prettier-ignore
      { mover: 'rules.drawer', action: 'slide', keys: DRAWER },
      { mover: 'rules.sheet', action: 'slide', keys: DRAWER },
      { mover: 'rules.sheet', action: 'lift', keys: thenBack([[2.3, 0], [3.1, 0.3]], 5.2, 0.6) }, // prettier-ignore
      { mover: 'ratchet.pawl', action: 'swing', keys: [[3.4, 0], [3.8, 0.15], [4.4, 0.15], [4.6, 0]] }, // prettier-ignore
      { mover: 'ratchet.wheel', action: 'spin', keys: [[3.5, 0], [4.5, TOOTH]] }, // prettier-ignore
    ],
  },
};

export default composed(spec);
