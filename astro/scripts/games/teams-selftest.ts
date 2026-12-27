// Proves team battles: who is on which team and whose turn it is, the health silo from both sides, what a
// chain costs, how a round ends, what each seat may see, where everyone stands on the plant, and that
// every level of bot plays whole rounds with the shoe intact and beats the level below it.
// Usage: npx tsx scripts/games/teams-selftest.ts
import { actFor } from '../../src/lib/games/pits/auto';
import { botMove, toAct } from '../../src/lib/games/pits/bot';
import { addBot, botMoment, moveBot } from '../../src/lib/games/pits/bots';
import { auditShoe, seededRng } from '../../src/lib/games/pits/deck';
import { choose, newGame, play } from '../../src/lib/games/pits/engine';
import { parseIntent } from '../../src/lib/games/pits/protocol';
import { land } from '../../src/lib/games/pits/react';
import { act, join, openRoom, setSettings, setTeam, start, type Room } from '../../src/lib/games/pits/room';
import { viewFor } from '../../src/lib/games/pits/room-view';
import { roomSeating, tableSeating } from '../../src/lib/games/pits/seating';
import { parseRoom } from '../../src/lib/games/pits/storage';
import { evenSeats, healId, notEven, turnOrder } from '../../src/lib/games/pits/teams';
import { DEFAULT_SETTINGS, type GameState, type Player, type Rank, type Settings, type TeamCount } from '../../src/lib/games/pits/types';
import { expect, failures, load } from './rig';
import { battle, winRate } from './teams-tune';

const rng = seededRng(5);

/** Two teams of two (a, c against b, d, in turn order a b c d), a to play, with the hands asked for. */
function table(hands: Partial<Record<string, Rank[]>>, settings: Partial<Settings> = {}): { g: GameState; at: (id: string) => Player } {
  const seats = ['a', 'b', 'c', 'd'].map((id, i) => ({ id, name: id.toUpperCase(), team: i % 2 }));
  const g = newGame({ ...DEFAULT_SETTINGS, teams: 2, maxPlayers: 4, lives: 3, ...settings }, seats, seededRng(7));
  g.turn = 0;
  const at = (id: string): Player => {
    const p = g.players.find((x) => x.id === id);
    if (!p) throw new Error(`no player ${id}`);
    return p;
  };
  for (const id of Object.keys(hands)) g.deck.push(...at(id).hand.splice(0));
  for (const [id, ranks] of Object.entries(hands))
    for (const rank of ranks ?? []) {
      const [card] = g.deck.splice(g.deck.findIndex((c) => c.rank === rank), 1);
      if (card) at(id).hand.push(card);
    }
  return { g, at };
}
const put = (g: GameState, pid: string, rank: Rank, pit: string, ace: 1 | 11 = 1) =>
  play(g, pid, g.players.find((p) => p.id === pid)?.hand.find((c) => c.rank === rank)?.id ?? '', pit, ace, rng);
const total = (g: GameState, id: string): number | undefined => g.pits.find((p) => p.id === id)?.total;

// 1. Teams and turns.
{
  const seats = [0, 0, 0, 1, 1, 1].map((team, i) => ({ id: `p${i}`, team }));
  expect('turns go round the teams: the first of each, then the second of each', turnOrder(seats, 2).map((s) => s.id).join() === 'p0,p3,p1,p4,p2,p5');
  expect('without teams the order is the seats’', turnOrder(seats, 0).map((s) => s.id).join() === 'p0,p1,p2,p3,p4,p5');
  expect('a table seats whole teams, eight players at most', evenSeats(3, 8) === 6 && evenSeats(4, 5) === 8 && evenSeats(2, 3) === 4 && evenSeats(2, 7) === 8);
  expect('uneven or lone teams cannot be dealt', notEven(seats, 2) === null && notEven(seats.slice(1), 2) !== null && notEven([{ team: 0 }, { team: 1 }], 2) !== null);
  const { g, at } = table({ a: ['2', '2', '2', '2'], b: ['2', '2', '2', '2'], c: ['3', '3', '3', '3'], d: ['3', '3', '3', '3'] });
  const turns: string[] = [];
  at('c').out = true;
  for (let i = 0; i < 6; i++) {
    const p = g.players[g.turn];
    if (!p) break;
    turns.push(p.id);
    play(g, p.id, p.hand[0]?.id ?? '', 'mid-0', 1, rng);
    g.pits.forEach((x) => x.id === 'mid-0' && (g.discard.push(...x.cards.splice(0)), (x.total = 0)));
  }
  expect('a player who is out is skipped, so their team has fewer turns', turns.join() === 'a,b,d,a,b,d', turns.join());
}

