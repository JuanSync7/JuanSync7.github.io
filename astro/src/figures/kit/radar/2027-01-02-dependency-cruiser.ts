import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** dependency-cruiser (radar, 2 January 2027): a checker holds which part of a program may use which to rules, as
 *  an inspector holds a house's pipes to the rule that waste must never feed the drinking tap. The cord is pulled
 *  to stop the line, the pipe joining the waste drum to the drinking tank is lifted out, and the list is ticked.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

const PULL: [number, number][] = [[0, 0], [0.1, 0], [0.7, 0.4]]; // prettier-ignore
const LIFT: [number, number][] = [[0, 0], [0.5, 0], [2.5, 0.34]]; // prettier-ignore
const row = (from: number): [number, number][] => [[0, 0], [from, 0], [from + 0.6, 1]]; // prettier-ignore

const spec: Spec = {
  id: '2027-01-02-dependency-cruiser',
  day: '2027-01-02',
  source:
    'repo: dependency-cruiser, which names a link its rules forbid, as an inspector finds the pipe that lets waste feed the drinking tap',
  concepts: [
    { concept: 'the forbidden link', why: 'one file uses another it should never touch, like a waste pipe feeding the tap', parts: ['water'] }, // prettier-ignore
    { concept: 'the failed check', why: 'a break makes the check say it failed, so the work stops', parts: ['stop'] }, // prettier-ignore
    { concept: 'the rules list', why: 'each rule is checked against the code, one after another', parts: ['list'] }, // prettier-ignore
  ],
  floor: 2.0,
  parts: [
    { id: 'list', part: 'proof-board', at: [0.98, 0.32], means: 'the rules file, each rule ticked as it is checked' }, // prettier-ignore
    { id: 'stop', part: 'andon-station', at: [0.18, 0.9], means: 'the check saying it failed' }, // prettier-ignore
    { id: 'water', part: 'water-cross-connection', at: [1.45, 1.32], means: 'two parts of a program that must stay apart, and the one link that joins them' }, // prettier-ignore
  ],
  hot: 'water.tag',
  signature: { part: 'water', noun: 'pipe' },
  motion: {
    cycle: 10,
    says: 'the cord is pulled to stop the work, the forbidden pipe is lifted out, and the rules are ticked through again',
    lead: 'lift',
    tracks: [
      { mover: 'stop.lever', action: 'swing', keys: thenBack(PULL, 6.6, 0.5) },
      { mover: 'stop.handle', action: 'swing', keys: thenBack(PULL, 6.6, 0.5) },
      { mover: 'water.link', action: 'lift', keys: thenBack(LIFT, 8.0, 1.4) },
      { mover: 'water.tag', action: 'lift', keys: thenBack(LIFT, 8.0, 1.4) },
      { mover: 'list.row-1', action: 'tick', keys: thenBack(row(2.9), 6.0, 0.4) },
      { mover: 'list.row-2', action: 'tick', keys: thenBack(row(3.6), 6.0, 0.4) },
      { mover: 'list.row-3', action: 'tick', keys: thenBack(row(4.3), 6.0, 0.4) },
      { mover: 'list.row-4', action: 'tick', keys: thenBack(row(5.0), 6.0, 0.4) },
    ],
  },
};

export default composed(spec);
