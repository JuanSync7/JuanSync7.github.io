// Proves the impossible Meltdown bot: that it counts only what a player could have seen, never
// reads a hand or the shoe, takes a round-ending meltdown, and passes a meltdown on.
// Usage: npx tsx scripts/games/think-selftest.ts
import { botMove } from '../../src/lib/games/pits/bot';
import { finishChance, imagine, unseen } from '../../src/lib/games/pits/count';
import { auditShoe, seededRng } from '../../src/lib/games/pits/deck';
import { play, removePlayer } from '../../src/lib/games/pits/engine';
import { reshuffle } from '../../src/lib/games/pits/flow';
import { cardOf, expect, failures, load, rigged } from './rig';

const ids = (cards: readonly { id: string }[]): string => cards.map((c) => c.id).join(',');

// What it counts.
let g = rigged({ botLevel: 'impossible' }, 3, ['K', '5', '2', '3']);
load(g, 'p1', ['K', '6']);
const pool = unseen(g, 'p0');
const shown = [...(g.players[0]?.hand ?? []), ...g.pits.flatMap((p) => p.cards)];
expect(
  'it counts as unseen every card but its own hand and what is on the cores',
  pool.length === g.settings.decks * 52 - shown.length && shown.every((c) => !pool.some((u) => u.id === c.id)),
);
expect(
  'the chance of a finisher comes from the unseen cards',
  finishChance(pool, 16, true) === pool.filter((c) => c.rank === '5').length / pool.length,
);
g = rigged({ botLevel: 'impossible', end: 'last-standing' }, 3, ['K', '5', '2', '3']);
const leaver = [...(g.players[2]?.hand ?? [])];
removePlayer(g, 'p2', seededRng(1));
expect(
  'a hand put face down by a player who left stays unseen, though it lies on the discards',
  leaver.every((c) => g.discard.some((d) => d.id === c.id) && unseen(g, 'p0').some((u) => u.id === c.id)),
);
reshuffle(g, seededRng(2));
expect('a reshuffle forgets the face-down cards', (g.blind ?? []).length === 0);

// What it imagines is a whole, legal table that keeps everything it knows.
g = rigged({ botLevel: 'impossible', shoe: 'cut' }, 4, ['K', '5', '2', '3']);
load(g, 'mid-0', ['9', '4']);
const t = imagine(g, 'p0', 99);
expect(
  'an imagined table keeps its own hand, the cores and the hand sizes, and the shoe stays whole',
  ids(t.players[0]?.hand ?? []) === ids(g.players[0]?.hand ?? []) &&
    JSON.stringify(t.pits) === JSON.stringify(g.pits) &&
    t.players.every((p, i) => p.hand.length === g.players[i]?.hand.length) &&
    auditShoe(t).length === 0,
);

// It never reads another hand or the shoe: moving the hidden cards about changes nothing.
g = rigged({ botLevel: 'impossible' }, 4, ['K', '7', '2', '3']);
load(g, 'p1', ['K', '2']);
load(g, 'p2', ['9', '5']);
const first = JSON.stringify(botMove(g, 'p0', seededRng(5)));
const p1 = g.players[1];
const p3 = g.players[3];
if (p1 && p3) [p1.hand, p3.hand] = [p3.hand, p1.hand];
g.deck.reverse();
const swapped = g.deck.splice(0, 2);
g.deck.push(...(p1?.hand.splice(0, 2, ...swapped) ?? []));
expect('it does not look at other hands or the shoe', first === JSON.stringify(botMove(g, 'p0', seededRng(5))));

// It ends a round it can end, on the player who would go out.
g = rigged({ botLevel: 'impossible', lives: 3 }, 3, ['K', '5', '2', '3']);
load(g, 'p2', ['K', '6']);
const weak = g.players[2];
if (weak) weak.lives = 1;
const end = botMove(g, 'p0', seededRng(3));
expect(
  'it lands the meltdown that puts a player out',
  end?.t === 'play' && end.pit === 'p2' && end.card === cardOf(g, '5').id,
);

// Aimed at, it passes the meltdown on when it holds the card.
g = rigged({ botLevel: 'impossible' }, 3, ['K', '9', '2', '3']);
load(g, 'p1', ['K', '2']);
load(g, 'p2', ['K', '2']);
play(g, 'p0', cardOf(g, '9').id, 'p1', 1, seededRng(4));
const aimed = g.players[1];
const at = g.deck.findIndex((c) => c.rank === '9');
const [nine] = g.deck.splice(at, 1);
const given = aimed?.hand.shift();
if (aimed && nine && given) {
  aimed.hand.unshift(nine);
  g.deck.push(given);
}
const passed = botMove(g, 'p1', seededRng(6), 'impossible');
expect('it passes a meltdown on when it can', passed?.t === 'play' && passed.pit === 'p2');

process.exit(failures() ? 1 : 0);
