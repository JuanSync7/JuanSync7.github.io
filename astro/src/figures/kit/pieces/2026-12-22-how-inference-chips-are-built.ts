import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** How inference chips are built (article, 12 June 2026): the bottleneck in inference is not arithmetic but moving
 *  the weights from memory to the arithmetic units for every token, the memory wall. A GPU's cores sit idle
 *  waiting for data; an inference ASIC keeps its weights next to a systolic array of multiply cells. The memory
 *  stands far from the compute at the end of the belt every weight byte must cross; a block of weights already
 *  waits on the belt, and the chip on its bench keeps its own beside the array.
 *
 *  Beats, in the article's order:
 *  1. the memory's drawer slides out to fetch the weights for this token;
 *  2. the block of weights is lifted out of it (the one working part), the fetch every decode token pays.
 *  Then, as in the world: the weights are filed back and the drawer shuts, and the loop itself is the next
 *  token, which fetches them all over again. The chip side does not move: that is its point.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** Two beats over 8 s, held, then put away by their own action; all at rest from 6.4 s until the loop joins. */
const CYCLE = 8;
const FETCH = [[0.15, 0], [1.2, 0.55]] as const; // prettier-ignore

const spec: Spec = {
  id: '2026-12-22-how-inference-chips-are-built',
  day: '2026-12-22',
  source: 'article: inference is bound by the memory wall, weights carried from memory for every token, so inference chips are built to keep them on the die, beside a systolic array', // prettier-ignore
  concepts: [
    { concept: 'the memory wall', why: 'every decode token loads the entire model’s weights from HBM into the compute cores; you are memory-bound', parts: ['memory', 'belt', 'weights'] }, // prettier-ignore
    { concept: 'the systolic array', why: 'a grid of multiply cells the data flows through, one cell per clock, with the weights kept on chip', parts: ['bench', 'array'] }, // prettier-ignore
    { concept: 'the GPU', why: 'a GPU was built for graphics and training; for one decode token its tensor cores sit more than 98% idle', parts: ['gpu'] }, // prettier-ignore
  ],
  floor: 2.3,
  parts: [
    {
      id: 'memory',
      part: 'filing-cabinet',
      at: [0.45, 1.77],
      means: 'the memory the weights live in, far from compute',
    },
    { id: 'bench', part: 'table', at: [1.7, 0.45], params: { w: 0.9, d: 0.7, h: 0.8 }, means: 'the bench the chip is brought up on' }, // prettier-ignore
    { id: 'array', part: 'npu-chassis', at: [1.75, 0.42], yaw: 90, on: 'bench.top', means: 'the systolic array, weights beside the multiply cells' }, // prettier-ignore
    { id: 'belt', part: 'conveyor', at: [1.15, 1.2], means: 'the path every weight byte travels from memory' },
    { id: 'weights', part: 'cube', at: [1.25, 1.2], on: 'belt.belt', means: 'a block of weights on its way, as one is for every token' }, // prettier-ignore
    { id: 'gpu', part: 'blade-rack', at: [0.5, 0.4], means: 'the GPUs, their cores waiting for data' },
  ],
  hot: 'memory.sheet',
  signature: { part: 'array', noun: 'systolic array' },
  motion: {
    cycle: CYCLE,
    says: 'the memory’s drawer slides out and the weights are lifted out of it, as they must be for every token, while the chip that keeps its weights beside the array stands still', // prettier-ignore
    lead: 'slide',
    tracks: [
      { mover: 'memory.drawer', action: 'slide', keys: thenBack(FETCH, 5.6, 0.8) },
      { mover: 'memory.sheet', action: 'slide', keys: thenBack(FETCH, 5.6, 0.8) },
      { mover: 'memory.sheet', action: 'lift', channel: 'moveY', keys: thenBack([[1.0, 0], [2.6, 0.42]], 4.6, 0.8) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
