import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** cascading-forgetting (radar, 29 December 2026): an agent forgets a bad source by following the links to what was
 *  made from it, and a missing link leaves something behind. A grower's glasshouse holds three potted strawberries.
 *  The orange runner is followed from the mother to her daughter and the two are lifted out together. The daughter
 *  whose runner was snipped stays on the staging.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** Up off the staging once the runner has been followed, held, then set back. */
const UP = thenBack(
  [
    [0, 0],
    [1.4, 0],
    [2.6, 0.22],
  ],
  5.6,
  1.2,
);

const spec: Spec = {
  id: '2026-12-29-cascading-forgetting',
  day: '2026-12-29',
  source:
    'repo: cascading-forgetting, which forgets a bad source by following the links to what was made from it, and misses what a lost link leaves behind',
  concepts: [
    { concept: 'the source', why: 'the forged file everything else was made from, the mother plant', parts: ['house'] },
    { concept: 'the link', why: 'a record of what was made from what, the runner from one plant to the next', parts: ['house'] }, // prettier-ignore
    { concept: 'the record of links', why: 'a clean-up can follow only the links that were written down', parts: ['record'] }, // prettier-ignore
    { concept: 'the memory search', why: 'what the links miss is still there to be found and read back', parts: ['store'] }, // prettier-ignore
  ],
  floor: 2.1,
  parts: [
    { id: 'house', part: 'strawberry-glasshouse', at: [0.86, 0.42], means: 'the memory: a source, what was made from it, and one the lost link leaves behind' }, // prettier-ignore
    { id: 'record', part: 'lectern', at: [0.23, 1.64], means: 'the written record of which plant came from which' },
    { id: 'store', part: 'drawer-store', params: { handles: 1 }, at: [1.72, 1.66], means: 'the store of records that a search looks through' }, // prettier-ignore
  ],
  hot: 'house.runner',
  signature: { part: 'house', noun: 'source' },
  motion: {
    cycle: 9,
    says: 'the runner is traced from the mother plant to her daughter, both pots are lifted out while the cut-off daughter stays, and later they are set back',
    lead: 'trace',
    tracks: [
      {
        mover: 'house.runner',
        action: 'trace',
        keys: thenBack(
          [
            [0.1, 0],
            [1.4, 1],
          ],
          7.6,
          0.4,
        ),
      },
      { mover: 'house.mother', action: 'lift', keys: UP },
      { mover: 'house.daughter', action: 'lift', keys: UP },
      { mover: 'house.runner', action: 'lift', keys: UP },
    ],
  },
};

export default composed(spec);
