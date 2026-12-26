import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** Hölder-budget kernels (radar, 26 December 2026): GPU code that keeps every sum inside a budget so a language
 *  model returns the same bits however its requests are batched. A grain bin stands in a farmyard. Its window
 *  shows the running total, which rises a load at a time and stops short of the line at the brim, with the orange
 *  marker riding it. The gate under the spout then lets it drain back. A skip wagon with the next load waits behind, and a fence
 *  marks where what was tested ends.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

const LOADS: [number, number][] = [[0, 0.3], [0.5, 0.3], [1.1, 0.52], [1.6, 0.52], [2.2, 0.73], [2.9, 0.73], [3.5, 0.95]]; // prettier-ignore
const GRAIN = thenBack(LOADS, 5.6, 1.8);

const spec: Spec = {
  id: '2026-12-26-hoelder-budget-kernels',
  day: '2026-12-26',
  source: 'repo: hoelder-budget-kernels, which keeps every running sum under a budget so a model gives the same bits in any batch', // prettier-ignore
  concepts: [
    { concept: 'every sum', why: 'no running total may pass the line where additions start to round', parts: ['bin'] }, // prettier-ignore
    { concept: 'the batch', why: 'a request is added up beside whatever else arrived with it', parts: ['load'] }, // prettier-ignore
    { concept: 'the tested limit', why: 'the bits are shown to hold only for the cards and the model tested', parts: ['fence'] }, // prettier-ignore
  ],
  floor: 2.4,
  parts: [
    { id: 'fence', part: 'boundary-fence', at: [0.08, 1.2], params: { length: 1.8 }, means: 'where the tested cards and model end' }, // prettier-ignore
    { id: 'load', part: 'tipping-skip', at: [1.58, 0.46], yaw: 90, means: 'the next load, waiting to be added up beside whatever else arrived' }, // prettier-ignore
    { id: 'bin', part: 'grain-bin', at: [1.35, 1.46], means: 'the running sum, filled a load at a time and held under its brim' }, // prettier-ignore
  ],
  hot: 'bin.mark',
  signature: { part: 'bin', noun: 'sum' },
  motion: {
    cycle: 9,
    says: 'the sum rises a load at a time and stops short of the brim line, then the gate draws out, the level drains back and the gate shuts',
    lead: 'fill',
    tracks: [
      { mover: 'bin.level', action: 'fill', keys: GRAIN },
      { mover: 'bin.mark', action: 'fill', keys: GRAIN.map(([t, v]): [number, number] => [t, v * 0.9]) },
      { mover: 'bin.gate', action: 'slide', keys: thenBack([[0, 0], [5.0, 0], [5.5, 0.24]], 7.6, 0.5) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
