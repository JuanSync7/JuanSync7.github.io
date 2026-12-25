import { mulberry32 } from './rng';

/** The flip-book kernel: a strip of whole pages, each a slightly different drawing, shown one at a
 *  time at a fixed count. This file is the part with no canvas in it (the strip, the paging clock,
 *  the hand's boil and the checks), so a script can hold a strip without a browser. The pad and the
 *  pens are `kit/flippad.ts`; the rules are the flip-book playbook's (R-FIG-35 to 38). */

export type Pt = readonly [number, number];

/** One line of a page, in page units. A mark keeps its place in the list and its number of points
 *  on every page, so the same line can be followed from page to page and measured. */
export interface Mark {
  pts: readonly Pt[];
  closed?: boolean;
  /** The one bright mark of the page. */
  signal?: boolean;
  /** Registered: drawn in the same place on every page (a ground line, a horizon). */
  fixed?: boolean;
}

/** Whose pen draws the pages: the strip takes its look from the subject's own style. */
export type Look = 'pencil' | 'brush';

export interface Strip {
  id: string;
  /** One or two words, for the read-out and the page. */
  name: string;
  look: Look;
  pages: number;
  /** True when the last page leads back to the first; false holds the last page, then starts over. */
  loop: boolean;
  page(i: number): Mark[];
}

/** The page every strip is drawn on. Nothing is drawn inside `margin` of its edge. */
export const PAGE = { w: 100, h: 70, margin: 4 } as const;
/** Pages a second: the count of animation drawn "on twos". */
export const RATE = 12;
/** The share of a beat in which the page just let go is still seen turning. */
export const TURN = 0.5;
export const LIMITS = {
  pagesMin: 8,
  pagesMax: 48,
  /** The farthest any point may move between two neighbouring pages, in page units. */
  stepMax: 9,
  /** Under this, a page changes nothing and is a wasted page. */
  stepMin: 0.15,
  /** How far the hand wanders when it draws the same line again, in page units. */
  boil: 0.3,
  /** Beats a strip that does not loop rests on its last page. */
  endHold: 10,
} as const;

const beats = (s: Strip): number => (s.loop ? s.pages : s.pages + LIMITS.endHold);

/** The page showing at time `t`: time only ever reaches a strip through this. */
export function pageAt(s: Strip, t: number): number {
  const beat = Math.floor(Math.max(0, t) * RATE) % beats(s);
  return Math.min(s.pages - 1, beat);
}

/** How far the page just let go has turned, 0..1, or -1 when no page is in the air. */
export function turning(s: Strip, t: number): number {
  const at = Math.max(0, t) * RATE;
  const beat = Math.floor(at) % beats(s);
  const frac = at - Math.floor(at);
  if (frac >= TURN || (beat >= s.pages && !s.loop)) return -1;
  return frac / TURN;
}

/** Every page of a strip as the hand drew it: each mark shifted and each point nudged by a small
 *  amount seeded by the page, so a page always draws the same lines and no two pages share them. */
export function boiled(s: Strip, seed: number): Mark[][] {
  const out: Mark[][] = [];
  for (let i = 0; i < s.pages; i++) {
    const rng = mulberry32((seed + (i + 1) * 7919) >>> 0);
    const j = (k: number): number => (rng() - 0.5) * 2 * LIMITS.boil * k;
    out.push(
      s.page(i).map((m) => {
        // A mark that does not move is drawn again too, but held closer: a wandering horizon reads as flicker.
        const hold = m.fixed ? 0.3 : 1;
        const dx = j(hold);
        const dy = j(hold);
        return { ...m, pts: m.pts.map(([x, y]): Pt => [x + dx + j(0.35 * hold), y + dy + j(0.35 * hold)]) };
      }),
    );
  }
  return out;
}

function step(a: Mark[], b: Mark[]): number {
  let far = 0;
  a.forEach((m, k) =>
    m.pts.forEach((p, n) => {
      const q = b[k]?.pts[n];
      if (q) far = Math.max(far, Math.hypot(q[0] - p[0], q[1] - p[1]));
    }),
  );
  return far;
}

/** What is wrong with a strip, one line each; empty when it may be flipped. */
export function stripIssues(s: Strip): string[] {
  const out: string[] = [];
  if (!Number.isInteger(s.pages) || s.pages < LIMITS.pagesMin || s.pages > LIMITS.pagesMax)
    return [`${s.id}: ${s.pages} pages; a book has ${LIMITS.pagesMin} to ${LIMITS.pagesMax}`];
  const pages = Array.from({ length: s.pages }, (_, i) => s.page(i));
  const first = pages[0] ?? [];
  if (first.filter((m) => m.signal).length !== 1) out.push(`${s.id}: page 1 needs exactly one signal mark`);
  pages.forEach((marks, i) => {
    const n = i + 1;
    if (marks.length === 0) out.push(`${s.id}: page ${n} is blank`);
    if (marks.length !== first.length)
      out.push(`${s.id}: page ${n} has ${marks.length} marks, page 1 has ${first.length}`);
    marks.forEach((m, k) => {
      const ref = first[k];
      if (!ref) return;
      if (m.pts.length !== ref.pts.length || !!m.signal !== !!ref.signal || !!m.closed !== !!ref.closed)
        out.push(`${s.id}: page ${n} mark ${k + 1} is not the line page 1 has there`);
      if (m.fixed && step([m], [ref]) > 1e-6) out.push(`${s.id}: page ${n} moves the registered mark ${k + 1}`);
      const off = m.pts.some(
        ([x, y]) => x < PAGE.margin || x > PAGE.w - PAGE.margin || y < PAGE.margin || y > PAGE.h - PAGE.margin,
      );
      if (off) out.push(`${s.id}: page ${n} mark ${k + 1} leaves the page`);
    });
  });
  if (out.length) return out;
  const last = s.loop ? s.pages : s.pages - 1;
  for (let i = 0; i < last; i++) {
    const far = step(pages[i] ?? [], pages[(i + 1) % s.pages] ?? []);
    const pair = `page ${i + 1} to ${((i + 1) % s.pages) + 1}`;
    if (far > LIMITS.stepMax) out.push(`${s.id}: ${pair} jumps ${far.toFixed(1)}; the most is ${LIMITS.stepMax}`);
    if (far < LIMITS.stepMin) out.push(`${s.id}: ${pair} changes nothing`);
  }
  return out;
}
