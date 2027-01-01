// Proves the votes at a Meltdown table (new rules mid-round, an early reshuffle), what new rules do
// to a round being played, and the counts of who starts, passes on and draws meltdowns.
// Usage: npx tsx scripts/games/votes-selftest.ts
import { actFor } from '../../src/lib/games/pits/auto';
import { askRules } from '../../src/lib/games/pits/ballot';
import { addBot, botMoment, moveBot } from '../../src/lib/games/pits/bots';
import { auditShoe, seededRng } from '../../src/lib/games/pits/deck';
import { beat } from '../../src/lib/games/pits/flow';
import { play } from '../../src/lib/games/pits/engine';
import { parseIntent } from '../../src/lib/games/pits/protocol';
import { act, expire, join, leave, openRoom, start, tidy, type Room } from '../../src/lib/games/pits/room';
import { viewFor } from '../../src/lib/games/pits/room-view';
import { applyRules } from '../../src/lib/games/pits/rules-change';
import { parseRoom } from '../../src/lib/games/pits/storage';
import { DEFAULT_SETTINGS, type GameState, type Settings } from '../../src/lib/games/pits/types';
import { cardOf, expect, failures, load, rigged } from './rig';

const rng = seededRng(21);

/** Three people and a bot, dealt, with a few turns played so there are cleared cards. */
function table(settings: Partial<Settings> = {}): { room: Room; g: GameState } {
  const room = openRoom('VOTES', 'a', 'A');
  join(room, 'b', 'B');
  join(room, 'c', 'C');
  addBot(room);
  room.settings = { ...DEFAULT_SETTINGS, lives: 9, end: 'last-standing', ...settings };
  start(room, rng);
  for (let i = 0; i < 400 && !(room.game?.discard.length && room.game.phase === 'play'); i++) expire(room, rng);
  if (!room.game) throw new Error('no game');
  return { room, g: room.game };
}
const vote = (room: Room, pid: string, yes: boolean) => act(room, pid, { t: 'vote', n: room.ballot?.n ?? 0, yes }, rng);
/** Play on until the turn has come back round to whoever opened. */
function lapOn(room: Room): void {
  const from = room.game?.lap ?? 0;
  for (let i = 0; i < 400 && room.game?.phase !== 'over' && (room.game?.lap ?? 0) === from; i++) expire(room, rng);
}

// 1. A vote to reshuffle.
{
  const { room, g } = table();
  const was = { shuffles: g.shuffles, pile: g.deck.length + g.discard.length, beat: beat(g) };
  expect('a player may ask for a reshuffle while cards are left to draw', g.deck.length > 0 && act(room, 'b', { t: 'ask' }, rng).ok);
  expect('asking is a yes, and nothing happens until the rest agree', room.ballot?.yes.join() === 'b' && g.shuffles === was.shuffles);
  expect('only one vote is taken at a time', !act(room, 'c', { t: 'ask' }, rng).ok && !viewFor(room, 'c').mayShuffle);
  vote(room, 'a', true);
  const seen = viewFor(room, 'c').ballot;
  expect('each seat sees the count and whether its answer is wanted', seen?.yes === 2 && seen.of === 3 && seen.open && viewFor(room, 'a').ballot?.open === false);
  vote(room, 'c', true);
  expect('with every person agreed (bots do not vote) all cleared cards are shuffled in', room.ballot === null && g.shuffles === was.shuffles + 1 && g.deck.length === was.pile && g.discard.length === 0 && auditShoe(g).length === 0);
  expect('a vote does not restart the clock', beat(g) === was.beat);
}
{
  const { room, g } = table();
  act(room, 'b', { t: 'ask' }, rng);
  const old = room.ballot?.n ?? 0;
  const shuffles = g.shuffles;
  vote(room, 'c', false);
  expect('one no ends the vote', room.ballot === null && g.shuffles === shuffles && g.log.some((e) => e.kind === 'refused' && e.by === 'c'));
  expect('a refused reshuffle is not asked again in the same turn of the table', !act(room, 'a', { t: 'ask' }, rng).ok);
  lapOn(room);
  for (let i = 0; i < 400 && !g.discard.length; i++) expire(room, rng);
  expect('it may be asked again after a full turn', act(room, 'a', { t: 'ask' }, rng).ok);
  expect('an answer to an old vote does not count for the new one', !act(room, 'c', { t: 'vote', n: old, yes: true }, rng).ok && room.ballot?.yes.length === 1);
  expect('another player cannot take a vote back, whoever asked can', !act(room, 'c', { t: 'withdraw' }, rng).ok && act(room, 'a', { t: 'withdraw' }, rng).ok && room.ballot === null);
}
{
  const { room, g } = table();
  act(room, 'b', { t: 'ask' }, rng);
  vote(room, 'a', true);
  const shuffles = g.shuffles;
  leave(room, 'c', rng);
  expect('a vote waiting only on someone who leaves goes through', room.ballot === null && g.shuffles === shuffles + 1);
  expect('the host can turn the vote off', !viewFor(table({ voteShuffle: false }).room, 'a').mayShuffle);
}

