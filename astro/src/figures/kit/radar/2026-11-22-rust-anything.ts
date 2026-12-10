import { composed } from '../hiddencompose';
import type { Spec } from '../hidden-parts/index.ts';

/** rust-anything (radar, 22 November 2026): a tool that lets an agent rewrite a slow function in Rust and
 *  leaves the verdict to a recording. The original program runs on its monitor and its behaviour is taped
 *  on the reel-to-reel recorder (the day's own object); the agent's laptop writes the Rust, which waits in
 *  its crate; and the check terminal replays the recording against it and draws a tick only when every
 *  recorded case matches. The working piece is the recorder's reel, replaying.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

const SHOWN: [number, number] = [0, 5];
const TURN = Math.PI * 2;

const spec: Spec = {
  id: '2026-11-22-rust-anything',
  day: '2026-11-22',
  source: 'repo: rust-anything, a tool that records an original function’s behaviour, lets an agent write the Rust crate, and passes the port only when the replay of the recording matches', // prettier-ignore
  concepts: [
    { concept: 'original program', why: 'the working code in TypeScript or Python whose behaviour is recorded', parts: ['original'] }, // prettier-ignore
    { concept: 'recording', why: 'it records what each call returns or throws and replays every case against the port', parts: ['recorder'] }, // prettier-ignore
    { concept: 'Rust port', why: 'the agent, or you, writes the Rust that fills the generated crate and its thin wrapper', parts: ['agent', 'port'] }, // prettier-ignore
    { concept: 'recorded cases', why: 'every recorded call is replayed against the port and its result compared', parts: ['lane', 'case-1', 'case-2'] }, // prettier-ignore
    { concept: 'replay gate', why: 'the gate decides the port is done, not the agent', parts: ['gate'] },
  ],
  floor: 2.6,
  parts: [
    { id: 'recorder', part: 'tape-recorder', at: [0.6, 0.55], means: 'the recording of the original’s behaviour, replaying' }, // prettier-ignore
    { id: 'port', part: 'crate', at: [2.0, 0.55], means: 'the Rust crate that holds the port' },
    { id: 'desk', part: 'table', at: [0.65, 1.45], params: { w: 1.2, d: 0.7 }, role: 'host', means: 'the developer’s desk' }, // prettier-ignore
    { id: 'original', part: 'monitor', at: [0.35, 1.45], on: 'desk.top', means: 'the original program running' }, // prettier-ignore
    { id: 'agent', part: 'laptop', at: [0.9, 1.45], on: 'desk.top', means: 'the agent writing the Rust' },
    { id: 'lane', part: 'lane', at: [0.95, 2.3], params: { length: 1.1, width: 0.3 }, means: 'the replay path from the original to the gate' }, // prettier-ignore
    { id: 'case-1', part: 'parcel', at: [0.7, 2.3], on: 'lane.top', means: 'a recorded call waiting its turn' }, // prettier-ignore
    { id: 'case-2', part: 'parcel', at: [1.0, 2.3], on: 'lane.top', carried: true, means: 'a recorded call replayed to the gate' }, // prettier-ignore
    { id: 'cart', part: 'trolley', at: [2.0, 1.5], role: 'host', means: 'the cart the gate stands on' },
    { id: 'gate', part: 'check-terminal', at: [2.0, 1.5], on: 'cart.top', means: 'the gate: build, lint and replay, then a tick' }, // prettier-ignore
  ],
  hot: 'recorder.tape-a',
  signature: { part: 'recorder', noun: 'recording' },
  motion: {
    cycle: 5,
    says: 'the original runs and is recorded, the recording replays on the reels against the Rust port, and the gate draws its tick only when every case matches', // prettier-ignore
    tracks: [
      { mover: 'recorder.reel-a', channel: 'turnX', keys: [[0, 0], [0.5, 0.9], [2.6, 3.8], [4, 5.2], [5, TURN]] }, // prettier-ignore
      { mover: 'recorder.tape-a', channel: 'turnX', keys: [[0, 0], [0.5, 0.9], [2.6, 3.8], [4, 5.2], [5, TURN]] }, // prettier-ignore
      { mover: 'recorder.reel-b', channel: 'turnX', keys: [[0, 0], [0.5, 0.9], [2.6, 3.8], [4, 5.2], [5, TURN]] }, // prettier-ignore
      { mover: 'recorder.tape-b', channel: 'turnX', keys: [[0, 0], [0.5, 0.9], [2.6, 3.8], [4, 5.2], [5, TURN]] }, // prettier-ignore
      { mover: 'case-2', channel: 'moveX', keys: [[0.4, 0], [2.4, 0.4]], shown: [0, 4.6] }, // prettier-ignore
      { mover: 'original.screen', channel: 'reveal', keys: [[0, 0.3], [1.4, 1]], shown: SHOWN }, // prettier-ignore
      { mover: 'gate.output', channel: 'reveal', keys: [[0.6, 0], [2, 1]], shown: SHOWN }, // prettier-ignore
      { mover: 'gate.verdict', channel: 'reveal', keys: [[2, 0], [2.7, 1]], shown: SHOWN }, // prettier-ignore
    ],
  },
};

export default composed(spec);
