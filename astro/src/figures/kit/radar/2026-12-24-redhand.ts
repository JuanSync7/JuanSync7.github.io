import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** redhand (radar, 24 December 2026): a local check that reads what a coding agent changed and objects, before
 *  the agent may finish, when a test got easier to pass. Here the test is a high jump on a field: the bar has
 *  been let down, and it is carried back up to the pegs at the set height, its orange card with it. The lectern
 *  holds the height written down before the first attempt, and the lane is the run of changes up to the bar.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The story is told in the cycle's first half and rewound in its second, so the loop has no seam. */
const CYCLE = 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);

const spec: Spec = {
  id: '2026-12-24-redhand',
  day: '2026-12-24',
  source: 'repo: redhand, a local check that reads what a coding agent changed since the session began and objects before it finishes when a test got weaker, was skipped or was removed', // prettier-ignore
  concepts: [
    { concept: 'the test', why: 'the agent must pass it, and can cheat by making it easier, as a jumper can by letting the bar down', parts: ['jump'] }, // prettier-ignore
    { concept: 'starting point', why: 'where the session began is written down, and the change is judged against it', parts: ['written'] }, // prettier-ignore
    { concept: 'the session', why: 'the changes the agent makes run up to the moment it says it is done', parts: ['run-up'] }, // prettier-ignore
  ],
  floor: 2.3,
  parts: [
    { id: 'jump', part: 'high-jump', at: [1.15, 0.68], means: 'the test the change has to clear, its bar carried back up to the set height' }, // prettier-ignore
    { id: 'written', part: 'lectern', at: [0.27, 1.98], means: 'the height written down before the first attempt' }, // prettier-ignore
    { id: 'run-up', part: 'lane', at: [1.55, 1.82], yaw: 90, params: { length: 0.9 }, means: 'the changes of the session, running up to the bar' }, // prettier-ignore
  ],
  hot: 'jump.tag',
  signature: { part: 'jump', noun: 'test' },
  motion: {
    cycle: CYCLE,
    says: 'the let-down bar is lifted back up to the pegs at the set height, its card going up with it',
    lead: 'lift',
    tracks: [
      { mover: 'jump.bar', action: 'lift', keys: there([[0, 0], [0.8, 0.18], [2.4, 0.45]]) }, // prettier-ignore
      { mover: 'jump.tag', action: 'lift', keys: there([[0, 0], [0.8, 0.18], [2.4, 0.45]]) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
