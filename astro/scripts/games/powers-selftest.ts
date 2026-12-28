// Proves the power cards of Meltdown: what each does to a play, swapping and its limits, who sees them,
// turning them on and off mid-round, that none is ever lost over whole rounds, and that every level of
// bot plays them, the better the level the better. Usage: npx tsx scripts/games/powers-selftest.ts
import { actFor, take } from '../../src/lib/games/pits/auto';
import { botMove, toAct } from '../../src/lib/games/pits/bot';
import { auditShoe, seededRng } from '../../src/lib/games/pits/deck';
import { newGame, play } from '../../src/lib/games/pits/engine';
import { beat } from '../../src/lib/games/pits/flow';
import { landing, powerPack, type PowerKind } from '../../src/lib/games/pits/power-cards';
import { reaches, surges } from '../../src/lib/games/pits/power-odds';
import { auditPowers, swapPower } from '../../src/lib/games/pits/powers';
import { cleanSettings, parseIntent } from '../../src/lib/games/pits/protocol';
import { act, join, openRoom, setTeam, start } from '../../src/lib/games/pits/room';
import { viewFor } from '../../src/lib/games/pits/room-view';
import { applyRules } from '../../src/lib/games/pits/rules-change';
import { parseRoom } from '../../src/lib/games/pits/storage';
import { turnOrder } from '../../src/lib/games/pits/teams';
import { DEFAULT_SETTINGS, type BotLevel, type GameState, type Rank, type Settings } from '../../src/lib/games/pits/types';
import { POWER_LIST, POWER_TOTAL } from '../../src/data/power-words';
import { powerArt } from '../../src/figures/kit/cards/powerart';
import { lossRates } from './bots-tune';
import { cardOf, expect, failures, load, rigged } from './rig';
import { winRate } from './teams-tune';

const rng = seededRng(5);

/** The current player holding this power card (whoever or wherever it was gets theirs), the deck kept whole. */
function hold(g: GameState, kind: PowerKind, n = 0): void {
  const me = g.players[g.turn];
  const piles = g.powers;
  if (!me?.power || !piles) throw new Error('no power cards at this table');
  const is = (c: { kind: PowerKind; n: number }) => c.kind === kind && c.n === n;
  if (is(me.power)) return;
  const mine = me.power;
  const other = g.players.find((p) => p.power && is(p.power));
  if (other?.power) [me.power, other.power] = [other.power, mine];
  else {
    const at = piles.deck.findIndex(is);
    const [got] = piles.deck.splice(at, 1, mine);
    if (!got) throw new Error(`no ${kind}`);
    me.power = got;
  }
}
const table = (kind: PowerKind, n: number, ranks: Rank[], onPit: Rank[], settings: Partial<Settings> = {}, players = 3): GameState => {
  const g = rigged({ powers: true, ...settings }, players, ranks);
  hold(g, kind, n);
  load(g, 'p1', onPit);
  return g;
};
const pit = (g: GameState, id = 'p1') => g.pits.find((p) => p.id === id);
const whole = (g: GameState): boolean => !auditShoe(g).length && !auditPowers(g).length;

