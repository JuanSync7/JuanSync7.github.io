import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** The software stays, and so does code (post, 14 November 2026): every agent still builds on software and speaks
 *  code. He plays piano from chord charts: the chart gives the chords and the bars and he improvises inside it,
 *  which only works because a key gives the same note every time. The piano is the software underneath, the
 *  chart on the lectern is the playbook, the checks inspect what comes out, and the EDA tools stand layered on
 *  the rack. The chord held down (the one working part) is the exact part done exactly.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The story is told in the cycle's first half and rewound in its second, so the loop has no seam. */
const CYCLE = 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);
const GAUGE = there([[0.6, 0], [2.4, -0.4]]); // prettier-ignore

const spec: Spec = {
  id: '2026-12-21-the-software-stays',
  day: '2026-12-21',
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
    says: 'the chord is pressed and the piano’s lid lifts, while a slide is passed through the limit gauge of the checks', // prettier-ignore
    lead: 'open',
    tracks: [
      { mover: 'piano.chord', action: 'press', keys: there([[0.3, 0], [0.8, -0.006], [1.2, -0.012]]) }, // prettier-ignore
      {
        mover: 'piano.lid',
        action: 'open',
        keys: there([
          [0.5, 0],
          [2.4, 1.0],
        ]),
      },
      { mover: 'checks.card', action: 'slide', keys: GAUGE },
      { mover: 'checks.label', action: 'slide', keys: GAUGE },
    ],
  },
};

export default composed(spec);
