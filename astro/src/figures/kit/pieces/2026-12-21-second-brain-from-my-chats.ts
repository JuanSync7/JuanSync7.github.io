import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** A second brain built from my chats (post, 18 October 2026): the chats already hold the story, so a nightly run
 *  pulls them, summarises them and rebuilds the vault, like the officer of the watch writing a ship's log as
 *  things happen. Each call reserves its money before it runs, so a run that hits its cap stops instead of
 *  emptying the vault; and the notes that are mine are locked away from the rebuild. A chat rides in on the
 *  nightly line, the budget's hold rises, and the log's next line is written (the one working part).
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The story is told in the cycle's first half and rewound in its second, so the loop has no seam. */
const CYCLE = 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);
const HOLD: [number, number][] = [[0.3, 0], [0.8, 0.3], [2.3, 0.85]]; // prettier-ignore

const spec: Spec = {
  id: '2026-12-21-second-brain-from-my-chats',
  day: '2026-12-21',
  source: 'post: a nightly run turns my AI chats into a vault, written like a ship’s log as things happen, with a budget cap on every call and my own notes kept locked', // prettier-ignore
  concepts: [
    { concept: 'the ship’s log', why: 'the officer on duty writes the log as things happen, not afterwards from memory, and that is why it is trusted', parts: ['desk', 'log'] }, // prettier-ignore
    { concept: 'the nightly run', why: 'it runs on a timer at night: pull the chats, summarise them, rebuild the pages, check them, push', parts: ['line', 'chat'] }, // prettier-ignore
    { concept: 'a cap on every call', why: 'every call reserves its money before it runs, and a run that hits a cap carries on the next night', parts: ['budget'] }, // prettier-ignore
    { concept: 'mine, never overwritten', why: 'notes I write or approve are never overwritten; the generator reads them as the truth', parts: ['mine'] }, // prettier-ignore
  ],
  floor: 2.4,
  parts: [
    { id: 'budget', part: 'budget-column', at: [0.5, 0.4], means: 'the nightly budget, each call’s money held before it runs' }, // prettier-ignore
    { id: 'mine', part: 'locked-cabinet', at: [0.35, 1.8], means: 'the notes that are mine, locked from the rebuild' },
    {
      id: 'desk',
      part: 'table',
      at: [1.75, 0.55],
      params: { w: 0.8, d: 0.7 },
      means: 'the chart table the log lies on',
    },
    {
      id: 'log',
      part: 'ledger-book',
      at: [1.75, 0.55],
      on: 'desk.top',
      means: 'the ship’s log, written as it happens',
    },
    { id: 'line', part: 'lane', at: [1.6, 1.8], params: { length: 1.4 }, means: 'the nightly run’s line' },
    { id: 'chat', part: 'parcel', at: [1.05, 1.8], on: 'line.top', carried: true, means: 'a day’s chats, pulled in' },
  ],
  hot: 'budget.tag',
  signature: { part: 'log', noun: 'log' },
  motion: {
    cycle: CYCLE,
    says: 'a day’s chats ride in on the nightly run, the budget holds the call’s money before it runs, and the log’s next line is written while it is still true', // prettier-ignore
    lead: 'scribble',
    tracks: [
      {
        mover: 'log.entry',
        action: 'scribble',
        keys: there([
          [0.2, 0],
          [0.8, 0.4],
          [2.4, 1],
        ]),
      },
      {
        mover: 'chat',
        action: 'travel',
        channel: 'moveX',
        keys: there([
          [0.4, 0],
          [2.4, 0.9],
        ]),
      },
      { mover: 'budget.hold', action: 'fill', keys: there(HOLD) },
      { mover: 'budget.tag', action: 'fill', keys: there(HOLD.map(([t, v]): [number, number] => [t, v * 0.66])) },
    ],
  },
};

export default composed(spec);
