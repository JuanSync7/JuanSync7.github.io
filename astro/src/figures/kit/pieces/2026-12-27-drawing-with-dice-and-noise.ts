import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** Drawing with dice and noise (article, 10 December 2026): an endless ink landscape drawn from one number. Dice
 *  decide what should differ from its neighbour (how tall this mountain is, whether this stretch has a temple);
 *  noise, a smooth randomness, bends what should resemble it (the next point on a line). A recipe fixes how one
 *  kind of thing is drawn, and a test sorts 2,000 heights into bands and fails if they bunch.
 *
 *  Beats, in the article's order:
 *  1. the die is thrown: it goes up, turns once in the air and lands (the one working part). A roll decides;
 *  2. the pen runs along the sheet and its line wanders smoothly, each point close to the last: noise bends;
 *  3. a slip with one mountain's height is drawn out of its band to be counted: the test that heights do not bunch.
 *  The recipe on its lectern stands still: it is read, and nothing in the article changes it.
 *  Then, as in the world: the slip is posted back in its band, the sheet is changed for a clean one, and the
 *  pen's carriage runs home. The die lies where it fell.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** Three beats over 9 s under one clock; all at rest from 8.0 s until the loop joins. */
const CYCLE = 9;
/** The pen's carriage runs along the sheet while the pen wanders across it, never far from where it was. */
const ALONG = thenBack([[1.9, 0], [4.4, 0.62]], 7.0, 1.0); // prettier-ignore
const WANDER = thenBack([[1.9, 0], [2.6, -0.26], [3.2, -0.16], [3.8, -0.38], [4.4, -0.3]], 7.0, 1.0); // prettier-ignore

const spec: Spec = {
  id: '2026-12-27-drawing-with-dice-and-noise',
  day: '2026-12-27',
  source: 'article: an endless landscape drawn from one number: dice decide what differs from its neighbour, noise bends what resembles it, a recipe fixes each thing, and a test sorts 2,000 heights into bands', // prettier-ignore
  concepts: [
    { concept: 'dice', why: 'a plain roll of the dice, where one roll tells you nothing about the next, decides what stands where and how big', parts: ['felt', 'dice'] }, // prettier-ignore
    { concept: 'noise', why: 'smooth randomness: two points next to each other get nearly the same value, which gives a line its wobble', parts: ['desk', 'noise'] }, // prettier-ignore
    { concept: 'the bands', why: 'a test makes 2,000 mountains, sorts their heights into bands and fails if any band is far from its fair share', parts: ['bands'] }, // prettier-ignore
    { concept: 'the recipe', why: 'a fixed way to draw one kind of thing, with a few numbers left open; the taste lives in it', parts: ['recipe'] }, // prettier-ignore
  ],
  floor: 2.0,
  parts: [
    { id: 'bands', part: 'pigeonhole-sorter', at: [0.3, 0.55], means: 'the bands the heights are sorted into, lowest to tallest' }, // prettier-ignore
    { id: 'desk', part: 'table', at: [1.45, 0.55], params: { w: 1.0, d: 0.94, h: 0.8 }, role: 'host', means: 'the desk the pen draws at' }, // prettier-ignore
    { id: 'noise', part: 'chart-recorder', at: [1.45, 0.55], on: 'desk.top', means: 'noise: a line that wanders, each point close to the last' }, // prettier-ignore
    { id: 'recipe', part: 'lectern', at: [0.35, 1.55], means: 'the recipe for one thing, a few numbers left open' },
    { id: 'felt', part: 'table', at: [1.35, 1.55], params: { w: 0.8, d: 0.6, h: 0.72 }, role: 'host', means: 'the table the dice are thrown at' }, // prettier-ignore
    { id: 'dice', part: 'dice-tray', at: [1.35, 1.55], on: 'felt.top', means: 'the dice of one stretch: what stands there and how big' }, // prettier-ignore
  ],
  hot: 'dice.die',
  signature: { part: 'dice', noun: 'dice' },
  motion: {
    cycle: CYCLE,
    says: 'the die is thrown, turns once in the air and lands; the pen runs along the sheet, its line wandering smoothly; then a height’s slip is drawn out of its band to be counted', // prettier-ignore
    lead: 'spin',
    tracks: [
      { mover: 'dice.die', action: 'lift', keys: [[0.2, 0], [0.8, 0.22], [1.2, 0.34], [2.0, 0]] }, // prettier-ignore
      { mover: 'dice.die', action: 'spin', keys: [[0.3, 0], [1.9, 2 * Math.PI]] }, // prettier-ignore
      { mover: 'noise.trace', action: 'trace', keys: thenBack([[1.9, 0], [4.4, 1]], 6.4, 0.4) }, // prettier-ignore
      { mover: 'noise.gantry', action: 'slide', keys: ALONG },
      { mover: 'noise.pen', action: 'slide', channel: 'moveX', keys: ALONG },
      { mover: 'noise.pen', action: 'slide', channel: 'moveZ', keys: WANDER },
      { mover: 'bands.slip', action: 'slide', keys: thenBack([[4.8, 0], [5.6, 0.28]], 5.9, 0.7) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
