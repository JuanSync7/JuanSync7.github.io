import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** Chip habits: most help, a few lie (post, 18 October 2026): the habits an ASIC designer brings to software.
 *  He still draws the block diagram first, boxes and the wires between them; he declares every port before the
 *  logic; the standard lives in a shared lint deck that runs on every block; and the habit that lied was time,
 *  exact in a simulator's waveform and nowhere else. The gauge checking the diagram's boxes is the one working
 *  part, while its wires are drawn in, the board's ports traced and the deck read card by card.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The story is told in the cycle's first half and rewound in its second, so the loop has no seam. */
const CYCLE = 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);

const spec: Spec = {
  id: '2026-12-21-chip-habits-in-software',
  day: '2026-12-21',
  source: 'post: an ASIC designer still draws the block diagram, boxes and wires, before any code; ports first, state in its own corner, the rules in a lint deck, and time that is exact only in a simulator', // prettier-ignore
  concepts: [
    { concept: 'boxes and wires first', why: 'before any code, I draw boxes and the wires between them, and pick the design that is easier to draw', parts: ['diagram'] }, // prettier-ignore
    { concept: 'ports first', why: 'a module declares every input and output, with its width, before a line of logic', parts: ['bench', 'board'] }, // prettier-ignore
    { concept: 'the lint deck', why: 'the standard lives one level up, in a shared lint deck that runs on every block', parts: ['reader'] }, // prettier-ignore
    { concept: 'state in its own corner', why: 'the bugs live in the flip-flops, so state is kept in its own block where you can watch it', parts: ['state'] }, // prettier-ignore
    { concept: 'time lies', why: 'in a simulator’s waveform time is exact; on a busy farm a sleep is a test that passes on a quiet day', parts: ['waveform'] }, // prettier-ignore
  ],
  floor: 2.2,
  parts: [
    { id: 'diagram', part: 'diagram-board', at: [0.3, 0.65], means: 'the block diagram, boxes and wires, drawn first' },
    { id: 'waveform', part: 'witness-board', at: [0.3, 1.65], means: 'the simulator’s waveform, where time is exact' },
    { id: 'bench', part: 'table', at: [1.55, 0.75], params: { w: 1.1, d: 0.8, h: 0.85 }, means: 'the bench the board is brought up on' }, // prettier-ignore
    { id: 'board', part: 'circuit-board', at: [1.2, 1.0], on: 'bench.top', means: 'the board whose ports are declared before its logic' }, // prettier-ignore
    { id: 'reader', part: 'card-reader', at: [1.75, 0.8], on: 'bench.top', means: 'the lint deck, read card by card on every block' }, // prettier-ignore
    { id: 'state', part: 'drawer-store', at: [1.8, 1.8], means: 'the state, kept in its own corner' },
  ],
  hot: 'diagram.gauge',
  signature: { part: 'diagram', noun: 'diagram' },
  motion: {
    cycle: CYCLE,
    says: 'the block diagram’s wires are connected box to box while the gauge checks its boxes, the board’s ports are traced and the lint deck reads a card', // prettier-ignore
    lead: 'connect',
    tracks: [
      {
        mover: 'diagram.links',
        action: 'connect',
        keys: there([
          [0.1, 0],
          [2.4, 1],
        ]),
      },
      { mover: 'diagram.gauge', action: 'press', keys: there([[0.2, 0], [0.8, -0.12], [2.3, -0.38]]) }, // prettier-ignore
      {
        mover: 'board.traces',
        action: 'trace',
        keys: there([
          [0.6, 0],
          [2.6, 1],
        ]),
      },
      {
        mover: 'reader.card',
        action: 'slide',
        keys: there([
          [0.6, 0],
          [2.4, 0.26],
        ]),
      },
      {
        mover: 'waveform.pick',
        action: 'slide',
        keys: there([
          [0.9, 0],
          [2.4, 0.2],
        ]),
      },
    ],
  },
};

export default composed(spec);
