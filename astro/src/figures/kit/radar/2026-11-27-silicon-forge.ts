import { composed } from '../hiddencompose';
import type { Spec } from '../hidden-parts/index.ts';

/** SiliconForge (radar, 27 November 2026): an open chip design toolkit where a model proposes RTL and the
 *  tools decide. Every stage is a gate with a tool's verdict (formal proof, an equivalence check, place and
 *  route), a missing number is never a pass, and every result carries a stamp that says whether a real tool
 *  or a stand-in produced it. The bench has the spec on its lectern, the model's board, the verdict
 *  terminal, the equivalence reference and the chip on its socket; the working piece is the stamp press
 *  bringing its stamp down on the result.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

const spec: Spec = {
  id: '2026-11-27-silicon-forge',
  day: '2026-11-27',
  source: 'repo: SiliconForge, an open chip design toolkit where a model proposes RTL and formal proof, equivalence checking and layout decide, every result carrying a stamp of the tool that produced it', // prettier-ignore
  concepts: [
    {
      concept: 'model proposal',
      why: 'a language model proposes RTL from a short spec',
      parts: ['spec', 'model', 'gpu'],
    },
    { concept: 'tool verdicts', why: 'formal proof, equivalence checking and layout decide, not the model', parts: ['formal', 'equivalence', 'silicon'] }, // prettier-ignore
    { concept: 'gated flow', why: 'a design moves through the gates one stage at a time', parts: ['lane', 'design'] },
    { concept: 'evidence stamp', why: 'every result says whether a real tool or a stand-in produced it', parts: ['press'] }, // prettier-ignore
    { concept: 'results table', why: 'every number names its source file, null results included', parts: ['results'] },
  ],
  floor: 2.2,
  parts: [
    { id: 'spec', part: 'lectern', at: [0.35, 0.5], means: 'the short spec the model proposes RTL from' },
    { id: 'gpu', part: 'workstation-tower', at: [1.06, 0.26], means: 'the local GPU box a model can run on' },
    { id: 'results-desk', part: 'table', at: [1.78, 0.5], params: { w: 0.75, d: 0.7, h: 0.95 }, role: 'host', means: 'the desk the results table lies on' }, // prettier-ignore
    { id: 'results', part: 'ledger-book', at: [1.78, 0.5], on: 'results-desk.top', means: 'the results table, every number with its source' }, // prettier-ignore
    { id: 'bench', part: 'table', at: [1.1, 1.45], params: { w: 2.1, d: 0.65 }, role: 'host', means: 'the bench the flow’s gates stand on' }, // prettier-ignore
    { id: 'model', part: 'heatsink-module', at: [0.28, 1.45], on: 'bench.top', means: 'the model that proposes the RTL' }, // prettier-ignore
    { id: 'formal', part: 'check-terminal', at: [0.74, 1.45], on: 'bench.top', means: 'the formal proof’s verdict' },
    { id: 'equivalence', part: 'reference-standard', at: [1.18, 1.45], on: 'bench.top', means: 'the equivalence check of gates against RTL' }, // prettier-ignore
    { id: 'silicon', part: 'test-socket', at: [1.55, 1.45], on: 'bench.top', means: 'the chip the layout becomes' },
    { id: 'press', part: 'stamp-press', at: [1.9, 1.45], on: 'bench.top', means: 'the press that stamps each result with the tool that made it' }, // prettier-ignore
    { id: 'lane', part: 'lane', at: [1.1, 2.0], params: { length: 1.8, width: 0.3 }, means: 'the flow from stage to stage' }, // prettier-ignore
    { id: 'design', part: 'parcel', at: [0.45, 2.0], on: 'lane.top', carried: true, means: 'the design moving through the gates' }, // prettier-ignore
  ],
  hot: 'press.ram',
  signature: { part: 'press', noun: 'stamp' },
  motion: {
    cycle: 5,
    says: 'the stamp comes down on the result card of the tool that ran, while the design moves on to the next gate and the verdict is written', // prettier-ignore
    tracks: [
      { mover: 'press.ram', channel: 'moveY', keys: [[0, 0], [0.4, -0.08], [2.2, -0.18], [3.8, -0.18], [4.6, 0]] }, // prettier-ignore
      { mover: 'design', channel: 'moveX', keys: [[0.4, 0], [2.4, 0.8]], shown: [0, 4.6] }, // prettier-ignore
      { mover: 'formal.verdict', channel: 'reveal', keys: [[1.2, 0], [2.2, 1], [4, 1], [4.6, 0]] }, // prettier-ignore
    ],
  },
};

export default composed(spec);