// 2. New rules in the middle of a round.
{
  const { room, g } = table();
  const lives = g.players.map((p) => p.lives);
  const next = { ...room.settings, lives: 7, shared: 4, decks: 2, turnSeconds: 45, reactSeconds: 20 };
  expect('rules that change nothing are not put to a vote', !askRules(room, { ...room.settings }).ok);
  expect('the host asks for new rules', askRules(room, next).ok && viewFor(room, 'b').ballot?.next?.lives === 7);
  vote(room, 'b', true);
  vote(room, 'c', true);
  expect('once everyone agrees they wait for the turn to come back round', room.agreed !== null && g.settings.lives === 9 && viewFor(room, 'b').next?.lives === 7);
  const saved = parseRoom(JSON.parse(JSON.stringify(room)));
  expect('agreed rules survive the host reloading', saved?.agreed?.settings.shared === 4 && saved.agreed.lap === room.agreed?.lap);
  lapOn(room);
  expect('then they are in force', room.agreed === null && g.settings.lives === 7 && g.settings.turnSeconds === 45 && viewFor(room, 'b').settings.shared === 4 && room.settings.lives === 7);
  expect('two more shared cores stand at 0, another deck is in the pile, and the shoe is whole', g.pits.filter((p) => p.owner === null).length === 4 && g.settings.decks === 2 && auditShoe(g).length === 0);
  expect('nobody has more lives than before, and nobody is put out', g.players.every((p, i) => p.out || (p.lives >= 1 && p.lives <= Math.max(1, (lives[i] ?? 0) - 2))));
  askRules(room, { ...room.settings, lives: 3 });
  vote(room, 'b', false);
  expect('one no keeps the rules', room.ballot === null && !room.agreed && g.settings.lives === 7);
}
{
  const g = rigged({ shared: 3, decks: 2, lives: 5 }, 3, ['5', 'K', '2', '3']);
  load(g, 'mid-2', ['K', '6']);
  applyRules(g, { ...g.settings, shared: 1, decks: 1, lives: 1, shoe: 'cut', cutAt: 10 }, rng);
  expect('a shared core taken away gives its cards back, and fewer decks wait for the next deal', g.pits.length === 4 && g.discard.length === 2 && g.settings.decks === 2 && auditShoe(g).length === 0);
  expect('lives never drop below one, and the cut card is placed', g.players.every((p) => p.lives === 1) && g.cut === 10);
}
{
  const solo = openRoom('DESK', 'me', 'Me');
  addBot(solo);
  start(solo, rng);
  askRules(solo, { ...solo.settings, botLevel: 'hard' });
  tidy(solo, rng);
  expect('alone with bots, the host has the only say', solo.ballot === null && solo.agreed?.settings.botLevel === 'hard');
}
expect('a guest cannot ask for rules, and a vote must be well formed', parseIntent({ t: 'askRules' }) === null && parseIntent({ t: 'vote', n: 1 }) === null && parseIntent({ t: 'vote', n: 1, yes: true })?.t === 'vote');

