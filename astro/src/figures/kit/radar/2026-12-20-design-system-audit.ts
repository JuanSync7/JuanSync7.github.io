import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** Design System Audit (radar, 20 December 2026): an audit that reads an app's source as text and finds every
 *  hard-coded colour and size with its file and line, and a count guard that fails CI when a count rises again.
 *  At a checkpoint, a baggage scanner is the audit (a bag rides its belt to be read). The app's files wait in a
 *  cabinet at the front left, and a ratchet and pawl stands at the front right as the count guard: the wheel goes on a tooth at a time and
 *  the pawl lets it go forward only.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The story is told in the cycle's first half and rewound in its second, so the loop has no seam. */
const CYCLE = 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);
const TOOTH = (Math.PI * 2) / 12;
const STEPS: [number, number][] = [[0, 0], [0.5, 0], [1.3, TOOTH], [3.0, TOOTH], [3.8, 2 * TOOTH], [CYCLE, 2 * TOOTH]]; // prettier-ignore
const PAWL: [number, number][] = [[0, 0], [0.5, 0], [0.9, 0.15], [1.3, 0], [3.0, 0], [3.4, 0.15], [3.8, 0], [CYCLE, 0]]; // prettier-ignore

const spec: Spec = {
  id: '2026-12-20-design-system-audit',
  day: '2026-12-20',
  source: 'repo: Design System Audit, a scanner-like audit that reads an app’s source as text, finds hard-coded colours and sizes with file and line, and a ratchet-like count guard that fails CI when a count goes up', // prettier-ignore
  concepts: [
    { concept: 'audit', why: 'the audit reads the source as text, the way a scanner reads a bag, and reports each finding', parts: ['scanner'] }, // prettier-ignore
    { concept: 'app', why: 'the app whose source is read', parts: ['repo'] }, // prettier-ignore
    { concept: 'count guard', why: 'a count may only fall: the wheel goes forward a tooth and the pawl stops it going back', parts: ['guard'] }, // prettier-ignore
  ],
  floor: 2,
  parts: [
    { id: 'scanner', part: 'xray-scanner', at: [1.3, 0.4], means: 'the audit: it reads the source as text, a bag at a time' }, // prettier-ignore
    { id: 'guard', part: 'ratchet-wheel', at: [1.6, 1.5], means: 'the count guard: a count may only go down' }, // prettier-ignore
    { id: 'repo', part: 'filing-cabinet', at: [0.45, 1.45], means: 'the app’s repository, its source waiting to be read' }, // prettier-ignore
  ],
  hot: 'scanner.bag',
  signature: { part: 'scanner', noun: 'scanner' },
  motion: {
    cycle: CYCLE,
    says: 'the wheel of the count guard goes on a tooth and the pawl falls behind it, while the bag rides into the scanner', // prettier-ignore
    lead: 'spin',
    tracks: [
      { mover: 'guard.wheel', action: 'spin', keys: STEPS },
      { mover: 'guard.pawl', action: 'swing', keys: PAWL },
      { mover: 'scanner.tray', action: 'slide', keys: there([[0.3, 0], [2.8, -0.9]]) }, // prettier-ignore
      { mover: 'scanner.bag', action: 'slide', keys: there([[0.3, 0], [2.8, -0.9]]) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