// 1. What each card does.
{
  const g = table('minus', 4, ['6', '2', '2', '3'], ['K', '9']);
  const was = g.players[0]?.power?.id;
  const done = play(g, 'p0', cardOf(g, '6').id, 'p1', 1, rng, 0);
  expect('a minus comes off before the card lands: 19 less 4 and a 6 is a meltdown', done.ok && g.phase === 'react' && pit(g)?.total === 21);
  expect('a played power card is replaced at once, and both decks are whole', g.players[0]?.power?.id !== was && Boolean(g.players[0]?.power) && whole(g));
  expect('the log says which power card was played', g.log.some((e) => e.kind === 'play' && e.power?.id === was));
}
{
  const g = table('minus', 5, ['6', '2', '2', '3'], ['3']);
  play(g, 'p0', cardOf(g, '6').id, 'p1', 1, rng, 0);
  expect('a minus never takes a reactor below 0', pit(g)?.total === 6 && whole(g));
}
{
  const g = table('half', 0, ['7', '2', '2', '3'], ['K', '9']);
  play(g, 'p0', cardOf(g, '7').id, 'p1', 1, rng, 0);
  expect('a half rounds down: 19 is 9, and a 7 makes 16', pit(g)?.total === 16 && whole(g));
}
{
  const g = table('double', 0, ['A', '7', '2', '3'], ['5']);
  play(g, 'p0', cardOf(g, '7').id, 'p1', 1, rng, 0);
  expect('a double counts the card twice', pit(g)?.total === 19 && whole(g));
  expect('a doubled ace counts 2, never 22', landing(5, { rank: 'A' }, 11, powerPack().find((c) => c.kind === 'double')).total === 7);
}
{
  const g = table('blank', 0, ['K', '2', '2', '3'], ['K', '6']);
  expect('a blank takes a number from 1 to 10 and nothing else', [0, 11, 2.5].every((n) => !play(g, 'p0', cardOf(g, 'K').id, 'p1', 1, rng, n).ok));
  play(g, 'p0', cardOf(g, 'K').id, 'p1', 1, rng, 5);
  expect('and counts for it', pit(g)?.total === 21 && g.phase === 'react' && whole(g));
}
for (const onPit of [[], ['K', '9']] as Rank[][]) {
  const g = table('full', 0, ['K', '2', '2', '3'], onPit);
  play(g, 'p0', cardOf(g, 'K').id, 'p1', 1, rng, 0);
  expect(`an instant 21 makes 21 from ${onPit.length ? 19 : 0}, and it can still be passed on`, pit(g)?.total === 21 && g.phase === 'react' && g.react?.victim === 'p1' && whole(g));
}
{
  const g = table('life', 0, ['2', '2', '3', '4'], []);
  const was = g.players[0]?.lives ?? 0;
  play(g, 'p0', cardOf(g, '2').id, 'p1', 1, rng, 0);
  expect('an extra life goes to whoever plays it', g.players[0]?.lives === was + 1 && g.log.some((e) => e.kind === 'life' && e.by === 'p0'));
}
{
  const g = table('skip', 0, ['2', '2', '3', '4'], []);
  play(g, 'p0', cardOf(g, '2').id, 'p1', 1, rng, 0);
  expect('a skip passes over the next player, once', g.players[g.turn]?.id === 'p2' && g.log.some((e) => e.kind === 'skip' && e.target === 'p1'));
  actFor(g, rng);
  const two = table('skip', 0, ['2', '2', '3', '4'], [], {}, 2);
  play(two, 'p0', cardOf(two, '2').id, 'p1', 1, rng, 0);
  expect('with two players, whoever plays a skip goes again', two.phase === 'play' && two.players[two.turn]?.id === 'p0');
}

// 2. When it may be played, and swapping it.
{
  const g = table('minus', 1, ['2', '2', '3', '4'], []);
  const was = { id: g.players[0]?.power?.id, beat: beat(g) };
  expect('nobody swaps out of turn', !swapPower(g, 'p1', rng).ok);
  expect('a player swaps on their turn, and the turn and its clock go on', swapPower(g, 'p0', rng).ok && g.players[g.turn]?.id === 'p0' && beat(g) === was.beat && g.players[0]?.power?.id !== was.id && whole(g));
  expect('one swap a turn', !swapPower(g, 'p0', rng).ok);
  expect('the new card waits for the next turn', !play(g, 'p0', cardOf(g, '2').id, 'p1', 1, rng, 0).ok);
  play(g, 'p0', cardOf(g, '2').id, 'p1', 1, rng);
  while (g.players[g.turn]?.id !== 'p0' && g.phase !== 'over') take(g, toAct(g) ?? '', null, rng);
  expect('and then it may be played or swapped', !g.swapped && Boolean(g.players[0]?.power));
}
{
  const g = table('full', 0, ['2', '2', '3', '4'], []);
  play(g, 'p0', cardOf(g, '2').id, 'p1', 1, rng, 0);
  const card = g.players[1]?.hand[0];
  expect('a power card never passes a meltdown on', g.phase === 'react' && card !== undefined && !play(g, 'p1', card.id, 'p2', 1, rng, 0).ok);
  const plain = rigged({}, 3, ['2', '2', '3', '4']);
  expect('a table without power cards has none to play or swap', !plain.powers && !play(plain, 'p0', cardOf(plain, '2').id, 'p1', 1, rng, 0).ok && !swapPower(plain, 'p0', rng).ok);
}

