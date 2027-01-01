import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** croncierge (radar, 30 December 2026): an agent ends its turn and sits still, and a server that stays running
 *  wakes it when its clock comes due, with the note it left itself. In a recording studio the tape keeps rolling
 *  and the player's chair stands empty. The clock's beater falls into the gong with the orange note tied to it,
 *  the gong sways, and the beater is drawn back.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

const TURN = 2 * Math.PI;
const REEL: [number, number][] = [[0, 0], [8, TURN]]; // prettier-ignore
const FALL = thenBack(
  [
    [0, 0],
    [0.7, 0],
    [1.7, 0.25],
    [2.5, 0.85],
    [3.2, 0.55],
  ],
  6,
  1.2,
);
const SWAY: [number, number][] = [[0, 0], [2.5, 0], [3.1, 0.18], [3.9, -0.1], [4.7, 0.05], [5.5, 0], [8, 0]]; // prettier-ignore

const spec: Spec = {
  id: '2026-12-30-croncierge',
  day: '2026-12-30',
  source:
    'repo: croncierge, which keeps what each agent waits for and strikes the gong, so to speak, when its clock comes due',
  concepts: [
    { concept: 'the clock coming due', why: 'it is what wakes an agent, with the note the agent left for itself', parts: ['gong'] }, // prettier-ignore
    { concept: 'the running server', why: 'it stays on and keeps the record while nothing else is happening', parts: ['tape'] }, // prettier-ignore
    { concept: 'the idle agent', why: 'it has ended its turn and sits still until an event starts the next', parts: ['chair'] }, // prettier-ignore
  ],
  floor: 2.15,
  parts: [
    { id: 'gong', part: 'cue-gong', at: [0.8, 0.63], means: 'the clock that comes due: it strikes, and the note goes with the stroke' }, // prettier-ignore
    { id: 'tape', part: 'tape-recorder', at: [0.3, 1.75], means: 'the server, running all the while' },
    { id: 'chair', part: 'office-chair', at: [1.85, 0.35], yaw: 270, means: 'the seat of the agent that ended its turn' }, // prettier-ignore
  ],
  hot: 'gong.note',
  signature: { part: 'gong', noun: 'gong' },
  motion: {
    cycle: 8,
    says: 'the tape rolls and the clock runs, then the beater falls with the note and strikes, the gong sways on its cords, and the beater is drawn back',
    lead: 'swing',
    tracks: [
      { mover: 'tape.reel-a', action: 'spin', keys: REEL },
      { mover: 'tape.tape-a', action: 'spin', keys: REEL },
      { mover: 'tape.reel-b', action: 'spin', keys: REEL },
      { mover: 'tape.tape-b', action: 'spin', keys: REEL },
      { mover: 'gong.hand', action: 'spin', keys: REEL },
      { mover: 'gong.beater', action: 'swing', keys: FALL },
      { mover: 'gong.note', action: 'swing', keys: FALL },
      { mover: 'gong.gong', action: 'swing', keys: SWAY },
    ],
  },
};

export default composed(spec);
