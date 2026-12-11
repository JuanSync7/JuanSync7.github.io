// Proves the two layout kernels the game page stands on. Seat tags: every seat's tag faces out of
// the table (over a back seat, under a front one, beside a seat at either end) on the plants the
// game draws. Pop-ups: a bubble opens under its anchor when it fits, over it when it does not,
// and is pushed in from every edge of the window. Usage: npx tsx scripts/games/layout-selftest.ts
import { bakePlant } from '../../src/figures/kit/cards/plantbake';
import { LIMITS } from '../../src/lib/games/pits/types';
import { placePop } from '../../src/lib/ui/place-pop';
import { seatTags, sideOf } from '../../src/lib/games/seat-tag';
import { expect, failures } from './rig';

// 1. Seat tags, on the squashed circle of an isometric table.
const ring = (n: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 2 * Math.PI + Math.PI / 2 + Math.PI / n;
    return { floor: [50 + 40 * Math.cos(a), 40 + 20 * Math.sin(a)] as const, tag: [0, 0] as const };
  });
expect(
  'a seat at the back has its tag over it',
  sideOf([30, 22], [50, 40]) === 'top' && sideOf([70, 22], [50, 40]) === 'top',
);
expect('a seat at the front has its tag under it', sideOf([30, 58], [50, 40]) === 'bottom');
expect(
  'a seat at either end has its tag beside it, outward',
  sideOf([10, 42], [50, 40]) === 'left' && sideOf([90, 38], [50, 40]) === 'right',
);
for (const n of [2, 4, 6, 8]) {
  const sides = seatTags(ring(n), 5, 5).map((t) => t.side);
  expect(
    `${n} seats: a tag on the left half never faces right, and the back row faces up`,
    ring(n).every(
      (s, i) =>
        (s.floor[0] < 49 ? sides[i] !== 'right' : s.floor[0] > 51 ? sides[i] !== 'left' : true) &&
        (s.floor[1] < 25 ? sides[i] === 'top' : true),
    ),
  );
}
for (let players = LIMITS.players[0]; players <= LIMITS.players[1]; players++) {
  const sheet = bakePlant(players, 2);
  const tags = seatTags(sheet.seats, sheet.foot * 1.35, sheet.foot * 1.6);
  expect(
    `the plant for ${players}: a side tag has room on the drawing and every tag is on its seat's outer side`,
    tags.every(
      (t, i) =>
        (t.room === undefined || t.room > 0) &&
        (t.side !== 'left' || t.at[0] < (sheet.seats[i]?.floor[0] ?? 0)) &&
        (t.side !== 'right' || t.at[0] > (sheet.seats[i]?.floor[0] ?? 0)),
    ),
  );
}

// 2. Pop-ups.
const view = { w: 390, h: 844 };
const pop = { w: 300, h: 260 };
const below = placePop({ x: 40, y: 100, w: 18, h: 18 }, pop, view, 8, 12);
expect('a bubble opens under its anchor when it fits', below.side === 'below' && below.y === 126);
const above = placePop({ x: 40, y: 800, w: 18, h: 18 }, pop, view, 8, 12);
expect(
  'near the window foot it opens over its anchor, whole',
  above.side === 'above' && above.y + pop.h <= view.h - 12 && above.y >= 12,
);
const right = placePop({ x: 370, y: 100, w: 18, h: 18 }, pop, view, 8, 12);
expect('at the right edge it is pushed in', right.x + pop.w <= view.w - 12 && right.x >= 12);
const tall = placePop({ x: 40, y: 400, w: 18, h: 18 }, { w: 300, h: 2000 }, view, 8, 12);
expect('a bubble taller than the window is held to it and may scroll', tall.y >= 12 && tall.maxH === view.h - 24);

const failed = failures();
console.log(failed ? `layout selftest: ${failed} failed` : 'layout selftest: ok');
process.exit(failed ? 1 : 0);
