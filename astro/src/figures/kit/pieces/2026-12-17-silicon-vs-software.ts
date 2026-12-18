import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** Software's loop, silicon's checker (post, 17 December 2026): a speedrunner practises one jump with save
 *  states, then does one real run with no saves, and a moderator who did not run it decides whether it counts.
 *  Chip design has all three: verification is the practice, tape-out the one run, sign-off the moderator. The
 *  runner's console has a memory card of save states pushed home; the verification terminal types its runs;
 *  the chip is set down in its socket and the lid shut for the one real run; and at a desk of its own, apart from
 *  the bench, the stamp comes down and leaves the sign-off seal (the seal is the one working part).
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The story is told in the cycle's first half and rewound in its second, so the loop has no seam. */
const CYCLE = 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);

const spec: Spec = {
  id: '2026-12-17-silicon-vs-software',
  day: '2026-12-17',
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
    says: 'the save state is loaded and the runs are typed out, the chip is set in its socket and shut in for the one real run, and the stamp of someone else comes down and leaves its seal', // prettier-ignore
    lead: 'press',
    tracks: [
      { mover: 'console.card', action: 'slide', keys: there([[0.9, 0.06], [1.5, 0]]) }, // prettier-ignore
      { mover: 'checks.output', action: 'type', keys: there([[0.7, 0], [2.3, 1]]) }, // prettier-ignore
      { mover: 'silicon.chip', action: 'lift', keys: there([[0.8, 0.08], [1.3, 0]]) }, // prettier-ignore
      { mover: 'silicon.lid', action: 'open', keys: there([[0, -1.9], [1.2, -1.9], [2.2, 0]]) }, // prettier-ignore
      { mover: 'stamp.ram', action: 'press', keys: there([[0.3, 0], [0.6, -0.18], [1.4, -0.18], [1.9, 0]]) }, // prettier-ignore
      { mover: 'stamp.seal', action: 'print', keys: there([[0.55, 0], [1.6, 1]]) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
