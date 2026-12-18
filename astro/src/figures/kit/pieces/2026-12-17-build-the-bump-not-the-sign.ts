import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** Build the bump, not the sign (post, 18 October 2026): a rule in a file is a speed-limit sign, which holds
 *  only if a driver sees it, reads it and obeys it; a check that runs is a speed bump, which holds with nobody
 *  reading anything. The long rule file stands on its lectern, read or not; on the road the sign says 20 and the
 *  bump holds it; the agent's work rolls up to the bump and is held there; and in CI the check runs over the
 *  whole tree and ticks its verdict. The chevrons painted along the bump's crown as it is finished are the one working part.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The story is told in the cycle's first half and rewound in its second, so the loop has no seam. */
const CYCLE = 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);

const spec: Spec = {
  id: '2026-12-17-build-the-bump-not-the-sign',
  day: '2026-12-17',
  source: 'post: a rule in a file is a sign that holds only if it is read; a check that runs is a speed bump that holds the rule in the road itself', // prettier-ignore
  concepts: [
    { concept: 'the bump', why: 'a speed bump needs nobody to read it, remember it or agree with it', parts: ['road'] }, // prettier-ignore
    { concept: 'the rule file', why: 'a rule file that reached 1,016 lines, each holding only if an agent read it at the right moment', parts: ['rules'] }, // prettier-ignore
    { concept: 'the check', why: 'a check counts only if it runs over the whole tree, every time, in CI', parts: ['ci', 'screen'] }, // prettier-ignore
    { concept: 'the work', why: 'whatever the agent made meets the rule where the road holds it', parts: ['work'] }, // prettier-ignore
  ],
  floor: 2.0,
  parts: [
    { id: 'rules', part: 'lectern', at: [0.3, 0.35], means: 'the 1,016-line rule file, on its lectern' },
    { id: 'desk', part: 'table', at: [1.45, 0.33], params: { w: 1.0, d: 0.5, h: 0.95 }, role: 'host', means: 'the CI desk' }, // prettier-ignore
    { id: 'ci', part: 'check-terminal', at: [1.72, 0.33], on: 'desk.top', means: 'the check that runs over the whole tree' }, // prettier-ignore
    { id: 'screen', part: 'monitor', at: [1.2, 0.33], on: 'desk.top', means: 'the CI run, typing out every file it walks' }, // prettier-ignore
    { id: 'road', part: 'speed-hump', at: [1.0, 1.4], means: 'the road with the bump across it and the sign beside it' }, // prettier-ignore
    { id: 'work', part: 'parcel', at: [0.3, 1.6], on: 'road.road', carried: true, means: 'the agent’s work, rolling up to the bump' }, // prettier-ignore
  ],
  hot: 'road.chevrons',
  signature: { part: 'road', noun: 'bump' },
  motion: {
    cycle: CYCLE,
    says: 'the bump is finished, its chevrons painted along the crown, the work rolls up to it and is held there, and the check runs over the whole tree and ticks its verdict', // prettier-ignore
    lead: 'trace',
    tracks: [
      { mover: 'work', action: 'travel', channel: 'moveX', keys: there([[0.3, 0], [2.0, 0.2]]) }, // prettier-ignore
      { mover: 'ci.output', action: 'type', keys: there([[0, 0], [1.2, 1]]) }, // prettier-ignore
      { mover: 'screen.screen', action: 'type', keys: there([[0.2, 0], [2.2, 1]]) }, // prettier-ignore
      { mover: 'ci.verdict', action: 'tick', keys: there([[1.2, 0], [2.4, 1]]) }, // prettier-ignore
      { mover: 'road.chevrons', action: 'trace', keys: there([[0.2, 0], [1.6, 1]]) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
