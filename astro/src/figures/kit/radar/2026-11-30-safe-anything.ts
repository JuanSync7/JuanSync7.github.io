import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** safe-anything (radar, 30 November 2026): a Rust security scanner that walks a folder once and applies 110
 *  fixed rules, each tied to a CWE, and reads the files that decide what a coding agent may do: its
 *  settings, its MCP server list, its hooks and skills. Nothing is run; it exits with 1 on a high finding,
 *  and a baseline of known findings lets an old codebase fail only on new ones. The scanner is a checkpoint
 *  X-ray: the folder's files ride in on its tray, the rules stand in a cabinet behind it, and the baseline
 *  is kept in a drawer.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The story is told in the cycle's first half and rewound in its second, so the loop has no seam. */
const CYCLE = 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);

const spec: Spec = {
  id: '2026-11-30-safe-anything',
  day: '2026-11-30',
  source: 'repo: safe-anything, a Rust security scanner that applies 110 fixed rules to a folder and to the settings, hooks and skills a coding agent reads, and runs nothing', // prettier-ignore
  concepts: [
    { concept: 'agent files', why: 'the settings, MCP lists, hooks and skills that decide what an agent may run', parts: ['files'] }, // prettier-ignore
    { concept: 'scan', why: 'one pass over the folder, reading every file and running nothing', parts: ['scanner'] },
    { concept: 'fixed rules', why: '110 rules, each tied to a CWE weakness id', parts: ['rules'] },
    { concept: 'baseline', why: 'known findings are recorded so an old codebase fails only on new ones', parts: ['baseline'] }, // prettier-ignore
  ],
  floor: 2.2,
  parts: [
    { id: 'rules', part: 'policy-cabinet', at: [0.5, 0.45], means: 'the 110 fixed rules, each with its CWE id' },
    { id: 'baseline', part: 'drawer-store', at: [0.3, 1.7], means: 'the baseline of known findings' },
    { id: 'files', part: 'filing-cabinet', at: [1.65, 0.5], means: 'the settings, hooks, MCP lists and skills of the folder' }, // prettier-ignore
    { id: 'scanner', part: 'xray-scanner', at: [1.3, 1.75], means: 'the scanner that reads each file once' },
  ],
  hot: 'scanner.bag',
  signature: { part: 'scanner', noun: 'scanner' },
  motion: {
    cycle: CYCLE,
    says: 'a file is pulled from the folder’s cabinet and rides the scanner’s tray into the tunnel, where it is read against the rules and nothing is run', // prettier-ignore
    lead: 'lift',
    tracks: [
      { mover: 'scanner.tray', action: 'slide', keys: there([[0, 0], [0.4, -0.1], [2.6, -0.8]]) }, // prettier-ignore
      { mover: 'scanner.bag', action: 'slide', keys: there([[0, 0], [0.4, -0.1], [2.6, -0.8]]) }, // prettier-ignore
      { mover: 'files.drawer', action: 'slide', keys: there([[0, 0], [0.4, 0.12], [1.6, 0.17]]) }, // prettier-ignore
      { mover: 'files.sheet', action: 'slide', keys: there([[0, 0], [0.4, 0.12], [1.6, 0.17]]) }, // prettier-ignore
      { mover: 'files.sheet', action: 'lift', keys: there([[0.2, 0], [0.8, 0.1], [2.4, 0.3]]) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
