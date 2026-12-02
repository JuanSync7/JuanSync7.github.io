// Proves the Meltdown rules engine: the shoe is always whole, each scoring rule does what the
// house rules say, and thousands of random games end. Usage: npx tsx scripts/games/pits-selftest.ts
import { auditShoe, buildShoe, seededRng, shuffle } from '../../src/lib/games/pits/deck';
import { actFor } from '../../src/lib/games/pits/auto';
import { choose, newGame, play, removePlayer } from '../../src/lib/games/pits/engine';
import { cleanCode, cleanSettings, makeCode, parseIntent } from '../../src/lib/games/pits/protocol';
import { act, join, openRoom, start, viewFor } from '../../src/lib/games/pits/room';
import { iceFrom } from '../../src/lib/games/pits/transport';
import { DEFAULT_SETTINGS, type Card, type GameState, type Rank, type Settings } from '../../src/lib/games/pits/types';

let failed = 0;
function expect(name: string, ok: boolean, detail = ''): void {
  if (!ok) failed += 1;
  console.log(`pits selftest: ${ok ? 'ok' : 'FAILED'} - ${name}${ok || !detail ? '' : ` (${detail})`}`);
}

const seats = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `P${i}` }));

/** A dealt game with the current player's hand swapped for the ranks asked for, shoe kept whole. */
function rigged(settings: Partial<Settings>, n: number, ranks: Rank[]): GameState {
  const g = newGame({ ...DEFAULT_SETTINGS, ...settings }, seats(n), seededRng(7));
  g.turn = 0;
  const me = g.players[0];
  if (!me) throw new Error('no player');
  g.deck.push(...me.hand);
  me.hand = [];
  for (const rank of ranks) {
    const at = g.deck.findIndex((c) => c.rank === rank);
    const [card] = g.deck.splice(at, 1);
    if (card) me.hand.push(card);
  }
  return g;
}
const cardOf = (g: GameState, rank: Rank): Card => {
  const c = g.players[g.turn]?.hand.find((x) => x.rank === rank);
  if (!c) throw new Error(`no ${rank} in hand`);
  return c;
};
/** Put a pit at a total by moving real cards from the draw pile onto it. */
function load(g: GameState, pitId: string, ranks: Rank[]): void {
  const pit = g.pits.find((p) => p.id === pitId);
  if (!pit) throw new Error('no pit');
  for (const rank of ranks) {
    const at = g.deck.findIndex((c) => c.rank === rank);
    const [card] = g.deck.splice(at, 1);
    if (!card) throw new Error('no card');
    const value = rank === 'K' ? 10 : Number(rank);
    pit.cards.push({ ...card, value, by: 'p1' });
    pit.total += value;
  }
}
const rng = seededRng(11);

// 1. The shoe.
for (const decks of [1, 2, 4]) {
  const shoe = shuffle(buildShoe(decks), seededRng(decks));
  expect(`${decks} deck(s) hold ${decks * 52} cards, each exactly once`, shoe.length === decks * 52 && new Set(shoe.map((c) => c.id)).size === decks * 52);
  expect(`${decks} deck(s) hold ${decks * 4} of every rank`, ['A', '7', 'K'].every((r) => shoe.filter((c) => c.rank === r).length === decks * 4));
}
expect('seven players are dealt from two decks', newGame(DEFAULT_SETTINGS, seats(7), rng).settings.decks === 2);

// 2. Each scoring rule.
let g = rigged({}, 3, ['5', 'K', '2', '3']);
load(g, 'p0', ['K', '6']);
play(g, 'p0', cardOf(g, '5').id, 'p0', 1, rng);
expect('a meltdown on your own core lands on you at once and clears it', g.players[0]?.lives === 4 && g.pits[0]?.total === 0 && g.players[0]?.hand.length === 4);
expect('the turn passes on', g.turn === 1 && g.phase === 'play' && auditShoe(g).length === 0);

g = rigged({}, 3, ['5', 'K', '2', '3']);
load(g, 'p1', ['K', '6']);
play(g, 'p0', cardOf(g, '5').id, 'p1', 1, rng);
expect("a meltdown on an opponent's core is aimed at them and waits", g.phase === 'react' && g.react?.victim === 'p1' && g.players[1]?.lives === 5 && auditShoe(g).length === 0);
expect('nobody plays a normal card while it is in flight', !play(g, 'p0', g.players[0]?.hand[0]?.id ?? '', 'mid-0', 1, rng).ok);
actFor(g, rng);
expect('when the clock runs out it lands on them', g.players[1]?.lives === 4 && g.players[0]?.lives === 5 && g.players[0]?.stats.hits === 1 && g.phase === 'play' && g.turn === 1);

