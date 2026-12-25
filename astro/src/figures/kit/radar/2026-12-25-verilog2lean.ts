import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** verilog2lean (radar, 25 December 2026): a tool that turns a Verilog design into a model a proof checker can
 *  judge. A blackboard in a lecture room holds one square for every case. The squares are ticked row by row, and
 *  the one case that breaks the claim gets the orange card, swung up over the board. The circuit under judgement
 *  lies on a table beside it, and a stamp press stands for the checker that replays the broken run and seals it.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

const CYCLE = 8;
const row = (from: number, at: number) =>
  thenBack(
    [
      [0, 0],
      [from, 0],
      [from + 0.6, 1],
    ],
    at,
    0.4,
  );

const spec: Spec = {
  id: '2026-12-25-verilog2lean',
  day: '2026-12-25',
  source: 'repo: verilog2lean, which turns a circuit into a model and asks for a proof over every input, or shows the one run that breaks the claim', // prettier-ignore
  concepts: [
    { concept: 'every case', why: 'a claim has to hold for every input, not for the ones a test happened to try', parts: ['board'] }, // prettier-ignore
    { concept: 'the circuit', why: 'the design written in Verilog is what the claim is about', parts: ['circuit'] },
    { concept: 'the checker', why: 'a small checker replays the broken run before anyone takes it as fact', parts: ['checker'] }, // prettier-ignore
  ],
  floor: 2,
  parts: [
    { id: 'board', part: 'proof-board', at: [1.05, 0.4], means: 'the claim on the board, one square for every case' },
    { id: 'desk', part: 'table', role: 'host', at: [0.44, 1.5], params: { w: 0.76, d: 0.7, h: 0.8 }, means: 'the table the design lies on' }, // prettier-ignore
    { id: 'circuit', part: 'circuit-board', at: [0.44, 1.5], on: 'desk.top', means: 'the design under judgement' },
    { id: 'checker', part: 'stamp-press', at: [1.62, 1.45], means: 'the checker that replays the broken run and seals it' }, // prettier-ignore
  ],
  hot: 'board.flag',
  signature: { part: 'board', noun: 'proof' },
  motion: {
    cycle: CYCLE,
    says: 'the cases are ticked a row at a time, the card swings up over the one that breaks the claim, and the checker stamps the broken run',
    lead: 'tick',
    tracks: [
      { mover: 'board.row-1', action: 'tick', keys: row(0.2, 6.6) },
      {
        mover: 'board.flag',
        action: 'swing',
        keys: thenBack(
          [
            [0, 0],
            [0.55, 0],
            [2.3, 3.1],
          ],
          5.6,
          0.9,
        ),
      },
      { mover: 'board.row-2', action: 'tick', keys: row(1.2, 6.6) },
      { mover: 'board.row-3', action: 'tick', keys: row(1.8, 6.6) },
      { mover: 'board.row-4', action: 'tick', keys: row(2.4, 6.6) },
      {
        mover: 'checker.ram',
        action: 'press',
        keys: thenBack(
          [
            [0, 0],
            [3.2, 0],
            [3.6, -0.18],
          ],
          4.0,
          0.4,
        ),
      },
      {
        mover: 'checker.seal',
        action: 'print',
        keys: thenBack(
          [
            [0, 0],
            [3.5, 0],
            [3.8, 1],
          ],
          6.6,
          0.4,
        ),
      },
    ],
  },
};

export default composed(spec);
