import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** Software's loop, silicon's checker (post, 17 December 2026): a speedrunner practises one jump with save
 *  states, then does one real run with no saves, and a moderator who did not run it decides whether it counts.
 *  Chip design has all three: verification is the practice, tape-out the one run, sign-off the moderator.
 *
 *  Beats, in the post's order: the save state is loaded (the memory card pushed home in the console); the
 *  verification runs are typed out and ticked; the chip is set in its socket and the lid shut on it for the one
 *  real run; only then does the stamp of someone who did not run it come down and leave its seal (the hot piece).
 *  The loop starts at the sign-off: the practice and the run are the last seconds of the cycle before (6.4 to
 *  9.4 s), so the scene rests with the chip shut in and the stamp comes down at once (0.1 s), its seal partly
 *  printed by 0.8 s. Back by real actions, in the order a bench is cleared: the stamp lifts, the lid opens and the
 *  chip is lifted out, the screen clears, the memory card is pulled, and the signed card is taken away (the seal
 *  clears at once, 3.6 s).
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

const CYCLE = 10;

const spec: Spec = {
  id: '2026-12-22-silicon-vs-software',
  day: '2026-12-22',
  source: 'post: a speedrunner practises with save states, does one real run, and someone else judges it; chip design has verification, tape-out and sign-off, and agents graded their own work', // prettier-ignore
  concepts: [
    { concept: 'practice with save states', why: 'a runner loads a save state before one hard jump again and again until it is boring', parts: ['console'] }, // prettier-ignore
    { concept: 'verification', why: 'test inputs by the million are thrown at the design while a mistake costs only a rerun', parts: ['checks'] }, // prettier-ignore
    { concept: 'tape-out', why: 'the one real run: once the design goes off to be made its logic is fixed in silicon', parts: ['silicon'] }, // prettier-ignore
    { concept: 'sign-off', why: 'the person who built a block is not the one who decides it is done', parts: ['stamp', 'moderator'] }, // prettier-ignore
  ],
  floor: 2.0,
  parts: [
    { id: 'bench', part: 'table', at: [0.98, 0.4], params: { w: 1.5, d: 0.65, h: 0.95 }, role: 'host', means: 'the verification bench' }, // prettier-ignore
    { id: 'silicon', part: 'test-socket', at: [0.62, 0.4], on: 'bench.top', means: 'the chip in its socket for the one real run' }, // prettier-ignore
    { id: 'checks', part: 'check-terminal', at: [1.4, 0.4], on: 'bench.top', means: 'the verification runs, typed out with their verdict' }, // prettier-ignore
    { id: 'console', part: 'game-console', at: [0.4, 1.4], means: 'the speedrunner’s console and its save states' }, // prettier-ignore
    { id: 'desk', part: 'table', at: [1.58, 1.4], params: { w: 0.5, d: 0.6, h: 0.9 }, role: 'host', means: 'the moderator’s desk, apart from the bench' }, // prettier-ignore
    { id: 'stamp', part: 'stamp-press', at: [1.58, 1.4], on: 'desk.top', means: 'the sign-off stamp of someone who did not do the run' }, // prettier-ignore
    { id: 'moderator', part: 'office-chair', at: [1.0, 1.62], means: 'the moderator’s seat: someone other than the runner' }, // prettier-ignore
  ],
  hot: 'stamp.seal',
  signature: { part: 'console', noun: 'speedrunner' },
  motion: {
    cycle: CYCLE,
    says: 'the save state is loaded and the verification runs are typed out and ticked, then the chip is set in its socket and shut in for the one real run, and only then does the stamp of someone else come down and leave its seal', // prettier-ignore
    lead: 'press',
    tracks: [
      { mover: 'console.card', action: 'slide', keys: [[0, 0], [2.2, 0], [2.5, 0.06], [6.4, 0.06], [6.8, 0]] }, // prettier-ignore
      { mover: 'checks.output', action: 'type', keys: [[0, 1], [1.9, 1], [2.2, 0], [6.9, 0], [7.8, 1]] }, // prettier-ignore
      { mover: 'checks.verdict', action: 'tick', keys: [[0, 1], [1.9, 1], [2.2, 0], [7.8, 0], [8.2, 1]] }, // prettier-ignore
      { mover: 'silicon.chip', action: 'lift', keys: [[0, 0], [1.6, 0], [1.9, 0.08], [8.3, 0.08], [8.7, 0]] }, // prettier-ignore
      { mover: 'silicon.lid', action: 'open', keys: [[0, 0], [1.1, 0], [1.6, -1.9], [8.8, -1.9], [9.4, 0]] }, // prettier-ignore
      { mover: 'stamp.ram', action: 'press', keys: thenBack([[0.1, 0], [0.35, -0.18]], 0.9, 0.4) }, // prettier-ignore
      { mover: 'stamp.seal', action: 'print', keys: thenBack([[0.25, 0], [1.1, 1]], 3.6, 0.4) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
