import type { Mark, Pt, Strip } from './flipbook';

/** The lab's flip-books: three strips, each a function from a page number to that page's marks.
 *  A strip is added here and must pass `stripIssues` (the figure throws on one that does not). */

const TAU = Math.PI * 2;

function ring(cx: number, cy: number, rx: number, ry: number, n = 18): Pt[] {
  return Array.from(
    { length: n },
    (_, i): Pt => [cx + Math.cos((i / n) * TAU) * rx, cy + Math.sin((i / n) * TAU) * ry],
  );
}

function run(x0: number, x1: number, y: number, n = 6): Pt[] {
  return Array.from({ length: n }, (_, i): Pt => [x0 + ((x1 - x0) * i) / (n - 1), y]);
}

/** A straight-edged outline through `corners`, each edge cut in `n` so the hand rounds only the corners. */
function poly(corners: readonly Pt[], closed: boolean, n = 4): Pt[] {
  const out: Pt[] = [];
  const edges = closed ? corners.length : corners.length - 1;
  for (let e = 0; e < edges; e++) {
    const p = corners[e] ?? [0, 0];
    const q = corners[(e + 1) % corners.length] ?? p;
    for (let k = 0; k < n; k++) out.push([p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n]);
  }
  if (!closed) out.push(corners[corners.length - 1] ?? [0, 0]);
  return out;
}

/** A flat slab seen from above its corner: its outline, the two near edges of its top, its near corner. */
function slab(cx: number, cy: number, a: number, th: number, tag: Partial<Mark> = {}): Mark[] {
  const front: Pt = [cx, cy + a / 2];
  const outline: Pt[] = [
    [cx - a, cy],
    [cx, cy - a / 2],
    [cx + a, cy],
    [cx + a, cy + th],
    [cx, cy + a / 2 + th],
    [cx - a, cy + th],
  ];
  return [
    { pts: poly(outline, true), closed: true, ...tag },
    { pts: poly([[cx - a, cy], front, [cx + a, cy]], false), fixed: tag.fixed },
    { pts: [front, [cx, cy + a / 2 + th]], fixed: tag.fixed },
  ];
}

/** The animator's first exercise, crossing the page: three bounces, each lower and shorter, the
 *  ball stretching as it falls and squashing as it lands, its spacing closest at the top of each
 *  arc. It does not loop: the ball comes to rest and the book is started again. */
const BOUNCES: readonly (readonly [number, number])[] = [
  [24, 36],
  [14, 20],
  [8, 9],
];
const ball: Strip = {
  id: 'ball',
  name: 'bouncing ball',
  look: 'pencil',
  pages: 47,
  loop: false,
  page(i) {
    let k = i;
    let top = 0;
    let u = 0;
    for (const [n, height] of BOUNCES) {
      if (k < n) {
        top = height;
        u = k / n;
        break;
      }
      k -= n;
    }
    const h = 4 * u * (1 - u);
    const land = top ? Math.max(0, 1 - h * 3.2) : 0;
    const force = top / 36;
    const tall = 1 + force * (0.22 * Math.abs(1 - 2 * u) * (1 - land) - 0.24 * land);
    const r = 6;
    const x = 37 + i * 1.13;
    const up = (top * h) / 36;
    const marks: Mark[] = [
      { pts: run(28, 96, 58), fixed: true },
      { pts: ring(x, 60.5, 2.4 + 3.6 * (1 - up), 1.1, 10), closed: true },
      { pts: ring(x, 58 - r * tall - top * h, r / tall, r * tall), closed: true, signal: true },
    ];
    return marks;
  },
};

/** A chip package taken apart and put back: the lid lifts first and the die follows it up off the
 *  board, then both come down and the lid closes over the die. The board never moves. */
const pack: Strip = {
  id: 'package',
  name: 'chip package',
  look: 'pencil',
  pages: 24,
  loop: true,
  page(i) {
    const open = (1 + Math.cos((i / 24) * TAU)) / 2;
    const marks: Mark[] = [
      ...slab(56, 47, 30, 2.5, { fixed: true }),
      ...slab(56, 45.5 - 9 * open ** 1.6, 9, 1.5, { signal: true }),
      ...slab(56, 42 - 22 * open, 20, 5),
    ];
    return marks;
  },
};

/** A crane in ink, from the side: two brushed wings beating, the far one a little behind the near
 *  one, the body rising as they come down. The moon stays where it is on every page;
 *  the one bright mark is the red crown, which rides with the head. */
const crane: Strip = {
  id: 'crane',
  name: 'crane',
  look: 'brush',
  pages: 16,
  loop: true,
  page(i) {
    const beat = (lag: number): number => Math.sin((i / 16) * TAU - lag);
    const bob = beat(0) * 1.6;
    const wing = (lag: number, back: number): Pt[] => {
      const e = beat(lag) * 0.85;
      return Array.from({ length: 7 }, (_, k): Pt => {
        const r = (21 * k) / 6;
        return [50 - back - r * 0.32, 38 + bob - r * Math.sin(e) + (k / 6) ** 2 * 5 * Math.cos(e)];
      });
    };
    const marks: Mark[] = [
      { pts: ring(74, 20, 7, 7), closed: true, fixed: true },
      { pts: wing(0.5, 3) },
      {
        pts: [0, 1, 2, 3, 4, 5].map((k): Pt => [32 + k * 7.2, 40 + bob - Math.sin((k / 5) * Math.PI) * 2.4 - k * 0.5]),
      },
      { pts: wing(0, 0) },
      { pts: ring(69.6, 36.4 + bob, 1.6, 1.6, 10), closed: true, signal: true },
    ];
    return marks;
  },
};

export const STRIPS: readonly Strip[] = [ball, crane, pack];

export function stripOf(id: unknown): Strip {
  return STRIPS.find((s) => s.id === id) ?? ball;
}
