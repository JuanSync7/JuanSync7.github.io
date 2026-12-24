import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** PDD Kit (radar, 21 December 2026): a kit that has a coding agent write down what code must do, prove the code
 *  against it with a verifier, and wire that proof into the build pipeline so a later change that breaks it is
 *  stopped. On a factory floor, a conveyor is the pipeline (the code's changes ride it, the belt running), a
 *  lever frame is the interlock that lets a change through only when its proof is set (its pulled lever and the
 *  orange catch handle come over), and a lectern with its clipboard holds the spec the proof is checked against.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The story is told in the cycle's first half and rewound in its second, so the loop has no seam. */
const CYCLE = 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);

const spec: Spec = {
  id: '2026-12-21-pdd-kit',
  day: '2026-12-21',
  source: 'repo: PDD Kit, a kit that turns what code must do into a spec, proves the code against it and wires the proof into the build pipeline so a later change that breaks it fails CI', // prettier-ignore
  concepts: [
    { concept: 'pipeline', why: 'the proof check runs in the build pipeline, every change rides through it', parts: ['line', 'change'] }, // prettier-ignore
    { concept: 'spec', why: 'the rules the person approved, which the proof is checked against', parts: ['spec'] }, // prettier-ignore
    { concept: 'guard', why: 'the build lets a change through only when the proof holds, as a lever frame lets a lever over only when the levers it depends on are set', parts: ['guard'] }, // prettier-ignore
  ],
  floor: 2.3,
  parts: [
    { id: 'line', part: 'conveyor', at: [0.4, 1.15], yaw: 90, means: 'the build pipeline: every change to the code rides it to the check' }, // prettier-ignore
    { id: 'change', part: 'parcel', at: [0.4, 0.4], on: 'line.belt', carried: true, means: 'one change to the code, on its way to be checked' }, // prettier-ignore
    { id: 'spec', part: 'lectern', at: [1.75, 2.05], means: 'the approved spec the proof is checked against' }, // prettier-ignore
    { id: 'guard', part: 'lever-frame', at: [1.5, 0.65], means: 'the interlock in the build: a change cannot go through while its proof is not set' }, // prettier-ignore
  ],
  hot: 'guard.catch',
  signature: { part: 'line', noun: 'pipeline' },
  motion: {
    cycle: CYCLE,
    says: 'the belt runs and a change rides it down the pipeline, while the interlock lever comes over, catch handle with it, once the proof is set', // prettier-ignore
    lead: 'run',
    tracks: [
      { mover: 'line.slats', action: 'run', keys: there([[0, 0], [2.5, 0.24]]) }, // prettier-ignore
      { mover: 'change', action: 'travel', channel: 'moveZ', keys: there([[0, 0], [2.5, 1.0]]) }, // prettier-ignore
      { mover: 'guard.lever', action: 'swing', keys: there([[0, 0], [0.6, -0.2], [2.4, -0.48]]) }, // prettier-ignore
      { mover: 'guard.catch', action: 'swing', keys: there([[0, 0], [0.6, -0.2], [2.4, -0.48]]) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
