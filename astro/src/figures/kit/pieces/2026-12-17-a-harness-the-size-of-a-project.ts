import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** A harness the size of a project (article, 1 December 2026): a coding agent's harness fits in one terminal, but
 *  a chip, a set of accounts or a building needs one the size of the whole project: a record of the work, small
 *  units of work passed along it, and people standing where no check can reach. A factory line is that harness:
 *  a unit of work walks the line to its station, the check on the table decides what code can decide, the
 *  chained log is the project's record, and the andon cord is the person: the worker pulls its handle (the one
 *  working part), the line stops, and the stop is chained into the record as a new entry.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The story is told in the cycle's first half and rewound in its second, so the loop has no seam. */
const CYCLE = 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);
const RUN = there([[0, 0], [0.9, 0.3]]); // prettier-ignore
const PULL = there([[0.5, 0], [0.8, 0.12], [1.6, 0.4]]); // prettier-ignore

const spec: Spec = {
  id: '2026-12-17-a-harness-the-size-of-a-project',
  day: '2026-12-17',
  source: 'article: a project needs a harness the size of the project: a record, small units of work, and a person who pulls the andon cord where no check can reach', // prettier-ignore
  concepts: [
    { concept: 'a person where no check reaches', why: 'people still sign and stop the work where no check can decide it', parts: ['andon'] }, // prettier-ignore
    { concept: 'small units of work', why: 'the project is broken into small units, each with what runs inside it', parts: ['line', 'unit', 'station'] }, // prettier-ignore
    { concept: 'the checks', why: 'inside each unit a check decides what code can decide', parts: ['desk', 'check'] }, // prettier-ignore
    { concept: 'the project’s record', why: 'one record links each piece of work to the work that depends on it', parts: ['record'] }, // prettier-ignore
  ],
  floor: 2.0,
  parts: [
    { id: 'andon', part: 'andon-station', at: [0.3, 0.3], means: 'the andon cord: the person who can stop the line' }, // prettier-ignore
    { id: 'record', part: 'chained-log', at: [1.75, 0.95], yaw: 90, means: 'the project’s record, each entry chained to the last' }, // prettier-ignore
    { id: 'desk', part: 'table', at: [0.95, 0.55], params: { w: 0.7, d: 0.6, h: 0.72 }, role: 'host', means: 'the check’s table' }, // prettier-ignore
    { id: 'check', part: 'check-terminal', at: [0.95, 0.55], on: 'desk.top', means: 'the check inside the unit' }, // prettier-ignore
    { id: 'line', part: 'lane', at: [0.95, 1.5], params: { length: 1.1, width: 0.7 }, means: 'the line the units of work run along' }, // prettier-ignore
    { id: 'unit', part: 'parcel', at: [0.6, 1.5], on: 'line.top', carried: true, means: 'one unit of work' },
    { id: 'station', part: 'task-station', at: [1.28, 1.5], on: 'line.top', means: 'the station each unit passes through' }, // prettier-ignore
  ],
  hot: 'andon.handle',
  signature: { part: 'andon', noun: 'andon' },
  motion: {
    cycle: CYCLE,
    says: 'a unit of work walks the line to its station until the worker pulls the andon handle, the line stops, and the stop is chained into the project’s record', // prettier-ignore
    lead: 'swing',
    tracks: [
      { mover: 'unit', action: 'travel', channel: 'moveX', keys: RUN },
      { mover: 'check.output', action: 'type', keys: there([[0, 0], [0.8, 1]]) }, // prettier-ignore
      { mover: 'andon.lever', action: 'swing', keys: PULL },
      { mover: 'andon.handle', action: 'swing', keys: PULL },
      { mover: 'record.entry', action: 'stack', keys: there([[1.4, 0], [2.6, -0.25]]) }, // prettier-ignore
      { mover: 'record.seal', action: 'stack', keys: there([[1.4, 0], [2.6, -0.25]]) }, // prettier-ignore
      { mover: 'record.links', action: 'connect', keys: there([[2.4, 0], [2.9, 1]]) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
