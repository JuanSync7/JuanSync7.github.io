// Proves Meltdown's shoe: the shuffle is uniform (every card equally likely in every place, with the
// browser's secure source), every reshuffle takes back every cleared card with the rest of the pile,
// the host's cut card and shared reactors are held to their limits.
// Usage: npx tsx scripts/games/shoe-selftest.ts
import { actFor } from '../../src/lib/games/pits/auto';
import { auditShoe, buildShoe, placeCut, secureRng, seededRng, shuffle } from '../../src/lib/games/pits/deck';
import { newGame } from '../../src/lib/games/pits/engine';
import { reshuffle } from '../../src/lib/games/pits/flow';
import { cleanSettings } from '../../src/lib/games/pits/protocol';
import { DEFAULT_SETTINGS, LIMITS } from '../../src/lib/games/pits/types';
import { expect, failures, seats } from './rig';

// 1. The secure source is uniform for awkward sizes (no modulo bias).
for (const n of [3, 7, 52]) {
  const draws = 70_000;
  const counts = new Array<number>(n).fill(0);
  for (let i = 0; i < draws; i++) {
    const v = secureRng(n);
    counts[v] = (counts[v] ?? 0) + 1;
  }
  const want = draws / n;
  const chi = counts.reduce((a, c) => a + (c - want) ** 2 / want, 0);
  // A chi-square with n-1 degrees of freedom has mean n-1 and spread sqrt(2(n-1)); six spreads is a
  // fault, not bad luck (about one run in a billion).
  const limit = n - 1 + 6 * Math.sqrt(2 * (n - 1));
  expect(`secureRng(${n}) is uniform (chi-square ${chi.toFixed(1)} under ${limit.toFixed(1)})`, chi < limit);
}

// 2. The shuffle puts every card in every place equally often: a 52 x 52 table of where each card
//    landed, over many shuffles of one deck.
{
  const deck = buildShoe(1);
  const rounds = 26_000;
  const where = deck.map(() => new Array<number>(deck.length).fill(0));
  const index = new Map(deck.map((c, i) => [c.id, i]));
  for (let r = 0; r < rounds; r++) {
    shuffle([...deck], secureRng).forEach((c, place) => {
      const row = where[index.get(c.id) ?? 0];
      if (row) row[place] = (row[place] ?? 0) + 1;
    });
  }
  const want = rounds / deck.length;
  let chi = 0;
  for (const row of where) for (const c of row) chi += (c - want) ** 2 / want;
  const dof = (deck.length - 1) ** 2;
  const limit = dof + 6 * Math.sqrt(2 * dof);
  expect(
    `Fisher-Yates on the secure source is uniform over places (chi-square ${chi.toFixed(0)} under ${limit.toFixed(0)})`,
    chi < limit,
  );
  const fixed = shuffle([...deck], seededRng(5))
    .map((c) => c.id)
    .join();
  expect(
    'a seeded shuffle replays exactly',
    fixed ===
      shuffle([...deck], seededRng(5))
        .map((c) => c.id)
        .join(),
  );
}

// 3. A reshuffle takes back every cleared card and the rest of the pile, in a new order, and leaves
//    the cleared pile empty; in whole rounds the shoe stays whole through every one.
{
  const g = newGame({ ...DEFAULT_SETTINGS, shoe: 'cut' }, seats(4), seededRng(3));
  g.discard.push(...g.deck.splice(0, 20));
  const before = [...g.deck, ...g.discard].map((c) => c.id);
  reshuffle(g, secureRng);
  const after = g.deck.map((c) => c.id);
  expect(
    'a reshuffle puts every cleared card and the rest of the pile back, reordered',
    g.discard.length === 0 &&
      after.length === before.length &&
      new Set(after).size === after.length &&
      after.every((id) => before.includes(id)) &&
      after.join() !== before.join(),
  );
}
for (const shoe of ['empty', 'cut'] as const) {
  const rng = seededRng(shoe === 'cut' ? 9 : 4);
  const g = newGame(
    { ...DEFAULT_SETTINGS, shoe, lives: 10, end: 'last-standing', cutAt: shoe === 'cut' ? 12 : 0 },
    seats(4),
    rng,
  );
  let whole = true;
  for (let move = 0; move < 3000 && g.phase !== 'over'; move++) {
    actFor(g, rng);
    if (auditShoe(g).length) whole = false;
  }
  expect(
    `${shoe}: ${g.shuffles - 1} reshuffles in a long round, the shoe whole after every move`,
    g.shuffles > 3 && whole,
  );
}

// 4. The host's cut card and shared reactors.
expect('a named cut card sits at that many cards left', placeCut(100, seededRng(1), 20) === 20);
expect('a named cut card is held to half a small pile', placeCut(30, seededRng(1), 20) === 15);
const random = Array.from({ length: 200 }, (_, i) => placeCut(100, seededRng(i)));
expect(
  'a random cut card falls in the last 15 to 30% of the pile',
  random.every((c) => c >= 15 && c <= 30) && new Set(random).size > 8,
);
expect(
  'the cut card setting is random, or a whole number of cards in its range',
  cleanSettings({ cutAt: 0 }).cutAt === 0 &&
    cleanSettings({ cutAt: 25 }).cutAt === 25 &&
    cleanSettings({ cutAt: 2 }).cutAt === DEFAULT_SETTINGS.cutAt &&
    cleanSettings({ cutAt: 7.5 }).cutAt === DEFAULT_SETTINGS.cutAt,
);
const cut = newGame({ ...DEFAULT_SETTINGS, shoe: 'cut', cutAt: 10 }, seats(3), seededRng(2));
expect('a new round puts the cut card where the host said', cut.cut === 10);
for (const n of [1, 2, 3, 4]) {
  const g = newGame({ ...DEFAULT_SETTINGS, shared: n }, seats(5), seededRng(n));
  const ids = g.pits.filter((p) => p.owner === null).map((p) => p.id);
  expect(
    `${n} shared reactor(s) are dealt`,
    ids.length === n && ids.every((id, i) => id === `mid-${i}`) && auditShoe(g).length === 0,
  );
}
expect(
  'shared reactors are held to their limits',
  cleanSettings({ shared: 9 }).shared === LIMITS.shared[1] &&
    cleanSettings({ shared: 0 }).shared === LIMITS.shared[0] &&
    cleanSettings({}).shared === 2,
);

if (failures()) {
  console.error(`shoe selftest: ${failures()} failed`);
  process.exit(1);
}
