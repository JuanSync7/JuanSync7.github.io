import metrics from './spine-metrics.json';

/** The spine kernel: how a binder's title is set down its spine, and so how thick the binder is.
 *
 *  A title is broken into lines by its words, each line no longer than the spine's title run, with
 *  the font's own advance widths (spine-metrics.json, measured from the font the page loads). The
 *  binder is as thick as its lines need, so a short title makes a slim binder and a long one a fat
 *  binder, and no title is ever clipped. A title that needs more than MAX_LINES lines, or holds a word
 *  longer than the run, is too long for a spine: `npm run library:spines` fails it (TITLE_MAX is its
 *  plain-length twin, for a writer counting characters). Deterministic: the same title always gives
 *  the same binder, plus a small fixed variation by its slug so a shelf of equal titles still varies.
 *
 *  These numbers are the spine's measurements; the CSS tokens they name (`--pp-lib-*`) must hold the
 *  same values, which the check compares. */
export const SPINE = {
  /** --pp-fs-micro: the title's size, px. */
  font: 11,
  /** --pp-lib-title-lh: one line's pitch, as a multiple of the size. */
  lineHeight: 1.15,
  /** --pp-lib-title-top and --pp-lib-title-bottom: what the label and the finger hole keep. */
  top: 24,
  bottom: 20,
  /** --pp-lib-title-pad: either side of the lines, inside the spine. */
  pad: 6,
  /** --pp-lib-line-w: the binder's outline, inside its box on every side. */
  border: 1.25,
  /** What a line keeps clear at its ends: the font's own kerning and hinting, never measured. */
  slack: 2,
  /** The slimmest binder: the number label needs this much face. */
  minWidth: 34,
  /** Lines a spine may carry; a title that needs more is too long. */
  maxLines: 3,
  /** Extra thickness, 0..vary-1 px, fixed by the slug: binders of equal titles still differ. */
  vary: 4,
} as const;

/** A title longer than this many characters cannot be set in MAX_LINES on the shortest binder. */
export const TITLE_MAX = 44;

const ADV: Record<string, number> = metrics.advance;
const EM = metrics.unitsPerEm;
/** A character the table does not hold is measured as the widest that it does: never too short. */
const WIDEST = Math.max(...Object.values(ADV));

/** A run of text's length set at the spine's size, px. */
export function measure(text: string): number {
  let units = 0;
  for (const ch of text) units += ADV[ch] ?? WIDEST;
  return (units * SPINE.font) / EM;
}

export interface SpineLayout {
  /** The title's lines, first (rightmost, read first) to last. */
  lines: string[];
  /** The binder's thickness, px. */
  width: number;
  /** The title fits: at most MAX_LINES lines, no word longer than the run. */
  fits: boolean;
  /** Why not, when it does not. */
  problem?: string;
}

function hash(s: string): number {
  let h = 2166136261;
  for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

/** Breaks a title into the lines of a spine `height` px tall and gives the binder's width. */
export function spineLayout(title: string, height: number, slug = title): SpineLayout {
  const run = height - SPINE.top - SPINE.bottom - 2 * SPINE.border - SPINE.slack;
  const words = title.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let problem: string | undefined;
  for (const word of words) {
    if (measure(word) > run) problem ??= `"${word}" is longer than the spine (${Math.round(measure(word))} > ${run}px)`;
    const last = lines[lines.length - 1];
    if (last !== undefined && measure(`${last} ${word}`) <= run) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  if (lines.length > SPINE.maxLines) problem ??= `needs ${lines.length} lines; a spine holds ${SPINE.maxLines}`;
  const pitch = SPINE.font * SPINE.lineHeight;
  const shown = Math.min(lines.length, SPINE.maxLines);
  const width =
    Math.max(SPINE.minWidth, Math.ceil(2 * SPINE.pad + 2 * SPINE.border + shown * pitch)) + (hash(slug) % SPINE.vary);
  return { lines, width, fits: problem === undefined, problem };
}