// 2. What a team battle settles itself.
for (const teams of [2, 3, 4] as const) {
  const n = teams * 2;
  const g = newGame({ ...DEFAULT_SETTINGS, teams, maxPlayers: n, shared: 1, chainCost: 'one', end: 'first-out' }, Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `P${i}`, team: i % teams })), rng);
  expect(`${teams} teams: a shared silo and a health silo for each, a life a meltdown, played to the last team`, g.pits.filter((p) => p.owner === null && p.team === undefined).length === teams && g.pits.filter((p) => p.team !== undefined).length === teams && g.settings.chainCost === 'each' && g.settings.end === 'last-standing' && auditShoe(g).length === 0);
}

// 3. The health silo.
{
  const { g, at } = table({ a: ['4', '9'] });
  load(g, healId(0), ['K', '7']);
  put(g, 'a', '4', healId(0));
  expect('a team’s own health silo at 21 waits for a choice and starts no meltdown', g.phase === 'choose' && g.chooser === 'a' && at('a').stats.started === 0);
  expect('it cannot be given to a rival', !choose(g, 'a', 'b', rng).ok && !choose(g, 'a', 'd', rng).ok);
  choose(g, 'a', 'c', rng);
  expect('a teammate gains a life, over the number everyone began with', at('c').lives === 4 && at('a').lives === 3 && at('a').stats.healed === 1);
  expect('the silo empties, the round moves on and the shoe is whole', total(g, healId(0)) === 0 && g.phase === 'play' && g.players[g.turn]?.id === 'b' && auditShoe(g).length === 0);
}
{
  const { g, at } = table({ a: ['4', '9'] });
  at('c').out = true;
  load(g, healId(0), ['K', '7']);
  put(g, 'a', '4', healId(0));
  expect('a player who is out cannot be given one', !choose(g, 'a', 'c', rng).ok && choose(g, 'a', 'a', rng).ok && at('a').lives === 4);
}
{
  const { g, at } = table({ a: ['4', '9'], b: ['2', '2'] });
  load(g, healId(1), ['K', '7']);
  put(g, 'a', '4', healId(1));
  expect('a rival’s health silo at 21 is aimed only at that team', g.phase === 'choose' && !choose(g, 'a', 'c', rng).ok && choose(g, 'a', 'b', rng).ok && g.react?.victim === 'b');
  land(g, rng);
  expect('and lands as a meltdown does', at('b').lives === 2 && at('a').stats.hits === 1 && total(g, healId(1)) === 0 && auditShoe(g).length === 0);
}
{
  const { g, at } = table({ a: ['4'], b: ['K'] });
  load(g, healId(1), ['9', '9']);
  put(g, 'a', '4', healId(1));
  expect('past 21 a health silo overloads on whoever played', at('a').lives === 2 && total(g, healId(1)) === 0);
}
{
  const { g, at } = table({ a: ['4', '9'], b: ['3', '5'], d: ['6', '6'] });
  load(g, 'b', ['K', '7']);
  load(g, healId(1), ['K', '8']);
  load(g, 'd', ['K', '6']);
  put(g, 'a', '4', 'b');
  expect('a player cannot pass a meltdown on through their own team’s health silo', g.phase === 'react' && !put(g, 'b', '3', healId(1)).ok);
  expect('they can through a teammate’s core', put(g, 'b', '5', 'd').ok && g.react?.victim === 'd' && g.chain === 2);
  land(g, rng);
  expect('a chain costs a life for every meltdown in it', at('d').lives === 1 && at('b').lives === 3);
  expect('a teammate hit is not scored as one', at('b').stats.hits === 0);
}
{
  const { g, at } = table({ a: ['4', '9'], b: ['3', '5'] });
  load(g, 'b', ['K', '7']);
  load(g, healId(0), ['K', '8']);
  put(g, 'a', '4', 'b');
  put(g, 'b', '3', healId(0));
  expect('a rival’s health silo does pass one on, to whichever of them is chosen', g.phase === 'choose' && g.chooser === 'b' && choose(g, 'b', 'c', rng).ok && g.react?.victim === 'c');
  land(g, rng);
  expect('at the price of the whole chain', at('c').lives === 1);
}

