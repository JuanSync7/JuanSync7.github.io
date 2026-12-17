import { composed } from '../hiddencompose';
import type { Spec } from '../hidden-parts/index.ts';

/** mutaprobe (radar, 17 December 2026): a gate that asks whether the tests an agent wrote can fail. It plants
 *  one fault at a time in the lines a change touched and counts the tests that notice. At the mouth of a mine
 *  gallery, the canary in its cage under the timber set is the test (the bird is the one working part): the
 *  skip on the track is tipped over, as a fault is planted in the change, the bird drops from its perch
 *  because a test that is worth keeping fails when the code is wrong, and the result is entered in the tally
 *  book on the table.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

const spec: Spec = {
  id: '2026-12-17-mutaprobe',
  day: '2026-12-17',
  source: 'repo: mutaprobe, a gate that proves a test can fail: it plants a mutation in the lines a diff changed, reruns the tests, and records every mutation no test caught', // prettier-ignore
  concepts: [
    { concept: 'test', why: 'a test is worth keeping only if it fails when the code under it is wrong', parts: ['canary'] }, // prettier-ignore
    { concept: 'mutation', why: 'one small fault at a time is planted in the changed lines, and the code is tipped out of true', parts: ['skip'] }, // prettier-ignore
    { concept: 'record', why: 'each planted fault is recorded as caught or survived, and a survivor blocks the stop', parts: ['tally'] }, // prettier-ignore
  ],
  floor: 2.3,
  parts: [
    { id: 'canary', part: 'canary-cage', at: [0.42, 1.15], means: 'the test: the bird on its perch that must drop when the air is bad' }, // prettier-ignore
    { id: 'desk', part: 'table', at: [1.9, 0.34], params: { w: 0.6, d: 0.6, h: 0.78 }, role: 'host', means: 'the tally table at the gallery mouth' }, // prettier-ignore
    { id: 'tally', part: 'ledger-book', at: [1.9, 0.34], on: 'desk.top', means: 'the result of each planted fault, entered in the tally book' }, // prettier-ignore
    { id: 'skip', part: 'tipping-skip', at: [1.42, 1.15], yaw: 270, means: 'the change with a fault planted in it: the body tipped over' }, // prettier-ignore
  ],
  hot: 'canary.bird',
  signature: { part: 'canary', noun: 'test' },
  motion: {
    cycle: 6,
    says: 'the skip is tipped over, as a fault is planted in the change, then the canary drops from its perch because the test can fail, and the result is entered in the tally book', // prettier-ignore
    tracks: [
      { mover: 'skip.tub', channel: 'turnZ', keys: [[0, 0], [0.9, 0], [1.8, -0.6], [4.4, -0.6], [5.4, 0], [6, 0]] }, // prettier-ignore
      { mover: 'canary.bird', channel: 'turnZ', keys: [[0, 0], [1.8, 0], [2.3, 3.14], [4.6, 3.14], [5.4, 0], [6, 0]] }, // prettier-ignore
      { mover: 'tally.entry', channel: 'reveal', keys: [[0, 0], [2.3, 0], [2.8, 1], [5.2, 1], [5.6, 0], [6, 0]] }, // prettier-ignore
    ],
  },
};

export default composed(spec);
