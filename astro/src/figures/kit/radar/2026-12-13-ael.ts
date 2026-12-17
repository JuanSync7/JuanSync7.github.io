import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** AEL (radar, 13 December 2026): a typed spec kept beside the code that a check compares with the syntax
 *  trees. Two components stand on their own sides of a boundary fence, and the edit contract stands at it. An
 *  edit reaches from one side for the other: the gate in the boundary swings shut with its no-entry notice
 *  (the one working part), the check at the desk prints a cross, and the decision behind the rule is written
 *  out beside it.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The gate stands open at the start, is part way shut at 0.8 s and home by 1.9 s; the check has printed its
 *  cross and the decision is written by 2.6 s, so the two frames the audit compares show the boundary closing,
 *  then the reason (R-HL-10). The second half of the cycle rewinds it, the gate swinging open again on its
 *  hinges, so the loop has no seam. */
const CYCLE = 7;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);
const SWING = there([[0, -1], [0.3, -1], [0.8, -0.72], [1.9, 0]]); // prettier-ignore

const spec: Spec = {
  id: '2026-12-13-ael',
  day: '2026-12-13',
  source: 'repo: AEL, a typed spec beside the code that names each component, the boundary it may not cross and the decision behind it, checked against the syntax trees with no model', // prettier-ignore
  concepts: [
    { concept: 'boundary', why: 'a component forbids another, and an import across that boundary fails the check', parts: ['fence'] }, // prettier-ignore
    { concept: 'components', why: 'the event loop and the networking layer are each a component that owns its files', parts: ['loop', 'net'] }, // prettier-ignore
    { concept: 'edit contract', why: 'before an edit, the contract prints the rules and prior decisions for that file', parts: ['contract'] }, // prettier-ignore
    { concept: 'check', why: 'the check compares the spec with the syntax trees with zero model calls and exits 1', parts: ['check'] }, // prettier-ignore
    { concept: 'decision', why: 'the failure names the decision behind the rule and the alternative already rejected', parts: ['decision'] }, // prettier-ignore
  ],
  floor: 2.4,
  parts: [
    { id: 'fence', part: 'boundary-fence', at: [1.15, 1.2], means: 'the boundary between the two components, its gate swinging shut' }, // prettier-ignore
    { id: 'loop', part: 'crate', at: [0.52, 0.56], means: 'the event loop, a component on its own side' },
    { id: 'net', part: 'crate', at: [1.86, 0.56], means: 'the networking layer, the component it may not reach into' }, // prettier-ignore
    { id: 'contract', part: 'lectern', at: [0.28, 2.12], means: 'the edit contract for one file, read before the edit' }, // prettier-ignore
    { id: 'desk', part: 'table', at: [1.95, 1.75], params: { w: 0.7, d: 1.0 }, role: 'host', means: 'the desk the check runs at' }, // prettier-ignore
    { id: 'check', part: 'check-terminal', at: [1.95, 1.48], on: 'desk.top', params: { cross: 1 }, means: 'the check, printing a fail' }, // prettier-ignore
    { id: 'decision', part: 'ledger-book', at: [1.95, 1.97], on: 'desk.top', means: 'the decision behind the rule, written out' }, // prettier-ignore
  ],
  hot: 'fence.notice',
  signature: { part: 'fence', noun: 'boundary' },
  motion: {
    cycle: CYCLE,
    says: 'the gate in the boundary swings shut on an import that may not cross, then the check prints a cross and the decision behind the rule is written out', // prettier-ignore
    lead: 'tick',
    tracks: [
      { mover: 'fence.gate', action: 'open', keys: SWING },
      { mover: 'fence.notice', action: 'open', keys: SWING },
      { mover: 'check.output', action: 'type', keys: there([[0.8, 0], [2.1, 1]]) }, // prettier-ignore
      { mover: 'check.verdict', action: 'tick', keys: there([[1.9, 0], [2.4, 1]]) }, // prettier-ignore
      { mover: 'decision.entry', action: 'scribble', keys: there([[2, 0], [2.55, 1]]) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