// 3. Who sees what, and what a guest may send.
{
  const room = openRoom('POWER', 'a', 'A');
  for (const id of ['b', 'c', 'd']) join(room, id, id);
  room.settings = { ...DEFAULT_SETTINGS, teams: 2, maxPlayers: 4, powers: true, playByPlay: false };
  ['a', 'b', 'c', 'd'].forEach((id, i) => setTeam(room, id, i % 2));
  start(room, rng);
  const v = viewFor(room, 'a');
  const held = (id: string) => v.seats.find((s) => s.id === id)?.power;
  expect('you see your own power card and your teammate’s, never a rival’s', Boolean(v.table?.power && held('c')) && !held('b') && !held('d'));
  expect('and how many are left, not which', v.table?.powerCount === POWER_TOTAL - 4 && !('powers' in (v.table ?? {})));
  const g = room.game;
  const id = g?.players[g.turn]?.id ?? '';
  expect('a guest’s swap goes through the room', act(room, id, { t: 'swap' }, rng).ok && viewFor(room, id).table?.swapped === true && viewFor(room, id === 'a' ? 'b' : 'a').table?.swapped === false);
  const swap = viewFor(room, 'b').table?.log.find((e) => e.kind === 'swap');
  expect('with the play-by-play off, a swap does not say what was let go', swap !== undefined && swap.power === undefined);
  expect('a saved room with power cards is read back', parseRoom(JSON.parse(JSON.stringify(room))) !== null);
  const broken = JSON.parse(JSON.stringify(room)) as typeof room;
  broken.game?.powers?.deck.pop();
  expect('and one with a power card missing is not', parseRoom(broken) === null);
}
const sent = parseIntent({ t: 'play', card: 'x', pit: 'p', ace: 1, boost: 4 });
expect('a play may carry a power card, a swap carries nothing, and a wrong boost is dropped', sent?.t === 'play' && sent.boost === 4 && parseIntent({ t: 'swap', x: 1 })?.t === 'swap' && !('boost' in (parseIntent({ t: 'play', card: 'x', pit: 'p', boost: '4' }) ?? {})));
expect('power cards are off unless a room says so', !cleanSettings({}).powers && cleanSettings({ powers: true }).powers && !cleanSettings({ powers: 'yes' }).powers);

// 4. New rules mid-round.
{
  const g = rigged({}, 3, ['2', '2', '3', '4']);
  applyRules(g, { ...g.settings, powers: true }, rng);
  expect('agreed mid-round, everyone still in is dealt one', g.players.every((p) => p.power) && whole(g));
  applyRules(g, { ...g.settings, powers: false }, rng);
  expect('and turned off, they all go', g.players.every((p) => !p.power) && !g.powers && whole(g));
}

