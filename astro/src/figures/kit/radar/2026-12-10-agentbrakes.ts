import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** AgentBrakes (radar, 10 December 2026): brakes for a coding agent. A hook reads every command the agent is
 *  about to run and refuses the risky ones before they run, commit gates scan what is staged for keys, and
 *  the approval that changes the gates is locked away where only the owner reaches it; an open bench scores
 *  any hook on the same samples. The agent's commands wait on a lane; the signature is the lane's pop-up
 *  stop, the brakes, whose plate (the one working part) tilts up before the next command arrives. The
 *  command halts at it and goes back unrun. The scanner of the commit gates stands behind, the owner's
 *  approvals in a locked cabinet, and the bench's meter on its table.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The story is told in the cycle's first half and rewound in its second, so the loop has no seam. */
const CYCLE = 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);

const spec: Spec = {
  id: '2026-12-10-agentbrakes',
  day: '2026-12-10',
  source: 'repo: AgentBrakes, brakes for a coding agent: a hook that refuses risky commands before they run, commit gates that scan for keys, and an approval only the owner can give', // prettier-ignore
  concepts: [
    { concept: 'agent commands', why: 'every command the agent is about to run is handed to the hook first', parts: ['lane', 'queue-1', 'queue-2', 'command'] }, // prettier-ignore
    { concept: 'brakes', why: 'the hook refuses a risky command before it runs, and fails closed', parts: ['stop'] }, // prettier-ignore
    { concept: 'commit gates', why: 'the gates scan staged changes for keys and tokens before a commit', parts: ['gates'] }, // prettier-ignore
    { concept: 'owner approval', why: 'the approval that changes the gates is kept where the agent cannot write it', parts: ['approvals'] }, // prettier-ignore
    { concept: 'open bench', why: 'a bench of sample tool calls scores any hook, stopped against false alarms', parts: ['meter'] }, // prettier-ignore
  ],
  floor: 2.6,
  parts: [
    { id: 'lane', part: 'lane', at: [1.2, 1.95], params: { length: 2.2, width: 0.6 }, means: 'the lane the agent’s commands travel' }, // prettier-ignore
    { id: 'queue-1', part: 'parcel', at: [0.32, 1.95], on: 'lane.top', means: 'a command waiting' },
    { id: 'queue-2', part: 'parcel', at: [0.66, 1.95], on: 'lane.top', means: 'a command waiting' },
    { id: 'command', part: 'parcel', at: [1.0, 1.95], on: 'lane.top', carried: true, means: 'the command about to run' }, // prettier-ignore
    { id: 'stop', part: 'lane-stop', at: [1.55, 1.95], on: 'lane.top', means: 'the brakes: the hook’s stop in the lane' }, // prettier-ignore
    { id: 'gates', part: 'xray-scanner', at: [1.85, 0.5], means: 'the commit gates’ scan of what is staged' },
    { id: 'approvals', part: 'locked-cabinet', at: [0.45, 0.42], means: 'the owner’s approvals, locked away' },
    { id: 'bench', part: 'table', at: [0.6, 1.15], role: 'host', means: 'the bench' },
    { id: 'meter', part: 'analogue-meter', at: [0.6, 1.15], on: 'bench.top', means: 'the bench’s score of a hook' },
  ],
  hot: 'stop.band',
  signature: { part: 'stop', noun: 'brakes' },
  motion: {
    cycle: CYCLE,
    says: 'the stop’s plate tilts up before the next command arrives, and the command halts at it and goes back unrun', // prettier-ignore
    lead: 'open',
    tracks: [
      { mover: 'stop.plate', action: 'open', keys: there([[0.3, 0], [1.3, -0.95]]) }, // prettier-ignore
      { mover: 'stop.band', action: 'open', keys: there([[0.3, 0], [1.3, -0.95]]) }, // prettier-ignore
      { mover: 'command', action: 'travel', channel: 'moveX', keys: there([[0.5, 0], [1.6, 0.15]]) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