g = rigged({}, 3, ['5', 'K', '2', '3']);
load(g, 'p1', ['K', '6']);
play(g, 'p0', cardOf(g, 'K').id, 'p1', 1, rng);
expect('an overload costs the player who pushed it, whoever owns the core', g.players[0]?.lives === 4 && g.players[1]?.lives === 5 && g.pits[1]?.total === 0);

g = rigged({}, 3, ['5', 'K', '2', '3']);
load(g, 'mid-0', ['K', '6']);
play(g, 'p0', cardOf(g, '5').id, 'mid-0', 1, rng);
expect('a meltdown on a shared core waits for a choice', g.phase === 'choose' && g.chooser === 'p0' && auditShoe(g).length === 0);
expect('nobody else may choose', !choose(g, 'p1', 'p0', rng).ok);
choose(g, 'p0', 'p2', rng);
expect('the chosen player is given the chance to pass it on', g.phase === 'react' && g.react?.victim === 'p2');
actFor(g, rng);
expect('and pays if they do not', g.players[2]?.lives === 4 && g.phase === 'play' && g.turn === 1 && g.pits.find((p) => p.id === 'mid-0')?.total === 0);

// Passing it on: the chain reaction.
/** Give a player one card of a rank, shoe kept whole. */
function hand(game: GameState, seat: number, rank: Rank): Card {
  const p = game.players[seat];
  const at = game.deck.findIndex((c) => c.rank === rank);
  const [card] = game.deck.splice(at, 1);
  if (!p || !card) throw new Error('cannot rig the hand');
  game.deck.push(...p.hand.splice(0, 1));
  p.hand.push(card);
  return card;
}
g = rigged({}, 3, ['5', 'K', '2', '3']);
load(g, 'p1', ['K', '6']);
load(g, 'p2', ['K', '6']);
const pass = hand(g, 1, '5');
const dud = hand(g, 1, '2');
play(g, 'p0', cardOf(g, '5').id, 'p1', 1, rng);
expect('a card that does not make 21 does not pass it on', !play(g, 'p1', dud.id, 'p2', 1, rng).ok && g.react?.victim === 'p1');
expect('nor does a card on your own core', !play(g, 'p1', pass.id, 'p1', 1, rng).ok);
expect('nor may anyone else pass it on for you', !play(g, 'p2', g.players[2]?.hand[0]?.id ?? '', 'p0', 1, rng).ok);
play(g, 'p1', pass.id, 'p2', 1, rng);
expect('a card that takes another core to 21 passes the blast to its owner', g.react?.victim === 'p2' && g.react.by === 'p1' && g.pits[1]?.total === 0 && g.players[1]?.hand.length === 4);
expect('that is a chain reaction of 2', g.chain === 2 && g.log.some((e) => e.kind === 'chain' && e.total === 2) && auditShoe(g).length === 0);
actFor(g, rng);
expect('the last player in the chain pays, and only they do', g.players[2]?.lives === 4 && g.players[1]?.lives === 5 && g.players[0]?.lives === 5 && g.players[1]?.stats.hits === 1);
expect('the turn then passes on from whoever started it', g.turn === 1 && g.phase === 'play');
play(g, 'p1', g.players[1]?.hand.find((c) => c.rank !== 'A')?.id ?? '', 'mid-0', 1, rng);
expect('a turn without a meltdown ends the chain', g.chain === 0);

g = rigged({}, 3, ['5', 'K', '2', '3']);
load(g, 'p1', ['K', '6']);
load(g, 'p2', ['K', '6']);
const late = hand(g, 1, '5');
play(g, 'p0', cardOf(g, '5').id, 'p1', 1, rng);
const yieldRoom = { ...openRoom('ABCDE', 'p0', 'P0'), game: g };
yieldRoom.seats.push({ id: 'p1', name: 'P1', connected: true, lost: 0, won: 0 }, { id: 'p2', name: 'P2', connected: true, lost: 0, won: 0 });
act(yieldRoom, 'p1', { t: 'yield' }, rng);
expect('choosing to take it shows to nobody else, and nothing lands yet', g.phase === 'react' && viewFor(yieldRoom, 'p1').table?.react?.yielded === true && viewFor(yieldRoom, 'p2').table?.react?.yielded === false);
expect('having chosen to take it, you cannot pass it on after all', !play(g, 'p1', late.id, 'p2', 1, rng).ok);
actFor(g, rng);
expect('it lands when the clock runs out', g.players[1]?.lives === 4);

