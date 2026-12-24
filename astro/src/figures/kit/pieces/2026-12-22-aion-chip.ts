import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** The customer keeps the chip (post, 17 December 2026): at a chip design company the design leaves with the
 *  customer, and what the company keeps is what it learned making it. An eel shop keeps one pot of tare going
 *  for decades, every eel dipped in it leaving a little of itself behind. The beats, in the post's order:
 *  1. behind the counter the eel is lifted out of the pot after its dip (hot): the work leaves a little of
 *     itself in the sauce;
 *  2. a drawer of the lessons catalogue slides out with its card: what this project taught is filed.
 *  The packed chip sits on the belt, still: it is the customer's, leaving with them, and nothing the shop
 *  does moves it. Then, after a hold, the next eel goes down into the pot for its dip, and the drawer shuts.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

const CYCLE = 8;
const FILE = thenBack([[1.6, 0], [2.8, 0.3]], 6.2, 0.8); // prettier-ignore

const spec: Spec = {
  id: '2026-12-22-aion-chip',
  day: '2026-12-22',
  source: 'post: the customer leaves with the chip, so the company keeps what it learned, like an eel shop’s pot of tare kept for decades and made by the work', // prettier-ignore
  concepts: [
    { concept: 'the chip leaves', why: 'the design goes to the customer and the silicon carries their name', parts: ['belt', 'chip'] }, // prettier-ignore
    { concept: 'the pot', why: 'every eel is dipped and leaves a little of itself behind, so the sauce is made by the work', parts: ['pot'] }, // prettier-ignore
    { concept: 'lessons kept', why: 'the record of what went wrong last time and why, the part no vendor can sell', parts: ['lessons'] }, // prettier-ignore
  ],
  floor: 2.3,
  parts: [
    { id: 'lessons', part: 'card-catalogue', at: [0.4, 0.5], means: 'the catalogue of lessons, one drawer pulled to file the project’s' }, // prettier-ignore
    { id: 'counter', part: 'table', at: [1.6, 0.6], params: { w: 0.7, d: 0.7, h: 0.9 }, role: 'host', means: 'the shop’s counter' }, // prettier-ignore
    { id: 'pot', part: 'tare-pot', at: [1.6, 0.6], on: 'counter.top', means: 'the pot of tare the shop keeps, and the eel lifted from its dip' }, // prettier-ignore
    { id: 'belt', part: 'conveyor', at: [1.15, 1.85], means: 'the way out to the customer' },
    { id: 'chip', part: 'parcel', at: [0.4, 1.85], on: 'belt.belt', carried: true, means: 'the packed chip on the belt, the customer’s to take' }, // prettier-ignore
  ],
  hot: 'pot.eel',
  signature: { part: 'pot', noun: 'pot' },
  motion: {
    cycle: CYCLE,
    says: 'the eel is lifted out of the pot after its dip, then a drawer of the lessons catalogue slides out to file what was learned, while the packed chip waits on the belt to leave with the customer', // prettier-ignore
    lead: 'lift',
    tracks: [
      { mover: 'pot.eel', action: 'lift', keys: thenBack([[0.2, 0], [0.8, 0.1], [1.8, 0.28]], 5.2, 0.9) }, // prettier-ignore
      { mover: 'lessons.drawer', action: 'slide', keys: FILE },
      { mover: 'lessons.card', action: 'slide', keys: FILE },
    ],
  },
};

export default composed(spec);
