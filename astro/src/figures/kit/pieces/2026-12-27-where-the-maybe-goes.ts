import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** Where the maybe goes (post, 27 December 2026): a check has a yes, a no and a cannot tell, and somebody has to
 *  choose whether the third one holds or passes. Here the check is a signal box lever frame and the way through
 *  is its signal, whose arm rests at stop. A case nobody has settled waits on its pallet.
 *
 *  The beats: the catch is squeezed and the lever pulled over, a clear yes; only then does the arm drop to clear.
 *  On the way back the arm rises to stop and the lever is put back, which is where the frame rests.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

const CYCLE = 8;
/** The lever and its catch handle are one thing, so they take the same keys. */
const LEVER = thenBack([[0.2, 0], [0.8, -0.2], [2.4, -0.48]], 5.8, 0.9); // prettier-ignore

const spec: Spec = {
  id: '2026-12-27-where-the-maybe-goes',
  day: '2026-12-27',
  source: 'post: a check says yes, no or cannot tell, and like a lever and its signal the way stays at stop until a clear yes, while an open case waits beside it', // prettier-ignore
  concepts: [
    { concept: 'the check', why: 'a gate on the work, whose answer someone has to act on', parts: ['frame'] }, // prettier-ignore
    { concept: 'held or through', why: 'there are only two doors, and not knowing can be made to mean stop', parts: ['signal'] }, // prettier-ignore
    { concept: 'the open case', why: 'a case neither proved nor broken is not sent either way: it waits for a person', parts: ['pallet', 'case'] }, // prettier-ignore
  ],
  floor: 2,
  parts: [
    { id: 'frame', part: 'lever-frame', at: [0.35, 0.75], means: 'the check: nothing is clear until its lever is pulled' }, // prettier-ignore
    { id: 'signal', part: 'semaphore-signal', at: [1.4, 0.75], means: 'the way through: the arm rests at stop and drops only for a clear yes' }, // prettier-ignore
    { id: 'pallet', part: 'pallet', at: [1.5, 1.5], role: 'host', means: 'where an unsettled case is set down' }, // prettier-ignore
    { id: 'case', part: 'parcel', at: [1.5, 1.5], on: 'pallet.top', means: 'the case nobody has settled, waiting for a person' }, // prettier-ignore
  ],
  hot: 'frame.catch',
  signature: { part: 'frame', noun: 'lever' },
  motion: {
    cycle: CYCLE,
    says: 'the catch is squeezed and the lever pulled over, and only then does the signal arm drop to clear, after which the arm goes back to stop and the lever is put back', // prettier-ignore
    lead: 'swing',
    tracks: [
      { mover: 'frame.lever', action: 'swing', keys: LEVER },
      { mover: 'frame.catch', action: 'swing', keys: LEVER },
      { mover: 'signal.arm', action: 'open', keys: thenBack([[2.3, 0], [3.2, -0.7]], 4.6, 0.8) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
