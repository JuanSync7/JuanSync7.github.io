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
  alt: 'A small booklet stapled along one edge. The pages still to come are lifted by their free edge and bend as one stack in a smooth curve, a page is falling from under it onto the block of pages below, and the top page of the block holds a drawing that changes a little with each page that lands.',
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
    // The drawing is only ever on the top page of the block, and changes with the page count. The page in the
    // air is an outline: an opaque sheet with its own copy of the drawing showed every mark twice, a little apart.
    drawPile(ctx, pad, left);
    const through = still ? 1 : hover;
    if (through > 0.02)
      for (const back of [2, 1]) {
        const i = strip.loop ? (page - back + strip.pages) % strip.pages : page - back;
        if (i >= 0)
          drawMarks(ctx, pad, flat(pad), pages[i] ?? [], strip.look, state.noise, through * (back === 1 ? 1 : 0.6));
      }
    drawMarks(ctx, pad, flat(pad), pages[page] ?? [], strip.look, state.noise);
    if (air >= 0) plate(ctx, falling(pad, air, hover), ink.line(0.45), false);
    drawHeld(ctx, pad, left, hover);
    return thumb ? `page ${page + 1}/${strip.pages}` : 'rest';
  },
});