// 5. Whole rounds: every kind is played, nothing is lost, every round ends.
const played = new Set<string>();
let bad = '';
for (let i = 0; i < 90 && !bad; i++) {
  const r = seededRng(900 + i);
  const teams = i % 2 ? 2 : 0;
  const level = (['easy', 'medium', 'hard'] as const)[i % 3] ?? 'hard';
  const people = turnOrder([0, 1, 2, 3].map((k) => ({ id: `p${k}`, name: `P${k}`, team: k % 2 })), teams);
  const g = newGame({ ...DEFAULT_SETTINGS, lives: 2, powers: true, teams, maxPlayers: 4 }, people, r);
  let n = 0;
  for (; g.phase !== 'over' && n < 3000 && !bad; n++) {
    const pid = toAct(g) ?? '';
    // One seat plays at random, so states no bot would make are met too.
    const done = take(g, pid, pid === 'p0' && i % 5 === 0 ? null : botMove(g, pid, r, level), r);
    for (const e of g.log.slice(-4)) if (e.kind === 'play' && e.power) played.add(e.power.kind);
    if (!done.ok) bad = `round ${i}: ${done.error}`;
    else if (!whole(g)) bad = `round ${i}: ${[...auditShoe(g), ...auditPowers(g)].join('; ')}`;
  }
  if (n >= 3000) bad = `round ${i} does not end`;
}
expect('90 whole rounds: no card of either deck is lost and every round ends', !bad, bad);
expect('and every kind of power card is played in them', played.size === POWER_LIST.length, [...played].join());

// 6. The bots: what they reckon with, and that a better level plays them better.
const plain = Array.from({ length: 12 }, (_, n) => (n === 0 || n === 11 ? 0 : n === 10 ? 4 / 13 : 1 / 13));
const surge = surges(plain);
expect('a rival’s power card makes a reactor on 20 or on 0 a risk, and 11 a bigger one', (surge[20] ?? 0) > 0.2 && (surge[0] ?? 0) > 0 && (surge[11] ?? 0) > (surge[0] ?? 1), JSON.stringify([0, 11, 20].map((n) => surge[n]?.toFixed(2))));
expect('a teammate’s is read, not guessed', reaches({ id: 'x', kind: 'minus', n: 4 }, [{ id: 'c', rank: '6', suit: 'S' }], 19) && !reaches({ id: 'x', kind: 'minus', n: 4 }, [{ id: 'c', rank: '7', suit: 'S' }], 19));
for (const level of ['easy', 'medium', 'hard'] as const satisfies readonly BotLevel[]) {
  const g = table('full', 0, ['2', '2', '3', '4'], ['K'], { shared: 1 });
  let used = 0;
  for (let i = 0; i < 40; i++) {
    const m = botMove(g, 'p0', seededRng(i), level);
    if (m?.t === 'play' && m.boost !== undefined && m.pit !== 'p0') used += 1;
  }
  expect(`${level} plays an instant 21 on a rival or a shared core${level === 'easy' ? ', when it thinks of it' : ''}`, level === 'easy' ? used > 5 && used < 35 : used === 40, `${used} of 40`);
}
const loses = lossRates(500, 2, 3, ['easy', 'medium', 'hard'], 'medium', true);
expect('alone, a harder bot loses less', loses.easy > loses.medium && loses.medium > loses.hard, JSON.stringify(loses));
const wins = (['easy', 'hard'] as const).map((l) => winRate(80, l, 'medium', { teams: 2, size: 2, lives: 3, powers: true }).won);
expect('in teams, a harder bot wins more', (wins[0] ?? 1) < 0.35 && (wins[1] ?? 0) > 0.75, JSON.stringify(wins));

// 7. The words and the drawings.
expect('the rulebook lists every power card, and the list adds up to the deck', POWER_LIST.reduce((n, p) => n + p.of, 0) === POWER_TOTAL);
expect('every power card has its own face', new Set(powerPack().map((c) => JSON.stringify(powerArt(c.kind, c.n)))).size === new Set(powerPack().map((c) => c.kind + c.n)).size);

console.log(failures() ? `powers selftest: ${failures()} failed` : 'powers selftest: ok');
process.exit(failures() ? 1 : 0);
