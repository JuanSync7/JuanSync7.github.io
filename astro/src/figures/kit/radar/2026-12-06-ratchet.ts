import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** Ratchet (radar, 6 December 2026): turns the rules written in an agent's instruction files into typed checks
 *  with tests, and runs them in the harness's own hook before a command executes, like a poka-yoke jig on a
 *  factory line: the instruction file is the sign on the wall, the hook is the jig that only accepts the
 *  part the right way. The signature is the ratchet and pawl, a rule that only turns forward. A command
 *  rides the belt towards the hook, is stopped and sent back with the fix, and the log keeps the event.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The story is told in the cycle's first half and rewound in its second, so the loop has no seam. */
const CYCLE = 6;
/** One tooth of the twelve: the wheel ends each cycle a tooth on, where it looks as it did. */
const TOOTH = Math.PI / 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);

const spec: Spec = {
  id: '2026-12-06-ratchet',
  day: '2026-12-06',
  source: 'repo: Ratchet, one Rust binary that turns the rules in an agent’s instruction files into typed checks and runs them in the harness’s hook before a command executes', // prettier-ignore
  concepts: [
    { concept: 'instruction file', why: 'a line in CLAUDE.md is a request the model usually follows', parts: ['sign'] },
    {
      concept: 'typed rule',
      why: 'a rule is a typed block with its tests, and a level that only goes up',
      parts: ['jig'],
    },
    { concept: 'the hook', why: 'the harness hands each call to the checker before it runs', parts: ['belt', 'hook'] },
    {
      concept: 'the command',
      why: 'the call is stopped before it runs and sent back with the fix',
      parts: ['command'],
    },
    { concept: 'the log', why: 'every quiet pass and every denial is logged for the doctor', parts: ['log'] },
  ],
  floor: 2.4,
  parts: [
    { id: 'sign', part: 'lectern', at: [1.2, 0.4], means: 'the instruction file: a sentence that is only a request' },
    { id: 'jig', part: 'ratchet-wheel', at: [0.45, 0.5], means: 'the typed rule: a wheel that only turns forward, a pawl that stops it back' }, // prettier-ignore
    { id: 'log', part: 'tape-recorder', at: [1.9, 0.5], means: 'the log of every denial and every quiet pass' },
    {
      id: 'belt',
      part: 'conveyor',
      at: [1.15, 1.85],
      role: 'host',
      means: 'the harness: the line each tool call rides',
    },
    { id: 'hook', part: 'task-station', at: [1.75, 1.85], in: 'belt.over', means: 'the hook that reads each call before it runs' }, // prettier-ignore
    { id: 'command', part: 'parcel', at: [0.45, 1.85], on: 'belt.belt', carried: true, means: 'the agent’s command, stopped at the hook and sent back with the fix' }, // prettier-ignore
  ],
  hot: 'log.tape-a',
  signature: { part: 'jig', noun: 'ratchet' },
  motion: {
    cycle: CYCLE,
    says: 'a command rides the belt to the hook, the rule’s wheel clicks one tooth forward and the pawl drops behind it, and the command is sent back with the fix, while the log’s tape turns, taking down every call', // prettier-ignore
    lead: 'spin',
    tracks: [
      { mover: 'command', action: 'travel', channel: 'moveX', keys: there([[0, 0], [2.2, 0.24]]) }, // prettier-ignore
      { mover: 'belt.slats', action: 'run', keys: there([[0, 0], [2.2, 0.24]]) }, // prettier-ignore
      { mover: 'jig.wheel', action: 'spin', keys: [[1.4, 0], [2.4, TOOTH]] }, // prettier-ignore
      { mover: 'jig.pawl', action: 'swing', keys: [[1.4, 0], [1.9, 0.15], [2.4, 0]] }, // prettier-ignore
      ...(['reel-a', 'tape-a', 'reel-b', 'tape-b'] as const).map((m) => ({ mover: `log.${m}`, action: 'spin' as const, ease: 'steady' as const, keys: [[0, 0], [CYCLE, 2 * Math.PI]] as [number, number][] })), // prettier-ignore
    ],
  },
};

export default composed(spec);
