import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** abut (radar, 1 January 2027): chip blocks placed edge to edge cannot be wired round, so a signal passes through
 *  the block in the middle, and a short routes file says which way. In a shed workshop a model terrace stands on the
 *  floor. The lines are drawn on the layout board, the signal drops to clear and a covered passage, with an orange
 *  tag on it, is set down through the middle house so that the two end houses are joined.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

const ROUTE: [number, number][] = [[0, 0], [0.1, 0], [0.9, 1]]; // prettier-ignore
const CLEAR: [number, number][] = [[0, 0], [0.6, 0], [1.2, -0.75]]; // prettier-ignore
const SET: [number, number][] = [[0, 0], [0.9, 0], [2.4, -0.42]]; // prettier-ignore

const spec: Spec = {
  id: '2027-01-01-abut',
  day: '2027-01-01',
  source:
    'repo: abut, which passes a signal through the chip block in the middle, as a passage through a terrace joins two houses that do not touch',
  concepts: [
    { concept: 'the blocks', why: 'they sit edge to edge with no room left to wire round them', parts: ['row'] }, // prettier-ignore
    { concept: 'the feedthrough', why: 'the middle block gets a way in and a way out, and the two are joined', parts: ['row'] }, // prettier-ignore
    { concept: 'the routes file', why: 'a short file says which block each wire travels through', parts: ['board'] }, // prettier-ignore
    { concept: 'stops rather than guesses', why: 'what it cannot handle is an error, so nothing is written until the way is clear', parts: ['stop'] }, // prettier-ignore
  ],
  floor: 2.1,
  parts: [
    { id: 'board', part: 'diagram-board', at: [0.22, 0.6], means: 'the routes file, drawn as the blocks and the lines between them' }, // prettier-ignore
    { id: 'stop', part: 'semaphore-signal', at: [1.72, 0.85], means: 'the tool stopping at what it cannot handle' }, // prettier-ignore
    { id: 'row', part: 'terraced-row', at: [1.12, 1.62], means: 'three blocks edge to edge, the passage through the middle one being the feedthrough' }, // prettier-ignore
  ],
  hot: 'row.tag',
  signature: { part: 'row', noun: 'terrace' },
  motion: {
    cycle: 9,
    says: 'the lines are drawn on the board, the signal drops to clear, the passage is set down through the middle house, and then each is undone by its own action',
    lead: 'stack',
    tracks: [
      { mover: 'board.links', action: 'connect', keys: thenBack(ROUTE, 7.9, 0.4) },
      { mover: 'stop.arm', action: 'open', keys: thenBack(CLEAR, 7.0, 0.7) },
      { mover: 'row.passage', action: 'stack', keys: thenBack(SET, 5.6, 1.2) },
      { mover: 'row.tag', action: 'stack', keys: thenBack(SET, 5.6, 1.2) },
    ],
  },
};

export default composed(spec);
