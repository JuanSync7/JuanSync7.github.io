import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** skillrouter (radar, 28 December 2026): a skill library is kept out of a coding agent's sight, and one skill is
 *  handed over when the agent searches for it. A printer's type cabinet stands in a print shop with its cases
 *  shut. A summary slip comes back to its pigeonhole, one case runs out of the cabinet, is raised and is set on top to be
 *  read.
 *  The orange label on that case is the one name the model gets to see.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The case runs out, goes up and over to the top, and later comes down the same way it would in a shop. */
const ALONG: [number, number][] = [[0, 0], [0.45, 0], [1.3, 0.52], [1.95, 0.52], [2.6, 0], [5, 0], [5.7, 0.52], [6.6, 0.52], [7.4, 0], [9, 0]]; // prettier-ignore
const HIGH: [number, number][] = [[0, 0], [1.3, 0], [1.9, 0.54], [5.75, 0.54], [6.5, 0], [9, 0]]; // prettier-ignore

const spec: Spec = {
  id: '2026-12-28-skillrouter',
  day: '2026-12-28',
  source:
    'repo: skillrouter, which keeps a skill library out of sight and hands over one skill when the agent searches',
  concepts: [
    { concept: 'the skill library', why: 'it is kept in one cabinet the agent does not scan, and one skill leaves it', parts: ['cabinet'] }, // prettier-ignore
    { concept: 'the short summaries', why: 'a search comes back with one-line summaries before any skill is read', parts: ['summaries'] }, // prettier-ignore
    { concept: 'the task', why: 'the agent has to decide from its job that it is worth asking', parts: ['task'] }, // prettier-ignore
  ],
  floor: 2,
  parts: [
    { id: 'cabinet', part: 'type-cabinet', at: [0.42, 1.05], means: 'the skill library, every case shut away until one is asked for' }, // prettier-ignore
    { id: 'summaries', part: 'pigeonhole-sorter', at: [1.62, 0.42], means: 'the short summaries a search hands back' },
    { id: 'task', part: 'parcel', at: [1.68, 1.68], means: 'the job that has come in, which the agent has to judge worth asking about' }, // prettier-ignore
  ],
  hot: 'cabinet.card',
  signature: { part: 'cabinet', noun: 'library' },
  motion: {
    cycle: 9,
    says: 'a summary slip slides into its pigeonhole, one case runs out of the cabinet, is raised and set on top to be read, and later it is taken down and shut away',
    lead: 'lift',
    tracks: [
      {
        mover: 'summaries.slip',
        action: 'slide',
        keys: thenBack(
          [
            [0, 0],
            [0.6, 0.1],
          ],
          7.6,
          0.6,
        ),
      },
      { mover: 'cabinet.case', action: 'slide', keys: ALONG },
      { mover: 'cabinet.card', action: 'slide', keys: ALONG },
      { mover: 'cabinet.case', action: 'lift', keys: HIGH },
      { mover: 'cabinet.card', action: 'lift', keys: HIGH },
    ],
  },
};

export default composed(spec);
