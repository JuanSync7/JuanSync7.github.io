import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** The software stays, and so does code (post, 14 November 2026): every agent still builds on software and speaks
 *  code. He plays piano from chord charts: the chart gives the chords and the bars and he improvises inside it,
 *  which only works because a key gives the same note every time. The piano is the software underneath, the
 *  chart on the lectern is the playbook, the checks inspect what comes out, and the EDA tools stand layered on
 *  the rack.
 *
 *  The beats, in the post's order: the chord is pressed (the one working part), the player improvising on the
 *  instrument that gives the same note every time; then a slide is passed through the limit gauge of the
 *  checks, the exact part done exactly. On the way back the chord is let go, and later the slide is drawn back
 *  out of the gauge. The lid stays shut: nothing in the post opens it.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

const CYCLE = 8;
const GAUGE = thenBack([[1.2, 0], [2.6, -0.435]], 5.6, 1.2); // prettier-ignore

const spec: Spec = {
  id: '2026-12-22-the-software-stays',
  day: '2026-12-22',
  source: 'post: the model improvises like a player on a piano reading a chord chart; the piano is the software underneath, the chart the playbook, and checks do the exact part', // prettier-ignore
  concepts: [
    { concept: 'the instrument', why: 'a key gives the same note every time, and that is the only reason improvising works at all', parts: ['piano'] }, // prettier-ignore
    { concept: 'the chord chart', why: 'the playbook is the chart the model improvises inside: the chords, the bars, where to repeat and where to stop', parts: ['chart'] }, // prettier-ignore
    { concept: 'the checks', why: 'every rule code could decide moved out of the words and into a script that inspects the finished deck', parts: ['desk', 'checks'] }, // prettier-ignore
    { concept: 'layers of EDA tools', why: 'before a chip is made it goes through layers of tools, each built to be cautious', parts: ['tools'] }, // prettier-ignore
  ],
  floor: 2.6,
  parts: [
    { id: 'piano', part: 'upright-piano', at: [0.4, 0.95], means: 'the piano, the software that gives the same note every time' }, // prettier-ignore
    { id: 'tools', part: 'blade-rack', at: [2.0, 0.45], means: 'the layers of EDA tools a design runs through' },
    { id: 'chart', part: 'lectern', at: [0.55, 2.15], means: 'the chord chart, the playbook the model improvises inside' }, // prettier-ignore
    { id: 'desk', part: 'table', at: [1.7, 1.95], params: { w: 0.8, d: 0.7 }, means: 'the desk the checks run on' },
    { id: 'checks', part: 'skill-gauge', at: [1.7, 1.95], on: 'desk.top', means: 'the checks, a limit gauge every slide is passed through' }, // prettier-ignore
  ],
  hot: 'piano.chord',
  signature: { part: 'piano', noun: 'piano' },
  motion: {
    cycle: CYCLE,
    says: 'the chord is pressed on the piano that gives the same note every time, then a slide is passed through the limit gauge of the checks', // prettier-ignore
    lead: 'slide',
    tracks: [
      { mover: 'piano.chord', action: 'press', keys: thenBack([[0.8, 0], [1.3, -0.012]], 3.4, 0.3) }, // prettier-ignore
      { mover: 'checks.card', action: 'slide', keys: GAUGE },
      { mover: 'checks.label', action: 'slide', keys: GAUGE },
    ],
  },
};

export default composed(spec);
