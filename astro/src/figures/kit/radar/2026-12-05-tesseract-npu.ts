import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** Tesseract (radar, 5 December 2026): an open NPU for language models, a SystemVerilog design of four
 *  matrix units and a small RISC-V core, run on an FPGA card. Its answers are judged by one C simulator,
 *  which the CPU path of llama.cpp checks in turn, like a calibration chain: a workshop scale against a
 *  better one, up to the national standard. The NPU is the signature, a chassis of four matrix-unit sleds, one
 *  drawn out; the control core sits on the bench beside it, the chain of meters ends in the simulator at the
 *  back, and the CPU tower stands at the side.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The story is told in the cycle's first half and rewound in its second, so the loop has no seam. */
const CYCLE = 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);

const spec: Spec = {
  id: '2026-12-05-tesseract-npu',
  day: '2026-12-05',
  source: 'repo: Tesseract, an open NPU on an FPGA card for running language models, every layer of it checked bit for bit against one C simulator', // prettier-ignore
  concepts: [
    { concept: 'the NPU', why: 'an open NPU for language models, loaded on an FPGA card', parts: ['npu'] },
    { concept: 'control core', why: 'a small RISC-V core runs the firmware and hands each unit its work', parts: ['core'] }, // prettier-ignore
    { concept: 'CPU baseline', why: 'the CPU path of llama.cpp checks the simulator', parts: ['way', 'cpu', 'tensor'] },
    { concept: 'calibration chain', why: 'each stage is checked against a better one, up to the simulator', parts: ['workshop', 'better', 'simulator'] }, // prettier-ignore
  ],
  floor: 2.4,
  parts: [
    {
      id: 'shelf',
      part: 'workbench',
      at: [1.2, 0.45],
      role: 'host',
      means: 'the calibration bench the chain stands on',
    },
    { id: 'workshop', part: 'analogue-meter', at: [0.6, 0.45], on: 'shelf.top', means: 'the workshop scale: the card’s own reading' }, // prettier-ignore
    { id: 'better', part: 'analogue-meter', at: [1.1, 0.45], on: 'shelf.top', means: 'the better scale it is checked against' }, // prettier-ignore
    { id: 'bench', part: 'table', at: [1.45, 1.5], params: { w: 1.5, d: 0.7 }, role: 'host', means: 'the bench the card is tried on' }, // prettier-ignore
    { id: 'simulator', part: 'reference-standard', at: [1.7, 0.45], on: 'shelf.top', means: 'the C simulator, the national standard every layer must agree with' }, // prettier-ignore
    { id: 'cpu', part: 'workstation-tower', at: [0.3, 1.25], means: 'the CPU that runs the same model through llama.cpp' }, // prettier-ignore
    { id: 'way', part: 'lane', at: [1.0, 2.2], params: { length: 1.2, width: 0.3 }, means: 'the way a layer’s output is carried across' }, // prettier-ignore
    { id: 'tensor', part: 'parcel', at: [0.55, 2.2], on: 'way.top', carried: true, means: 'a layer’s output carried from the CPU to the card to compare' }, // prettier-ignore
    { id: 'npu', part: 'npu-chassis', at: [1.0, 1.5], on: 'bench.top', means: 'the NPU: four matrix units in a chassis, one drawn out' }, // prettier-ignore
    { id: 'core', part: 'circuit-board', at: [1.8, 1.5], on: 'bench.top', means: 'the RISC-V control core and its firmware' }, // prettier-ignore
  ],
  hot: 'core.traces',
  signature: { part: 'npu', noun: 'NPU' },
  motion: {
    cycle: CYCLE,
    says: 'the control core lights its traces, a matrix unit is drawn out of the NPU, a layer’s result is carried across to compare, and the meters of the calibration chain settle on the simulator’s reading', // prettier-ignore
    lead: 'trace',
    tracks: [
      { mover: 'npu.unit', action: 'slide', keys: there([[0, 0], [0.4, 0.04], [2.2, 0.18]]) }, // prettier-ignore
      { mover: 'npu.die', action: 'slide', keys: there([[0, 0], [0.4, 0.04], [2.2, 0.18]]) }, // prettier-ignore
      { mover: 'tensor', action: 'travel', channel: 'moveX', keys: there([[0.4, 0], [2.4, 0.9]]) }, // prettier-ignore
      { mover: 'workshop.needle', action: 'swing', keys: there([[0, 0], [0.8, -0.3], [2.6, -0.8]]) }, // prettier-ignore
      { mover: 'better.needle', action: 'swing', keys: there([[0, 0], [0.8, -0.2], [2.6, -0.8]]) }, // prettier-ignore
      { mover: 'core.traces', action: 'trace', keys: there([[0.1, 0], [0.7, 1]]) }, // prettier-ignore
      { mover: 'simulator.readout', action: 'type', keys: there([[1.4, 0], [2.6, 1]]) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
