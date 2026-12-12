import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** AI4FPV (radar, 4 December 2026): gives a coding agent the open-source formal verification tools through
 *  an MCP server of 14 tools, and a skill of eight rules that keep it from reading a proof wrong: cover
 *  before a bounded check, never assume your way out, read the whole result. Beyond proofs there is a
 *  mutation gate that plants bugs and checks that the assertions catch them. The gate is the signature, a
 *  clamshell nail-bed fixture whose lid closes on the board with its planted fault; the server, the rules,
 *  the solvers and the proof's verdict stand round it.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The story is told in the cycle's first half and rewound in its second, so the loop has no seam. */
const CYCLE = 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);

const spec: Spec = {
  id: '2026-12-04-ai4fpv',
  day: '2026-12-04',
  source: 'repo: AI4FPV, an MCP server of formal verification tools and a skill of rules for a coding agent, with a mutation gate that plants bugs and checks the assertions catch them', // prettier-ignore
  concepts: [
    { concept: 'tool server', why: 'an MCP server offers 14 tools that run the formal tools', parts: ['server'] },
    { concept: 'rules', why: 'a skill of eight rules keeps the agent from misreading a proof', parts: ['rules'] },
    { concept: 'solvers', why: 'SAT and SMT solvers do the proving', parts: ['solvers'] },
    { concept: 'mutation gate', why: 'bugs are planted to check that the assertions catch them', parts: ['gate'] },
    {
      concept: 'proof result',
      why: 'each proof returns its verdict and the script it ran',
      parts: ['way', 'verdict', 'run'],
    },
  ],
  floor: 2.4,
  parts: [
    { id: 'rules', part: 'lectern', at: [0.35, 0.5], means: 'the skill: eight rules the agent reads first' },
    { id: 'server', part: 'gateway-appliance', at: [0.95, 0.45], means: 'the MCP server with its 14 tools' },
    { id: 'solvers', part: 'blade-rack', at: [1.75, 0.5], means: 'the SAT and SMT solvers that do the proving' },
    { id: 'bench', part: 'table', at: [1.0, 1.65], params: { w: 1.3, d: 0.65 }, role: 'host', means: 'the verification bench' }, // prettier-ignore
    { id: 'gate', part: 'nail-fixture', at: [0.7, 1.65], on: 'bench.top', means: 'the mutation gate: a board with a planted fault under the lid' }, // prettier-ignore
    { id: 'verdict', part: 'analogue-meter', at: [1.25, 1.65], on: 'bench.top', means: 'the verdict of the proof' },
    { id: 'way', part: 'lane', at: [1.95, 1.4], yaw: 90, params: { length: 0.8, width: 0.2 }, means: 'the way a proof run comes back' }, // prettier-ignore
    { id: 'run', part: 'cube', at: [1.95, 1.1], on: 'way.top', carried: true, means: 'the proof run on its way back, with its script' }, // prettier-ignore
  ],
  hot: 'gate.fault',
  signature: { part: 'gate', noun: 'mutation' },
  motion: {
    cycle: CYCLE,
    says: 'the lid of the mutation gate swings down on the board with its planted fault, the assertions catch it, and the proof run comes back with its verdict', // prettier-ignore
    lead: 'open',
    tracks: [
      { mover: 'gate.lid', action: 'open', keys: there([[0, 1.3], [0.8, 0.9], [2.4, 0]]) }, // prettier-ignore
      { mover: 'gate.fault', action: 'lift', keys: there([[0, 0.02], [1.6, 0]]) }, // prettier-ignore
      { mover: 'verdict.needle', action: 'swing', keys: there([[1.4, 0], [2.6, -0.8]]) }, // prettier-ignore
      { mover: 'run', action: 'travel', channel: 'moveZ', keys: there([[0.4, 0], [2.4, 0.6]]) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
