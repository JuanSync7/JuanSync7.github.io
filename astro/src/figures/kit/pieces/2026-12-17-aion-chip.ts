import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** The customer keeps the chip (post, 17 December 2026): at a chip design company the design leaves with the
 *  customer, and what the company keeps is what it learned making it. An eel shop keeps one pot of tare going
 *  for decades, every eel dipped in it leaving a little of itself behind. The packed chip rides the belt out
 *  toward the customer; behind the counter the eel is lifted out of the pot after its dip (the eel is the one
 *  working part), and the card catalogue of lessons has a drawer pulled to file what this project taught.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The story is told in the cycle's first half and rewound in its second, so the loop has no seam. */
const CYCLE = 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);
const FILE = there([[0.5, 0], [2.0, 0.3]]); // prettier-ignore
const OUT = there([[0.4, 0], [2.4, 0.8]]); // prettier-ignore

const spec: Spec = {
  id: '2026-12-17-aion-chip',
  day: '2026-12-17',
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
    { id: 'chip', part: 'parcel', at: [0.4, 1.85], on: 'belt.belt', carried: true, means: 'the packed chip, leaving with the customer' }, // prettier-ignore
  ],
  hot: 'pot.eel',
  signature: { part: 'pot', noun: 'pot' },
  motion: {
    cycle: CYCLE,
    says: 'the eel is lifted out of the pot after its dip, a drawer of the lessons catalogue is pulled to file what was learned, and the packed chip rides the belt out to the customer', // prettier-ignore
    lead: 'lift',
    tracks: [
      { mover: 'pot.eel', action: 'lift', keys: there([[0, 0], [0.5, 0.08], [2.3, 0.28]]) }, // prettier-ignore
      { mover: 'lessons.drawer', action: 'slide', keys: FILE },
      { mover: 'lessons.card', action: 'slide', keys: FILE },
      { mover: 'chip', action: 'travel', channel: 'moveX', keys: OUT },
      { mover: 'belt.slats', action: 'run', keys: there([[0.4, 0], [2.4, 0.24]]) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
