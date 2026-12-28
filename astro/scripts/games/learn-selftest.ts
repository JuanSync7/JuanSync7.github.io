// Proves Meltdown's house rules for chains and the play-by-play, and the beginner hints: a chain
// costs one life or one per meltdown as the host says, a new chain starts from one, a hidden
// play-by-play sends no card a player could count, and hints come sometimes, never as a move.
// Usage: npx tsx scripts/games/learn-selftest.ts
import { actFor } from '../../src/lib/games/pits/auto';
import { addBot } from '../../src/lib/games/pits/bots';
import { seededRng } from '../../src/lib/games/pits/deck';
import { play } from '../../src/lib/games/pits/engine';
import { freshMemory, HINTS, pickHint } from '../../src/lib/games/pits/hints';
import { cleanSettings } from '../../src/lib/games/pits/protocol';
import { openRoom, start } from '../../src/lib/games/pits/room';
import { viewFor } from '../../src/lib/games/pits/room-view';
import type { Card, GameState, Rank } from '../../src/lib/games/pits/types';
import { cardOf, expect, failures, load, rigged } from './rig';

const rng = seededRng(5);

/** Move a card of a rank from the draw pile into a player's hand. */
function give(g: GameState, pid: string, rank: Rank): Card {
  const at = g.deck.findIndex((c) => c.rank === rank);
  const [card] = g.deck.splice(at, 1);
  const p = g.players.find((x) => x.id === pid);
  if (!card || !p) throw new Error('no card');
  p.hand.push(card);
  return card;
}

/** A chain of two: p0 melts down p1's core, p1 passes it to p2, p2 takes it. p2's lives after. */
function chainOfTwo(cost: 'one' | 'each'): { lives: number; chain: number; g: GameState } {
  const g = rigged({ chainCost: cost, lives: 5 }, 3, ['9', '2', '3', '4']);
  load(g, 'p1', ['K', '2']);
  load(g, 'p2', ['K', '5']);
  play(g, 'p0', cardOf(g, '9').id, 'p1', 1, rng);
  const six = give(g, 'p1', '6');
  play(g, 'p1', six.id, 'p2', 1, rng);
  const chain = g.chain;
  actFor(g, rng);
  return { lives: g.players[2]?.lives ?? -1, chain, g };
}
const one = chainOfTwo('one');
const each = chainOfTwo('each');
expect(`a chain of ${one.chain} costs one life by default`, one.chain === 2 && one.lives === 4);
expect('a chain costs a life per meltdown when the host says so', each.lives === 3);
{
  const g = each.g;
  const turn = g.players[g.turn];
  const pid = turn?.id ?? '';
  const target = g.players.find((p) => p.id !== pid && !p.out);
  const pit = g.pits.find((p) => p.owner === target?.id);
  if (pit && turn) {
    pit.total = 11;
    const ten = give(g, pid, 'K');
    play(g, pid, ten.id, pit.id, 1, rng);
  }
  expect('a meltdown made on a turn starts a new chain at one', g.chain === 1);
}
expect('a chain cannot take more lives than a player has', (() => {
  const g = chainOfTwo('each').g;
  return g.players.every((p) => p.lives >= 0);
})());

// The play-by-play, hidden: no card or total in a play, one card per core.
{
  const room = openRoom('LEARN', 'me', 'Me');
  addBot(room);
  room.settings = cleanSettings({ ...room.settings, playByPlay: false });
  start(room, rng);
  const g = room.game;
  for (let i = 0; g && i < 12 && g.phase === 'play'; i++) actFor(g, rng);
  const table = viewFor(room, 'me').table;
  const plays = table?.log.filter((e) => e.kind === 'play') ?? [];
  expect(
    'a hidden play-by-play sends who played where, not the card or the total',
    plays.length > 0 && plays.every((e) => e.card === undefined && e.total === undefined && e.pit !== undefined),
  );
  expect('a hidden play-by-play shows each core with only its top card', (table?.pits ?? []).every((p) => p.cards.length <= 1));
  // A round keeps the rules it was dealt with: turning the play-by-play on now changes nothing.
  room.settings = cleanSettings({ ...room.settings, playByPlay: true });
  expect('a round keeps the play-by-play it was dealt with', viewFor(room, 'me').table?.log.every((e) => e.kind !== 'play' || e.card === undefined) === true);
  const shown = openRoom('SHOWN', 'me', 'Me');
  addBot(shown);
  start(shown, rng);
  for (let i = 0; shown.game && i < 6 && shown.game.phase === 'play'; i++) actFor(shown.game, rng);
  expect('a shown play-by-play keeps every card', viewFor(shown, 'me').table?.log.some((e) => e.kind === 'play' && e.card !== undefined) === true);
}
expect('the play-by-play is shown and a chain costs one life unless the host says otherwise', cleanSettings({}).playByPlay && cleanSettings({}).chainCost === 'one' && cleanSettings({ chainCost: 'x' }).chainCost === 'one');

// Hints: a small card drawn earns a small-card hint, a slow turn and a meltdown always may, quiet
// turns pass between the others, and no hint names a card to play on a reactor.
const small = { rank: '3', suit: 'S', id: 's3' } as const satisfies Card;
const big = { rank: 'K', suit: 'S', id: 'sK' } as const satisfies Card;
let mem = freshMemory();
const first = pickHint({ drawn: [small], turn: true, fire: false, slow: false }, mem, 0.9);
expect('the first turn gets a hint, about the small card drawn', first.text !== null && HINTS.small.includes(first.text));
mem = first.mem;
const next = pickHint({ drawn: [big], turn: true, fire: false, slow: false }, mem, 0.1);
expect('the next turn is quiet', next.text === null);
expect('a meltdown aimed at a beginner always gets a hint', pickHint({ drawn: [], turn: false, fire: true, slow: false }, next.mem, 0.99).text !== null);
let shown = 0;
let m = freshMemory();
for (let i = 0; i < 200; i++) {
  const got = pickHint({ drawn: [big], turn: true, fire: false, slow: false }, m, (i * 0.37) % 1);
  m = got.mem;
  if (got.text) shown += 1;
}
expect(`hints come on some turns, not all (${shown} of 200)`, shown > 20 && shown < 110);
const lines = Object.values(HINTS).flat();
expect('no hint names a card to play on a reactor', lines.every((t) => !/\bplay (your|the|a) [0-9JQKA]+ on\b/i.test(t)));

if (failures()) {
  console.error(`learn selftest: ${failures()} failed`);
  process.exit(1);
}
