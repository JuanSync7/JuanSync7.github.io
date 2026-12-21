import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** How inference chips are built (article, 12 June 2026): the bottleneck in inference is not arithmetic but moving
 *  the weights from memory to the arithmetic units for every token, the memory wall. A GPU's cores sit idle
 *  waiting for data; an inference ASIC keeps its weights next to a systolic array of multiply cells. A block of
 *  weights (the one working part) rides the belt from the memory store toward the chip, past the GPUs, while
 *  the systolic array slides out of its chassis to take it.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The story is told in the cycle's first half and rewound in its second, so the loop has no seam. */
const CYCLE = 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);
const OUT = there([[0, 0.04], [0.8, 0.12], [2.3, 0.18]]); // prettier-ignore

const spec: Spec = {
  id: '2026-12-21-how-inference-chips-are-built',
  day: '2026-12-21',
  source: 'article: inference is bound by the memory wall, weights carried from memory for every token, so inference chips are built to keep them on the die, beside a systolic array', // prettier-ignore
  concepts: [
    { concept: 'the memory wall', why: 'every decode token loads the entire model’s weights from HBM into the compute cores; you are memory-bound', parts: ['memory', 'belt', 'weights'] }, // prettier-ignore
    { concept: 'the systolic array', why: 'a grid of multiply cells the data flows through, one cell per clock, with the weights kept on chip', parts: ['bench', 'array'] }, // prettier-ignore
    { concept: 'the GPU', why: 'a GPU was built for graphics and training; for one decode token its tensor cores sit more than 98% idle', parts: ['gpu'] }, // prettier-ignore
  ],
  floor: 2.3,
  parts: [
    { id: 'memory', part: 'drawer-store', at: [0.3, 1.85], means: 'the memory the weights live in, far from compute' },
    { id: 'bench', part: 'table', at: [1.7, 0.45], params: { w: 0.9, d: 0.7, h: 0.8 }, means: 'the bench the chip is brought up on' }, // prettier-ignore
    { id: 'array', part: 'npu-chassis', at: [1.75, 0.42], yaw: 90, on: 'bench.top', means: 'the systolic array, weights beside the multiply cells' }, // prettier-ignore
    { id: 'belt', part: 'conveyor', at: [1.15, 1.2], means: 'the path every weight byte travels from memory' },
    { id: 'weights', part: 'cube', at: [0.35, 1.2], on: 'belt.belt', carried: true, means: 'a block of weights, moved for every token' }, // prettier-ignore
    { id: 'gpu', part: 'blade-rack', at: [0.5, 0.4], means: 'the GPUs, their cores waiting for data' },
  ],
  hot: 'weights.body',
  signature: { part: 'array', noun: 'systolic array' },
  motion: {
    cycle: CYCLE,
    says: 'a block of weights rides from memory toward the chip as it must for every token, while the systolic array slides out of its chassis to take them', // prettier-ignore
    lead: 'run',
    tracks: [
      {
        mover: 'weights',
        action: 'travel',
        channel: 'moveX',
        keys: there([
          [0.3, 0],
          [2.6, 1.5],
        ]),
      },
      {
        mover: 'belt.slats',
        action: 'run',
        keys: there([
          [0.3, 0],
          [2.6, 0.24],
        ]),
      },
      { mover: 'array.unit', action: 'slide', keys: OUT },
      { mover: 'array.die', action: 'slide', keys: OUT },
    ],
  },
};

export default composed(spec);