// 4. The end.
{
  const { g, at } = table({ a: ['4', '9'], b: ['2'] });
  at('d').out = true;
  g.pits = g.pits.filter((p) => p.id !== 'd');
  at('b').lives = 1;
  load(g, 'b', ['K', '7']);
  put(g, 'a', '4', 'b');
  land(g, rng);
  expect('the round ends when one team is left, and that team wins', g.phase === 'over' && g.winTeam === 0 && !g.pits.some((p) => p.team === 1));
}

// 5. The room.
{
  const room = openRoom('TEAMS', 'a', 'A');
  join(room, 'b', 'B');
  setSettings(room, { ...room.settings, teams: 2, maxPlayers: 4 });
  expect('teams fill level as people sit down', room.seats.map((s) => s.team).join() === '0,1');
  expect('two teams of one cannot be dealt', !start(room, rng).ok);
  addBot(room);
  addBot(room);
  expect('bots join the smaller team', room.seats.map((s) => s.team).join() === '0,1,0,1');
  setTeam(room, 'b', 0);
  expect('teams may be uneven until the deal', !start(room, rng).ok && act(room, 'b', { t: 'team', team: 1 }, rng).ok && !setTeam(room, 'b', 2).ok);
  start(room, rng);
  expect('no team changes while a round is on', !setTeam(room, 'b', 0).ok && !act(room, 'b', { t: 'team', team: 0 }, rng).ok);
  const seen = viewFor(room, 'a');
  const [mate, rivals] = [seen.seats.filter((s) => s.team === 0), seen.seats.filter((s) => s.team === 1)];
  expect('a player sees their teammates’ cards and never a rival’s', mate.length === 2 && mate.every((s) => s.hand?.length === 4) && rivals.length === 2 && rivals.every((s) => s.hand === null && s.handCount === 4));
  const sent = JSON.stringify(seen);
  expect('nor is a rival’s card anywhere in what their browser is sent', (room.game?.players ?? []).filter((p) => p.team === 1).every((p) => p.hand.every((c) => !sent.includes(`"${c.id}"`))));
  expect('a watcher sees nobody’s', viewFor(room, 'nobody').seats.every((s) => s.hand === null));
  setSettings(room, { ...room.settings, teams: 0 });
  expect('a round keeps its teams', room.settings.teams === 2 && room.game?.settings.teams === 2);
  const saved = parseRoom(JSON.parse(JSON.stringify(room)));
  expect('a saved room comes back with its teams', saved?.seats.map((s) => s.team).join() === '0,1,0,1' && saved.game?.pits.some((p) => p.team === 1) === true);
  expect('a team is a whole number in a message', parseIntent({ t: 'team', team: 1 }) !== null && parseIntent({ t: 'team', team: 'x' }) === null && parseIntent({ t: 'team', team: 0.5 }) === null);
}
{
  const plain: Room = openRoom('PLAIN', 'a', 'A');
  addBot(plain);
  start(plain, rng);
  expect('without teams nobody has one, and nobody’s cards are open', viewFor(plain, 'a').seats.every((s) => s.team === null && s.hand === null) && plain.game?.pits.every((p) => p.team === undefined) === true);
}

// 6. Where everyone stands.
for (const [teams, size] of [[2, 2], [2, 3], [2, 4], [3, 2], [4, 2]] as const) {
  const room = openRoom('SITES', 's0', 'S0');
  setSettings(room, { ...room.settings, teams: teams as TeamCount, maxPlayers: teams * size });
  while (room.seats.length < teams * size) addBot(room);
  const waiting = roomSeating(viewFor(room, 's0').seats, 's0', room.settings);
  start(room, rng);
  const good = room.seats.every((me) => {
    const view = viewFor(room, me.id);
    if (!view.table) return false;
    const s = tableSeating(view.seats, me.id, view.settings, view.table.pits);
    const mine = view.seats.find((x) => x.id === me.id)?.team ?? -1;
    const places = s.spots.map((x) => x.at);
    return s.sheet === `teams/${teams}-${size}` && s.teams[0] === mine && s.healthAt(mine) === 0 && s.sharedAt(mine) === 0 && new Set(places).size === teams * size && Math.max(...places) === teams * size - 1 && s.spots.every((x) => s.teams[Math.floor(x.at / size)] === x.seat.team);
  });
  expect(`${teams} teams of ${size}: each player’s own team has the front left edge and every team one line`, good && waiting.sheet === `teams/${teams}-${size}` && waiting.spots.length === teams * size);
}

