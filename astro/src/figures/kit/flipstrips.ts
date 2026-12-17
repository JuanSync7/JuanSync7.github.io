import type { Mark, Pt, Strip } from './flipbook';

/** The lab's flip-books: three strips, each a function from a page number to that page's marks.
 *  A strip is added here and must pass `stripIssues` (the figure throws on one that does not). */

const TAU = Math.PI * 2;
const clamp = (x: number): number => (x < 0 ? 0 : x > 1 ? 1 : x);
const ease = (x: number): number => x * x * (3 - 2 * x);

function ring(cx: number, cy: number, rx: number, ry: number, n = 18): Pt[] {
  return Array.from(
    { length: n },
    (_, i): Pt => [cx + Math.cos((i / n) * TAU) * rx, cy + Math.sin((i / n) * TAU) * ry],
  );
}

function run(x0: number, x1: number, y: number, n = 6): Pt[] {
  return Array.from({ length: n }, (_, i): Pt => [x0 + ((x1 - x0) * i) / (n - 1), y]);
}

/** A leaf: a lens from its stalk at (x, y), `len` long along angle `a`. */
function leaf(x: number, y: number, a: number, len: number): Pt[] {
  const side = (u: number, k: number): Pt => {
    const along = len * u;
    const out = Math.sin(u * Math.PI) * len * 0.22 * k;
    return [x + Math.cos(a) * along - Math.sin(a) * out, y + Math.sin(a) * along + Math.cos(a) * out];
  };
  return [0, 0.25, 0.5, 0.75, 1].map((u) => side(u, 1)).concat([0.75, 0.5, 0.25].map((u) => side(u, -1)));
}

/** The first exercise of every animator: a ball that stretches as it falls and squashes as it
 *  lands, with its spacing closest at the top of the bounce. */
const ball: Strip = {
  id: 'ball',
  name: 'bouncing ball',
  look: 'pencil',
  pages: 24,
  loop: true,
  page(i) {
    const u = i / 24;
    const h = 4 * u * (1 - u);
    const land = Math.max(0, 1 - h * 3.2);
    const tall = 1 + 0.22 * Math.abs(1 - 2 * u) * (1 - land) - 0.24 * land;
    const r = 7.5;
    const marks: Mark[] = [
      { pts: run(10, 90, 58), fixed: true },
      { pts: ring(50, 60.5, 3 + 5 * (1 - h), 1.1, 10), closed: true },
      { pts: ring(50, 58 - r * tall - 34 * h, r / tall, r * tall), closed: true, signal: true },
    ];
    return marks;
  },
};

/** A seed leaf by leaf: the stem climbs and sways, two leaves open, the bud swells. It does not
 *  loop: the book ends on the flower and is started again. */
const sprout: Strip = {
  id: 'sprout',
  name: 'sprout',
  look: 'pencil',
  pages: 20,
  loop: false,
  page(i) {
    const g = ease(i / 19);
    const tall = 4 + 32 * g;
    const stem = Array.from({ length: 9 }, (_, k): Pt => {
      const u = k / 8;
      return [50 + Math.sin(u * 2.2 + i * 0.35) * 1.8 * u, 60 - tall * u];
    });
    const open = ease(clamp((g - 0.2) / 0.6));
    const at = (k: number): Pt => stem[k] ?? [50, 60];
    const marks: Mark[] = [
      { pts: run(22, 78, 60), fixed: true },
      { pts: stem },
      { pts: leaf(at(3)[0], at(3)[1], -0.5 - 0.25 * open, 13 * open), closed: true },
      { pts: leaf(at(5)[0], at(5)[1], Math.PI + 0.45 + 0.25 * open, 11 * open), closed: true },
      {
        pts: ring(
          at(8)[0],
          at(8)[1] - 1,
          1.2 + 3.4 * ease(clamp((g - 0.5) / 0.5)),
          1.2 + 3.4 * ease(clamp((g - 0.5) / 0.5)),
          12,
        ),
        closed: true,
        signal: true,
      },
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

export const STRIPS: readonly Strip[] = [ball, sprout, crane];

export function stripOf(id: unknown): Strip {
  return STRIPS.find((s) => s.id === id) ?? ball;
}
