import { composed } from '../hiddencompose';
import type { Spec } from '../hidden-parts/index.ts';

/** BriefCheck (radar, 29 November 2026): a small Python tool that checks the file-and-line citations in an AI
 *  code review against the real diff: is the file in it, is the line inside a visible hunk, is a deleted line
 *  cited as new. Wired in as a Claude Code Stop hook it blocks the agent's final message, exit code 2, until
 *  its pointers are right. The diff is a board ruled with numbered lines and two raised hunks, and the
 *  working piece is the cursor bar that slides down to the cited line; the agent's summary waits on a lane
 *  at the hook's barrier, and the named cause with its valid ranges is written in the book.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

const spec: Spec = {
  id: '2026-11-29-briefcheck',
  day: '2026-11-29',
  source: 'repo: BriefCheck, a Python tool that checks each citation of a file and line in an AI code review against the real diff, and as a Stop hook sends the agent back until they are right', // prettier-ignore
  concepts: [
    { concept: 'agent review', why: 'an agent writes a review or summary that cites files and lines', parts: ['laptop', 'summary'] }, // prettier-ignore
    { concept: 'the diff', why: 'the citation is checked against the lines the diff really shows', parts: ['diff'] },
    { concept: 'wired in', why: 'the check is wired in as a Stop hook, a command, an MCP server and an Action', parts: ['hook', 'mcp', 'comments'] }, // prettier-ignore
    { concept: 'named cause', why: 'a bad citation comes back with its cause and the valid ranges', parts: ['causes'] },
  ],
  floor: 2.1,
  parts: [
    { id: 'desk', part: 'table', at: [0.5, 0.5], params: { w: 0.9, d: 0.6 }, role: 'host', means: 'the desk the review is read at' }, // prettier-ignore
    { id: 'laptop', part: 'laptop', at: [0.25, 0.5], on: 'desk.top', means: 'the agent that wrote the review' },
    { id: 'causes', part: 'check-terminal', at: [0.67, 0.5], on: 'desk.top', means: 'the named causes and the valid line ranges' }, // prettier-ignore
    { id: 'diff', part: 'citation-board', at: [1.5, 0.5], means: 'the diff: numbered lines, the changed hunks, the cursor on the cited line' }, // prettier-ignore
    { id: 'mcp', part: 'gateway-appliance', at: [0.25, 1.2], means: 'the MCP server that offers the check to any agent' }, // prettier-ignore
    { id: 'summary', part: 'parcel', at: [0.3, 1.66], carried: true, means: 'the agent’s final message with its citations' }, // prettier-ignore
    { id: 'comments', part: 'pigeonhole-sorter', at: [1.85, 1.5], means: 'the review comments on a pull request, audited by the Action' }, // prettier-ignore
    { id: 'hook', part: 'barrier-gate', at: [1.14, 1.25], means: 'the Stop hook that holds the message at its barrier' }, // prettier-ignore
  ],
  hot: 'diff.cursor',
  signature: { part: 'diff', noun: 'citation' },
  motion: {
    cycle: 5,
    says: 'the cursor slides down the diff to the cited line and finds it inside a hunk, the Stop hook lifts its barrier, and the final message passes', // prettier-ignore
    tracks: [
      { mover: 'diff.cursor', channel: 'moveY', keys: [[0, 0], [0.4, -0.08], [2.2, -0.2], [3.8, -0.2], [4.6, 0]] }, // prettier-ignore
      { mover: 'hook.boom', channel: 'turnX', keys: [[0.8, 0], [1.15, -1.35], [3.2, -1.35], [3.8, 0]] }, // prettier-ignore
      { mover: 'summary', channel: 'moveX', keys: [[1.15, 0], [2.6, 0.9]], shown: [0, 4.6] }, // prettier-ignore
    ],
  },
};

export default composed(spec);