// 7. Bots: every level plays whole rounds, and each beats the one below.
{
  let [sound, over] = [true, 0];
  for (const [teams, size, seed] of [[2, 2, 1], [2, 4, 2], [3, 2, 3], [4, 2, 4]] as const) {
    const seats = Array.from({ length: teams * size }, (_, i) => ({ id: `p${i}`, name: `P${i}`, team: Math.floor(i / size) }));
    const r = seededRng(seed);
    const g = newGame({ ...DEFAULT_SETTINGS, teams, maxPlayers: seats.length, lives: 2 }, turnOrder(seats, teams), r);
    for (let n = 0; g.phase !== 'over' && n < 5000; n++) {
      const pid = toAct(g) ?? '';
      const level = (['easy', 'medium', 'hard'] as const)[g.players.findIndex((p) => p.id === pid) % 3];
      const move = botMove(g, pid, r, level);
      const done = move?.t === 'play' ? play(g, pid, move.card, move.pit, move.ace, r) : move?.t === 'choose' ? choose(g, pid, move.victim, r) : actFor(g, r);
      sound &&= done.ok && auditShoe(g).length === 0;
    }
    over += g.phase === 'over' ? 1 : 0;
  }
  expect('mixed bots finish every shape of battle with every move legal and the shoe whole', sound && over === 4);
  const stats = Array.from({ length: 12 }, (_, i) => battle(i, 'medium', 'medium', { teams: 2, size: 2, lives: 3 }).game.players.map((p) => p.stats)).flat();
  const [healed, struck] = [stats.reduce((n, x) => n + x.healed, 0), stats.reduce((n, x) => n + x.hits, 0)];
  expect('they both heal and strike', healed > 0 && struck > 0, `${healed} healed, ${struck} struck`);
}
{
  const [random, easy, medium, hard] = (['random', 'easy', 'medium', 'hard'] as const).map((me) => winRate(120, me, 'medium').won);
  expect('two teams of two: random < easy < medium < hard', (random ?? 1) < (easy ?? 0) && (easy ?? 1) < (medium ?? 0) && (medium ?? 1) < (hard ?? 0), [random, easy, medium, hard].join());
  expect('hard wins well over its share', (hard ?? 0) > 0.7, String(hard));
  const four = winRate(60, 'hard', 'medium', { teams: 4, size: 2, lives: 3 }).won;
  expect('and of four teams', four > 0.35, String(four));
}
{
  const { g } = table({ a: ['4', 'K', '9', '8'], c: ['5', '6', '7', '8'] });
  load(g, healId(0), ['K', '7']);
  for (const level of ['medium', 'hard', 'impossible'] as const) {
    const move = botMove(g, 'a', seededRng(3), level);
    expect(`${level}: fills its own health silo when it can and nothing is better`, move?.t === 'play' && move.pit === healId(0));
  }
  put(g, 'a', '4', healId(0));
  const c = g.players.find((p) => p.id === 'c');
  if (c) c.lives = 1;
  const gift = botMove(g, 'a', seededRng(3), 'hard');
  expect('and gives the life to the teammate about to go out', gift?.t === 'choose' && gift.victim === 'c');
}
{
  const { g } = table({ a: ['4', 'K', '9', '8'], b: ['2', '2', '2', '2'], d: ['2', '2', '2', '2'] });
  load(g, healId(1), ['K', '7']);
  const d = g.players.find((p) => p.id === 'd');
  if (d) d.lives = 1;
  put(g, 'a', '4', healId(1));
  const aim = botMove(g, 'a', seededRng(3), 'hard');
  expect('it aims a rival’s health silo at the one it can take out', aim?.t === 'choose' && aim.victim === 'd');
}
{
  const room = openRoom('BOTS', 'a', 'A');
  setSettings(room, { ...room.settings, teams: 2, maxPlayers: 4, lives: 1, botLevel: 'impossible' });
  while (room.seats.length < 4) addBot(room);
  start(room, rng);
  let moved = 0;
  for (let n = 0; n < 40 && room.game && room.game.phase !== 'over' && moved < 4; n++) {
    if (botMoment(room)) {
      moveBot(room, rng);
      moved += 1;
    } else actFor(room.game, rng);
  }
  expect('impossible bots move at a team table', moved > 0);
}
expect('the same seed plays the same round', battle(3, 'hard', 'medium', { teams: 2, size: 2, lives: 2 }).turns === battle(3, 'hard', 'medium', { teams: 2, size: 2, lives: 2 }).turns);

const failed = failures();
console.log(failed ? `teams selftest: ${failed} failed` : 'teams selftest: ok');
process.exit(failed ? 1 : 0);
