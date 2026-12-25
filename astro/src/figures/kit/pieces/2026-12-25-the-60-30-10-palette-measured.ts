import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** The 60/30/10 palette, measured (article, 25 December 2026): the rule shares a page out between ground, ink and
 *  accent, and a contrast ratio says whether the words on it can be read.
 *
 *  Beats, in the article's order:
 *  1. the column fills to a colour's share of the page: the rule says how much;
 *  2. the piano's lid opens and lets the tune stand out from its chords: the article's picture of the band;
 *  3. the meter's needle, high for the ink, falls to a low reading for the accent as a word;
 *  4. a line that reads too low is lifted out of the page, to be set again in a deeper shade
 *     (the one working part, and the one orange thing: the accent's word).
 *  Then the line is set back in its row, the needle climbs back to the ink, the lid
 *  is shut, and the column empties for the next palette.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

const CYCLE = 9;
/** The column's hold and its tag are one thing, so they take the same keys. */
const SHARE = thenBack([[0.6, 0], [1.6, 1]], 7.2, 1.0); // prettier-ignore

const spec: Spec = {
  id: '2026-12-25-the-60-30-10-palette-measured',
  day: '2026-12-25',
  source: 'article: 60/30/10 shares a page out between ground, ink and accent; a contrast ratio reads each pair, and a word that reads too low is set again in a deeper shade', // prettier-ignore
  concepts: [
    { concept: 'the shares', why: 'about 60 per cent ground, 30 ink and 10 accent: the rule says how much of the page each colour covers', parts: ['shares'] }, // prettier-ignore
    { concept: 'the contrast ratio', why: 'one number from 1 to 21 for how far apart two colours are, read for every pair', parts: ['desk', 'ratio'] }, // prettier-ignore
    { concept: 'the page', why: 'ink on a ground; the orange fails as a word there, so words take a deeper shade of it', parts: ['page'] }, // prettier-ignore
    { concept: 'the band', why: 'body text is the tune and the ground the chords: too quiet is lost, too loud tires the ear', parts: ['piano'] }, // prettier-ignore
  ],
  floor: 2.3,
  parts: [
    { id: 'shares', part: 'budget-column', at: [0.5, 0.32], means: 'the shares of the page, the accent’s on top' },
    { id: 'piano', part: 'upright-piano', at: [0.33, 1.5], means: 'the piano, a tune heard over its chords' },
    { id: 'desk', part: 'table', at: [1.75, 0.42], params: { w: 0.7, d: 0.6, h: 0.9 }, role: 'host', means: 'the stand the meter is read at' }, // prettier-ignore
    { id: 'ratio', part: 'analogue-meter', at: [1.75, 0.42], on: 'desk.top', means: 'the contrast ratio of one pair of colours' }, // prettier-ignore
    { id: 'page', part: 'page-forme', at: [1.6, 1.72], means: 'the page, its failing line lifted out to be set again' }, // prettier-ignore
  ],
  hot: 'page.clause',
  signature: { part: 'page', noun: 'page' },
  motion: {
    cycle: CYCLE,
    says: 'the column fills to a colour’s share of the page, the piano’s lid opens so the tune stands out, the needle falls from the ink’s high contrast to the accent’s low one, and the line that reads too low is lifted out to be set again', // prettier-ignore
    lead: 'lift',
    tracks: [
      { mover: 'shares.hold', action: 'fill', keys: SHARE },
      { mover: 'shares.tag', action: 'fill', keys: SHARE.map(([t, v]) => [t, v * 0.66]) },
      { mover: 'piano.lid', action: 'open', keys: thenBack([[1.0, 0], [1.9, 1.0]], 6.8, 0.9) }, // prettier-ignore
      { mover: 'ratio.needle', action: 'swing', keys: thenBack([[1.5, -0.7], [2.3, 0.95]], 6.2, 0.8) }, // prettier-ignore
      { mover: 'page.clause', action: 'lift', keys: thenBack([[1.9, 0], [2.8, 0.22]], 5.0, 0.8) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
