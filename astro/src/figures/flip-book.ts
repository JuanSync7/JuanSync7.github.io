import { defineCanvasFigure } from './define';
import { boiled, pageAt, stripIssues, turning, type Mark, type Strip } from './kit/flipbook';
import { drawHeld, drawMarks, drawPile, falling, flat, padFor, plate, REST_TURN } from './kit/flippad';
import { stripOf } from './kit/flipstrips';
import { ink } from './kit/ink';
import { noise2, type Noise2 } from './kit/noise';

/** A flip-book: a booklet of pages, each a slightly different drawing, let go one at a time so the
 *  drawing moves. The strip it flips comes from the page (`{ strip }`); every strip is whole pages
 *  drawn in its subject's own look, and this figure only pages them. Left alone it flips at twelve
 *  pages a second. The pointer is a thumb: it holds the book and picks the page under it, with the
 *  two pages before showing through the paper. */

interface State {
  noise: Noise2;
  books: Map<string, Mark[][]>;
  shown: number;
  /** Seconds since the thumb last let a page go. */
  since: number;
}

const BOIL_SEED = 1217;
/** How long a page let go by the thumb is seen turning, in seconds. */
const THUMB_TURN = 0.18;

function pagesOf(state: State, strip: Strip): Mark[][] {
  const hit = state.books.get(strip.id);
  if (hit) return hit;
  const issues = stripIssues(strip);
  if (issues.length) throw new Error(issues.join('; '));
  const made = boiled(strip, BOIL_SEED);
  state.books.set(strip.id, made);
  return made;
}

function named(data: unknown): unknown {
  return typeof data === 'object' && data !== null && 'strip' in data ? data.strip : undefined;
}

export default defineCanvasFigure<State>({
  id: 'flip-book',
  title: 'Flip-book',
  alt: 'A small booklet stapled along one edge. The pages still to come are lifted by their free edge and bend as one stack in a smooth curve, one page is falling onto the block of pages below, and each page holds the same drawing moved a little, so the drawing moves as the pages fall.',
  idea: 'A stapled booklet whose pages fall one at a time, each drawing a little different from the last: the drawing moves only because the page changes.',
  style: 'hairline',
  motion: 'ambient',
  answers: true,
  group: 'feature',
  seed: 1217,
  aspect: 1,
  setup: ({ rng }) => ({ noise: noise2(rng), books: new Map(), shown: -1, since: 1 }),
  draw: ({ ctx, w, h, t, dt, pointer, hover, still, state, data }) => {
    const strip = stripOf(named(data));
    const pages = pagesOf(state, strip);
    const thumb = pointer.active;
    const page = thumb ? Math.min(strip.pages - 1, Math.floor(pointer.x * strip.pages)) : pageAt(strip, t);
    state.since = page === state.shown ? state.since + dt : 0;
    state.shown = page;
    const air = still
      ? REST_TURN
      : thumb
        ? state.since < THUMB_TURN
          ? state.since / THUMB_TURN
          : -1
        : turning(strip, t);
    const pad = padFor(w, h);
    const left = 1 - page / strip.pages;
    // While a page is in the air the pile still shows the page before it; the falling page brings the new one.
    const before = strip.loop ? (page - 1 + strip.pages) % strip.pages : page - 1;
    const inAir = air >= 0 && before >= 0;
    const down = inAir ? before : page;
    drawPile(ctx, pad, left);
    const through = still ? 1 : hover;
    if (through > 0.02)
      for (const back of [2, 1]) {
        const i = strip.loop ? (down - back + strip.pages) % strip.pages : down - back;
        if (i >= 0)
          drawMarks(ctx, pad, flat(pad), pages[i] ?? [], strip.look, state.noise, through * (back === 1 ? 1 : 0.6));
      }
    drawMarks(ctx, pad, flat(pad), pages[down] ?? [], strip.look, state.noise);
    drawHeld(ctx, pad, left);
    if (inAir) {
      const sheet = falling(pad, air);
      plate(ctx, sheet, ink.line(0.7));
      drawMarks(ctx, pad, sheet, pages[page] ?? [], strip.look, state.noise);
    }
    return thumb ? `page ${page + 1}/${strip.pages}` : 'rest';
  },
});
