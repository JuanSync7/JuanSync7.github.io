// Proves the layout kernels the game page stands on, and that every rule drawing stands on its
// ground line (no foot ring or mark reaching it). Seat tags: every seat's tag faces out of
// the table (over a back seat, under a front one, beside a seat at either end) on the plants the
// game draws. Pop-ups: a bubble opens under its anchor when it fits, over it when it does not,
// and is pushed in from every edge of the window. Usage: npx tsx scripts/games/layout-selftest.ts
import { bakePlant } from '../../src/figures/kit/cards/plantbake';
import { LIMITS } from '../../src/lib/games/pits/types';
import { placePop } from '../../src/lib/ui/place-pop';
import { seatTags, sideOf } from '../../src/lib/games/seat-tag';
import { TUTORIAL } from '../../src/figures/kit/cards/tutorial';
import { SETTING_ART } from '../../src/figures/kit/cards/settingart';
import { bakeTeams } from '../../src/figures/kit/cards/plantbake';
import { lineTags } from '../../src/lib/games/seat-tag';
import { ground } from '../../src/figures/kit/cards/tutorialparts';
import type { Drawing } from '../../src/figures/kit/cards/tutorialparts';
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

// A team battle's plant: a line of reactors and a health silo along each edge, its tags leaning out of the
// table by the half step between neighbours, so that none meets the next.
const LEANS = ['bottom-left', 'top-left', 'top-right', 'bottom-right'];
for (const [teams, size] of [
  [2, 2],
  [2, 3],
  [2, 4],
  [3, 2],
  [4, 2],
] as const) {
  const sheet = bakeTeams(teams, size);
  const lines = Array.from({ length: teams }, (_, t) => {
    const silo = sheet.health[t];
    return [...sheet.seats.slice(t * size, (t + 1) * size), ...(silo ? [silo] : [])];
  });
  const want = teams === 2 ? ['bottom-left', 'top-right'] : LEANS.slice(0, teams);
  const tags = lines.map((line, t) => lineTags(line, sheet.shared[t]?.floor ?? [50, 30], sheet.foot, sheet.foot * 0.35));
  expect(
    `${teams} teams of ${size}: every silo is drawn, and each line's tags lean out of the table, yours at the front left`,
    sheet.seats.length === teams * size &&
      sheet.health.length === teams &&
      sheet.shared.length === teams &&
      tags.every((line, t) => line.every((tag) => tag.side === want[t] && (tag.room ?? 0) > 6)),
    JSON.stringify(tags.map((l) => l.map((t) => [t.side, Math.round(t.room ?? 0)]))),
  );
  const straight = lines.every((line) =>
    line.every((p, i) => {
      const q = line[i + 1];
      return !q || Math.abs(Math.abs((q.floor[1] - p.floor[1]) / (q.floor[0] - p.floor[0])) - 0.5) < 0.12;
    }),
  );
  expect(`${teams} teams of ${size}: each team stands in one straight line`, straight);
}

// 2. Rule drawings stand on their ground line: no mark over the line's span reaches it (R-GAME-63).
const nums = (d: string) => (d.match(/-?\d*\.?\d+/g) ?? []).map(Number);
function touchesGround(drawing: Drawing): string[] {
  const out: string[] = [];
  for (const g of drawing.art.filter((m) => m.role === 'hatch')) {
    const [x0 = 0, y = 0, x1 = 0, y1] = nums(g.d);
    if (nums(g.d).length !== 4 || y !== y1) continue;
    for (const m of drawing.art) {
      if (m === g) continue;
      const n = nums(m.d);
      for (let i = 0; i + 1 < n.length; i += 2)
        if ((n[i] ?? 0) >= x0 && (n[i] ?? 0) <= x1 && (n[i + 1] ?? 0) > y - 0.6) {
          out.push(m.role);
          break;
        }
    }
  }
  return out;
}
for (const [id, drawing] of Object.entries({ ...TUTORIAL, ...SETTING_ART }))
  expect(`the ${id} drawing: nothing reaches its ground line`, touchesGround(drawing).length === 0);
expect(
  'the ground check finds a foot ring on the line',
  touchesGround({ ...TUTORIAL.play, art: [...TUTORIAL.play.art, ground(40)] }).length > 0,
);

// 3. Pop-ups.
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
