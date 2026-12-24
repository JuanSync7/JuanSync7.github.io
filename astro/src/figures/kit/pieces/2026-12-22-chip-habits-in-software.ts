import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** Chip habits: most help, a few lie (post, 18 October 2026): the habits an ASIC designer brings to software.
 *  He still draws the block diagram first, boxes and the wires between them; he declares every port before the
 *  logic; the standard lives in a shared lint deck that runs on every block; and the habit that lied was time,
 *  exact in a simulator's waveform (it stands still here: it is a lesson, not a step).
 *
 *  Beats, in the post's order:
 *  1. the block diagram's wires are connected box to box, before any code;
 *  2. the gauge drops over the boxes to check they are drawn clear (the one working part): if you can't draw it,
 *     you don't understand it;
 *  3. the board's ports are traced, chip to chip, the interface you can see without running anything;
 *  4. the lint deck reads a card, the rule held one level up.
 *  Then, as in the world: the gauge lifts off when its check is done, the reader feeds its next card, the board's
 *  light goes off and the board is wiped for the next design.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** Four beats from 0.7 to 2.6 s, one after another, each held, then put away by its own action; all at rest from 6.6 s until the loop joins. */
const CYCLE = 8;

const spec: Spec = {
  id: '2026-12-22-chip-habits-in-software',
  day: '2026-12-22',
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
    says: 'the block diagram’s wires are connected box to box, the gauge checks its boxes are drawn clear, the board’s ports are traced and the lint deck reads a card', // prettier-ignore
    lead: 'connect',
    tracks: [
      { mover: 'diagram.links', action: 'connect', keys: thenBack([[0.7, 0], [1.35, 1]], 6.2, 0.4) }, // prettier-ignore
      { mover: 'diagram.gauge', action: 'press', keys: thenBack([[1.15, 0], [1.8, -0.4]], 3.2, 0.7) }, // prettier-ignore
      { mover: 'board.traces', action: 'trace', keys: thenBack([[1.6, 0], [2.2, 1]], 5.4, 0.4) }, // prettier-ignore
      { mover: 'reader.card', action: 'slide', keys: thenBack([[2.0, 0], [2.6, 0.26]], 4.6, 0.5) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