// 3. Many rounds with rules changing under them: the shoe stays whole and every round ends.
{
  let bad = 0;
  let applied = 0;
  for (let seed = 1; seed <= 150; seed++) {
    const r = seededRng(seed);
    const room = openRoom('SOAK', 'a', 'A');
    for (let i = 0; i < 1 + r(6); i++) addBot(room);
    room.settings = { ...DEFAULT_SETTINGS, maxPlayers: 8, decks: 2, botLevel: 'easy', end: r(2) ? 'first-out' : 'last-standing' };
    start(room, r);
    const g = room.game;
    if (!g) throw new Error('no game');
    for (let i = 0; g.phase !== 'over' && i < 4000; i++) {
      if (r(12) === 0 && askRules(room, { ...room.settings, lives: 1 + r(6), shared: 1 + r(4), decks: 1 + r(4), shoe: r(2) ? 'cut' : 'empty', aceHigh: r(2) === 1 }).ok) tidy(room, r);
      if (r(9) === 0) act(room, 'a', { t: 'ask' }, r);
      if (botMoment(room)) moveBot(room, r);
      else expire(room, r);
      if (auditShoe(g).length || g.players.some((p) => !p.out && g.phase !== 'over' && p.lives < 1)) bad += 1;
    }
    applied += g.log.filter((e) => e.kind === 'rules').length;
    if (g.phase !== 'over') bad += 1;
  }
  expect(`150 rounds with rules and reshuffles voted in as they went all ended with a whole shoe (${applied} changes seen at the end)`, bad === 0 && applied > 0, `${bad} bad`);
}

// 4. Who starts, who passes on, who is targeted.
{
  const g = rigged({}, 3, ['5', 'K', '2', '3']);
  load(g, 'p1', ['K', '6']);
  load(g, 'p2', ['K', '6']);
  const room = { ...openRoom('COUNT', 'p0', 'P0'), game: g, round: 1 };
  room.seats.push({ id: 'p1', name: 'P1', connected: true, lost: 0, won: 0 }, { id: 'p2', name: 'P2', connected: true, lost: 0, won: 0 });
  const five = g.deck.find((c) => c.rank === '5');
  const p1 = g.players[1];
  if (!five || !p1) throw new Error('cannot rig');
  g.deck = g.deck.filter((c) => c !== five);
  g.deck.push(...p1.hand.splice(0, 1));
  p1.hand.push(five);
  play(g, 'p0', cardOf(g, '5').id, 'p1', 1, rng);
  act(room, 'p1', { t: 'play', card: five.id, pit: 'p2', ace: 1 }, rng);
  act(room, 'p2', { t: 'yield' }, rng);
  const t = viewFor(room, 'p0').seats.map((s) => [s.tally.started, s.tally.passed, s.tally.aimed].join());
  expect('a pass counts for who started, who passed on, and everyone aimed at', t.join(' ') === '1,0,0 0,1,1 0,0,1', t.join(' '));
  const p2 = g.players[2];
  if (p2) p2.lives = 1;
  for (let i = 0; i < 2000 && g.phase !== 'over'; i++) expire(room, rng);
  const end = viewFor(room, 'p0').seats.map((s) => s.tally.started);
  start(room, rng);
  expect('the counts carry on into the next round, each round once', g.phase === 'over' && viewFor(room, 'p0').seats.map((s) => s.tally.started).join() === end.join());
}
{
  const g = rigged({}, 2, ['5', 'K', '2', '3']);
  load(g, 'p0', ['K', '6']);
  play(g, 'p0', cardOf(g, '5').id, 'p0', 1, rng);
  expect('a meltdown on your own core is one you started, not one aimed at you', g.players[0]?.stats.started === 1 && g.players[0].stats.aimed === 0);
  actFor(g, rng);
}

if (failures()) {
  console.error(`votes selftest: ${failures()} failed`);
  process.exit(1);
}
