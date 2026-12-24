import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** A harness the size of a project (article, 1 December 2026): a coding agent's harness fits in one terminal, but
 *  a chip, a set of accounts or a building needs one the size of the whole project: a record of the work, small
 *  units of work in it, and people standing where no check can reach. A factory line is that harness. The
 *  beats, in the article's order:
 *  1. the check on the table types its run: inside the unit, code decides what code can decide;
 *  2. where no check reaches, the worker pulls the andon handle (hot) and the line stops: a person carries it;
 *  3. the stop is set down in the project's record as a new volume, and chained to the last one.
 *  The unit of work waits at its station, still, while the line is stopped. Then, after a hold: the record's
 *  links clear (the next entry's page turns), the worker swings the handle back and the line runs again, the
 *  record lifts its next volume into place, and the check's screen clears for the next unit.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

const CYCLE = 9;
const PULL = thenBack([[0.6, 0], [1.5, 0.4]], 5.9, 0.6); // prettier-ignore
const SET = thenBack([[1.45, 0], [2.5, -0.25]], 6.6, 0.7); // prettier-ignore

const spec: Spec = {
  id: '2026-12-22-a-harness-the-size-of-a-project',
  day: '2026-12-22',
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
    {
      id: 'unit',
      part: 'parcel',
      at: [0.6, 1.5],
      on: 'line.top',
      carried: true,
      means: 'one unit of work, waiting at its station while the line is stopped',
    },
    { id: 'station', part: 'task-station', at: [1.28, 1.5], on: 'line.top', means: 'the station each unit passes through' }, // prettier-ignore
  ],
  hot: 'andon.handle',
  signature: { part: 'andon', noun: 'andon' },
  motion: {
    cycle: CYCLE,
    says: 'the check types its run, then where no check reaches the worker pulls the andon handle and the line stops, and the stop is set down in the project’s record and chained to the last entry', // prettier-ignore
    lead: 'swing',
    tracks: [
      { mover: 'check.output', action: 'type', keys: thenBack([[0.05, 0], [0.75, 1]], 7.4, 0.4) }, // prettier-ignore
      { mover: 'andon.lever', action: 'swing', keys: PULL },
      { mover: 'andon.handle', action: 'swing', keys: PULL },
      { mover: 'record.entry', action: 'stack', keys: SET },
      { mover: 'record.seal', action: 'stack', keys: SET },
      { mover: 'record.links', action: 'connect', keys: thenBack([[2.4, 0], [3.1, 1]], 5.4, 0.4) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
