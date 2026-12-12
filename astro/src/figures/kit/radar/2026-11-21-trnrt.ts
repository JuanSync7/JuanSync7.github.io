import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** trnrt (radar, 21 November 2026): an inference engine that serves one 320B model on one AWS Trainium box,
 *  and proves each new build still matches a recorded one. A router takes the request and keeps each session
 *  on the engine that already holds its prompt prefix, in a cache cabinet; the decode runs on the Trainium
 *  tray, sixteen chips on a service trolley, where one fused kernel is the working piece; and the check
 *  desk compares the new build's output with the golden recording and shows a tick.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The story is told in the cycle's first half and rewound in its second, so the loop has no seam. */
const CYCLE = 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);

const spec: Spec = {
  id: '2026-11-21-trnrt',
  day: '2026-11-21',
  source: 'repo: trnrt, an inference engine that serves one 320B model on one AWS Trainium box and proves a new build still matches the recorded one', // prettier-ignore
  concepts: [
    { concept: 'request router', why: 'a small router takes the OpenAI-style request and keeps each session on one engine', parts: ['router'] }, // prettier-ignore
    { concept: 'Trainium box', why: 'one trn2 box with sixteen Trainium2 chips serves the whole model', parts: ['trainium'] }, // prettier-ignore
    { concept: 'prefix cache', why: 'earlier prompts are kept as pages so a repeated prefix is not computed again', parts: ['cache'] }, // prettier-ignore
    { concept: 'recorded build', why: 'recorded outputs of a known-good build are the reference every change is compared to', parts: ['golden'] }, // prettier-ignore
    { concept: 'equivalence check', why: 'the new build must match byte for byte before it counts as the same', parts: ['verdict'] }, // prettier-ignore
  ],
  floor: 2.6,
  parts: [
    { id: 'cache', part: 'filing-cabinet', at: [0.55, 0.5], means: 'the prefix cache of earlier prompts' },
    { id: 'router', part: 'gateway-appliance', at: [2.05, 0.5], means: 'the router that keeps a session on its engine' }, // prettier-ignore
    { id: 'trolley', part: 'trolley', at: [1.85, 1.65], role: 'host', means: 'the cart the Trainium tray stands on' }, // prettier-ignore
    { id: 'trainium', part: 'trainium-tray', at: [1.85, 1.65], on: 'trolley.top', means: 'the Trainium2 box: sixteen chips and the fused kernel' }, // prettier-ignore
    { id: 'desk', part: 'table', at: [0.65, 1.85], params: { w: 1.0, d: 0.7 }, role: 'host', means: 'where the build is checked' }, // prettier-ignore
    { id: 'golden', part: 'reference-standard', at: [0.38, 1.85], on: 'desk.top', means: 'the recorded outputs of the known-good build' }, // prettier-ignore
    { id: 'verdict', part: 'check-terminal', at: [0.9, 1.85], on: 'desk.top', means: 'the byte-for-byte comparison and its tick' }, // prettier-ignore
  ],
  hot: 'trainium.kernel',
  signature: { part: 'trainium', noun: 'Trainium' },
  motion: {
    cycle: CYCLE,
    says: 'the request reaches the cache, the fused kernel sweeps the Trainium chips row by row to decode it, and the check desk matches the new output to the recording', // prettier-ignore
    lead: 'tick',
    tracks: [
      { mover: 'trainium.kernel', action: 'lift', keys: there([[0, 0], [0.5, 0.045]]) }, // prettier-ignore
      { mover: 'trainium.kernel', action: 'slide', keys: there([[0.3, 0], [2.6, 0.62]]) }, // prettier-ignore
      { mover: 'cache.drawer', action: 'slide', keys: there([[0, 0], [0.4, 0.2], [2, 0.5]]) }, // prettier-ignore
      { mover: 'cache.sheet', action: 'slide', keys: there([[0, 0], [0.4, 0.2], [2, 0.5]]) }, // prettier-ignore
      { mover: 'verdict.output', action: 'type', keys: there([[0.3, 0], [1.6, 1]]) }, // prettier-ignore
      { mover: 'verdict.verdict', action: 'tick', keys: there([[1.9, 0], [2.6, 1]]) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