g = rigged({}, 2, ['A', 'K', '2', '3']);
load(g, 'p1', ['K']);
play(g, 'p0', cardOf(g, 'A').id, 'p1', 11, rng);
actFor(g, rng);
expect('an ace played as 11 makes a meltdown from 10', g.players[1]?.lives === 4);
g = rigged({ aceHigh: false }, 2, ['A', 'K', '2', '3']);
load(g, 'p1', ['K']);
play(g, 'p0', cardOf(g, 'A').id, 'p1', 11, rng);
expect('with aces fixed at 1, an ace on 10 makes 11', g.pits[1]?.total === 11 && g.players[1]?.lives === 5);

g = rigged({}, 3, ['5', 'K', '2', '3']);
actFor(g, rng);
expect('out of time on a turn: the table plays one of your cards', g.players[0]?.hand.length === 4 && g.log.some((e) => e.kind === 'timeout' && e.target === 'p0') && auditShoe(g).length === 0);
g = rigged({}, 3, ['5', 'K', '2', '3']);
load(g, 'mid-0', ['K', '6']);
play(g, 'p0', cardOf(g, '5').id, 'mid-0', 1, rng);
actFor(g, rng);
expect('out of time while choosing who it lands on: it lands on you', g.phase === 'play' && g.players[0]?.lives === 4 && g.turn === 1);
expect(
  'timers take a usual length or a custom one inside their range, and nothing else',
  cleanSettings({ turnSeconds: 30, reactSeconds: 5 }).turnSeconds === 30 &&
    cleanSettings({ turnSeconds: 47, reactSeconds: 20 }).turnSeconds === 47 &&
    cleanSettings({ turnSeconds: 47, reactSeconds: 20 }).reactSeconds === 20 &&
    cleanSettings({ turnSeconds: 2, reactSeconds: 99 }).turnSeconds === 0 &&
    cleanSettings({ turnSeconds: 12.5 }).turnSeconds === 0 &&
    cleanSettings({ reactSeconds: 99 }).reactSeconds === 8 &&
    cleanSettings({ reactSeconds: 1 }).reactSeconds === 8,
);

g = rigged({}, 2, ['5', 'K', '2', '3']);
expect('playing out of turn is refused', !play(g, 'p1', g.players[1]?.hand[0]?.id ?? '', 'p1', 1, rng).ok);
expect("a card you don't hold is refused", !play(g, 'p0', '0-ZZ', 'p0', 1, rng).ok);

g = rigged({ lives: 1 }, 3, ['5', 'K', '2', '3']);
load(g, 'p1', ['K', '6']);
play(g, 'p0', cardOf(g, '5').id, 'p1', 1, rng);
actFor(g, rng);
expect('first out ends the round with a loser', g.phase === 'over' && g.loser === 'p1');

g = rigged({ lives: 1, end: 'last-standing' }, 3, ['5', 'K', '2', '3']);
load(g, 'p1', ['K', '6']);
play(g, 'p0', cardOf(g, '5').id, 'p1', 1, rng);
actFor(g, rng);
expect('last one standing plays on, without the core of whoever is out', g.phase === 'play' && g.pits.length === 4 && g.turn === 2 && auditShoe(g).length === 0);
removePlayer(g, 'p2', rng);
expect('the last player left wins', g.phase === 'over' && g.winner === 'p0' && auditShoe(g).length === 0);

g = rigged({}, 3, ['5', 'K', '2', '3']);
load(g, 'p1', ['K', '6']);
play(g, 'p0', cardOf(g, '5').id, 'p1', 1, rng);
removePlayer(g, 'p1', rng);
expect('a player who leaves with a meltdown aimed at them takes it with them', g.phase === 'play' && g.react === null && g.turn === 2 && auditShoe(g).length === 0);

