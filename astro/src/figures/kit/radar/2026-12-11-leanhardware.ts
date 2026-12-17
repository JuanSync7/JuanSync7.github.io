import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** LeanHardware (radar, 11 December 2026): a research method that asks the designer what an unclear hardware
 *  spec means before any RTL is written, then proves the generated RTL does that in Lean 4. The spec stands on
 *  its lectern; the witness board beside it shows two runs of the same counter that differ only at the end,
 *  and the pick tab (the one working part) slides from reading A to the reading the designer says is right. On the bench, the
 *  CPU the agent generates sits in its socket next to the press that stands for the Lean kernel, which comes
 *  down once the question is settled; the workstation that runs the agent stands in front.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The pick starts over reading A, is part way across at 0.8 s and over reading B by 1.8 s; the press is down at 2.6 s, so the two
 *  frames the audit compares show the answer, then the proof (R-HL-10). Everything is back by 5.8 s. */
/** The story is told in the cycle's first half and rewound in its second, so the loop has no seam. */
const CYCLE = 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);

const spec: Spec = {
  id: '2026-12-11-leanhardware',
  day: '2026-12-11',
  source: 'repo: LeanHardware, which turns an ambiguous hardware spec into a witness question for the designer, then proves in Lean 4 that the generated RTL refines the clarified spec', // prettier-ignore
  concepts: [
    { concept: 'ambiguous spec', why: 'the prose spec admits several readings until the designer answers, then it is frozen as the contract', parts: ['spec'] }, // prettier-ignore
    { concept: 'witness question', why: 'two concrete runs that differ show the ambiguity, and the designer picks one', parts: ['witness'] }, // prettier-ignore
    { concept: 'proving agent', why: 'an agent writes the RTL and the refinement proofs', parts: ['agent', 'screen'] },
    { concept: 'generated RTL', why: 'the five-stage RISC-V CPU whose RTL the proof covers', parts: ['cpu'] },
    { concept: 'Lean proof check', why: 'the Lean kernel replays the proofs, and only that accepts the design', parts: ['kernel'] }, // prettier-ignore
  ],
  floor: 2.0,
  parts: [
    { id: 'witness', part: 'witness-board', at: [0.3, 0.65], means: 'two runs of the counter, reading A and reading B' }, // prettier-ignore
    { id: 'spec', part: 'lectern', at: [0.3, 1.65], means: 'the hardware spec in prose' },
    { id: 'bench', part: 'table', at: [1.45, 0.62], params: { w: 1.0, d: 0.64, h: 0.9 }, role: 'host', means: 'the bench the CPU and the proof check stand on' }, // prettier-ignore
    { id: 'cpu', part: 'test-socket', at: [1.2, 0.62], on: 'bench.top', means: 'the generated CPU' },
    { id: 'kernel', part: 'stamp-press', at: [1.7, 0.62], on: 'bench.top', means: 'the Lean kernel that checks the proofs' }, // prettier-ignore
    { id: 'desk', part: 'table', at: [1.55, 1.62], role: 'host', means: 'the desk the proving agent works at' },
    { id: 'agent', part: 'workstation-tower', at: [1.55, 1.62], in: 'desk.under', means: 'the machine the proving agent runs on' }, // prettier-ignore
    { id: 'screen', part: 'monitor', at: [1.55, 1.62], on: 'desk.top', means: 'the agent writing RTL and proofs' }, // prettier-ignore
  ],
  hot: 'witness.pick',
  signature: { part: 'witness', noun: 'witness' },
  motion: {
    cycle: CYCLE,
    says: 'the pick slides from one reading to the one the designer says is right, then the press comes down as the proof is checked', // prettier-ignore
    lead: 'press',
    tracks: [
      { mover: 'witness.pick', action: 'slide', keys: there([[0, -0.25], [0.4, -0.22], [0.8, -0.17], [1.8, 0.25]]) }, // prettier-ignore
      { mover: 'screen.screen', action: 'type', keys: there([[0, 0], [2.4, 1]]) }, // prettier-ignore
      { mover: 'kernel.ram', action: 'press', keys: there([[1.8, 0], [2.3, -0.18]]) }, // prettier-ignore
      { mover: 'kernel.seal', action: 'print', keys: there([[2.2, 0], [2.4, 1]]) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