// 3. Random games: every one ends, and the shoe is whole after every move.
let games = 0;
let moves = 0;
let reshuffles = 0;
let passes = 0;
const problems = new Set<string>();
for (let seed = 1; seed <= 600; seed++) {
  const r = seededRng(seed);
  const settings: Settings = { maxPlayers: 8, lives: 1 + r(6), decks: 1 + r(4), shoe: r(2) ? 'cut' : 'empty', end: r(2) ? 'last-standing' : 'first-out', aceHigh: r(2) === 1 };
  const game = newGame(settings, seats(2 + r(7)), r);
  let guard = 0;
  while (game.phase !== 'over' && guard++ < 20000) {
    const before = { deck: game.deck.length, shuffles: game.shuffles };
    if (game.phase === 'react') {
      const v = game.players.find((p) => p.id === game.react?.victim);
      let passed = false;
      if (v && r(3)) for (const c of [...v.hand]) for (const pit of game.pits) passed ||= play(game, v.id, c.id, pit.id, r(2) ? 11 : 1, r).ok;
      if (passed) passes += 1;
      else actFor(game, r);
    } else if (game.phase === 'choose') {
      const live = game.players.filter((p) => !p.out);
      choose(game, game.chooser ?? '', live[r(live.length)]?.id ?? '', r);
    } else {
      const p = game.players[game.turn];
      const card = p?.hand[r(p.hand.length)];
      const pit = game.pits[r(game.pits.length)];
      if (!p || !card || !pit) problems.add(`seed ${seed}: nobody can move`);
      else if (!play(game, p.id, card.id, pit.id, r(2) ? 11 : 1, r).ok) problems.add(`seed ${seed}: a legal move was refused`);
    }
    moves += 1;
    for (const issue of auditShoe(game)) problems.add(`seed ${seed}: ${issue}`);
    if (game.players.some((p) => p.hand.length > 4 || p.lives < 0)) problems.add(`seed ${seed}: a hand over four or lives under zero`);
    if (game.shuffles > before.shuffles) {
      reshuffles += 1;
      if (settings.shoe === 'empty' && before.deck >= 4) problems.add(`seed ${seed}: reshuffled with ${before.deck} cards still to draw`);
    }
    if (game.cut !== null && game.deck.length <= game.cut && game.discard.length > 0 && game.phase === 'play') problems.add(`seed ${seed}: drew past the cut card`);
  }
  if (game.phase !== 'over') problems.add(`seed ${seed}: did not end`);
  games += 1;
}
expect(`${games} random games, ${moves} moves, ${passes} meltdowns passed on, ${reshuffles} reshuffles: all ended with a whole shoe`, problems.size === 0 && passes > 0, [...problems].slice(0, 5).join('; '));

// 4. The room: what a seat sees, and what a guest may send.
const room = openRoom('ABCDE', 'host', 'Host');
join(room, 'guest', 'Guest');
start(room, rng);
const mine = viewFor(room, 'guest');
expect('a seat sees its own hand and only the size of the others', mine.table?.hand.length === 4 && !JSON.stringify(mine).includes(room.game?.players[0]?.hand[0]?.id ?? 'x'));
expect('the draw pile is never sent', !('deck' in (mine.table ?? {})));
expect('a guest cannot move for the host', !act(room, 'guest', { t: 'play', card: room.game?.players[0]?.hand[0]?.id ?? '', pit: 'host', ace: 1 }, rng).ok || room.game?.players[room.game.turn]?.id !== 'host');
expect('junk from a guest is dropped', parseIntent({ t: 'play', card: 5 }) === null && parseIntent('x') === null && parseIntent({ t: 'start' }) === null);
expect('settings are held inside their limits', cleanSettings({ lives: 99, decks: 0, maxPlayers: 8 }).lives === 10 && cleanSettings({ maxPlayers: 8, decks: 1 }).decks === 2);
expect('a room code is five unambiguous characters', /^[A-HJ-KM-NP-Z2-9]{5}$/.test(makeCode(rng)) && cleanCode(' ab-c0de1f ') === 'ABCDE');

const relayed = iceFrom({ iceServers: [{ urls: ['turn:relay.example:3478'], username: 'u', credential: 'c' }, { urls: 5 }, 'x', { urls: 'stun:stun.example:3478', credential: 7 }] });
expect(
  'a relay answer keeps only servers with addresses and text credentials',
  relayed.length === 2 && relayed[0]?.username === 'u' && relayed[1]?.credential === undefined && iceFrom({ iceServers: { urls: 'turn:one.example' } }).length === 1 && iceFrom('nope').length === 0 && iceFrom({}).length === 0,
);

if (failed) {
  console.error(`pits selftest: ${failed} failed`);
  process.exit(1);
}
