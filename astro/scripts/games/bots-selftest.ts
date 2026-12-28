// Proves the Meltdown bots: what a bot does with a 21, a bad hand and a meltdown aimed at it, that
// it plays better than chance, and that a table of bots always ends.
// Usage: npx tsx scripts/games/bots-selftest.ts
import { actFor } from '../../src/lib/games/pits/auto';
import { botMove, finishers, toAct } from '../../src/lib/games/pits/bot';
import { addBot, botMoment, moveBot } from '../../src/lib/games/pits/bots';
import { auditShoe, seededRng } from '../../src/lib/games/pits/deck';
import { choose, newGame, play } from '../../src/lib/games/pits/engine';
import { openRoom, start } from '../../src/lib/games/pits/room';
import { viewFor } from '../../src/lib/games/pits/room-view';
import { DEFAULT_SETTINGS } from '../../src/lib/games/pits/types';
import { cleanSettings } from '../../src/lib/games/pits/protocol';
import { lossRates } from './bots-tune';
import { cardOf, expect, failures, load, rigged, seats } from './rig';

const rng = seededRng(11);

expect(
  'a core on 11 is the easiest to finish, one on 9 cannot be',
  finishers(11, true) === 4 && finishers(9, true) === 0 && finishers(10, false) === 0 && finishers(10, true) === 1,
);
let g = rigged({}, 3, ['K', '5', '2', '3']);
load(g, 'p1', ['K', 'K']);
load(g, 'p2', ['K', '6']);
const kill = botMove(g, 'p0', rng);
expect('a bot takes a 21 when it has one', kill?.t === 'play' && kill.pit === 'p2' && kill.card === cardOf(g, '5').id);
const before = JSON.stringify(kill);
for (const p of g.players.slice(1)) p.hand.reverse();
g.deck.reverse();
expect('a bot does not look at other hands or the shoe', before === JSON.stringify(botMove(g, 'p0', rng)));
g = rigged({}, 3, ['K', 'K', 'Q', 'J']);
load(g, 'p0', ['K', '2']);
load(g, 'p1', ['K', '2']);
load(g, 'p2', ['K', '2']);
load(g, 'mid-0', ['K', '2']);
load(g, 'mid-1', ['9']);
const safe = botMove(g, 'p0', rng);
expect('a bot does not go over 21 while a safe play is left', safe?.t === 'play' && safe.pit === 'mid-1');
g = rigged({}, 3, ['K', '9', '2', '3']);
load(g, 'p1', ['K', '2']);
load(g, 'p2', ['K', '2']);
play(g, 'p0', cardOf(g, '9').id, 'p1', 1, rng);
const aimedAt = g.players[1];
if (aimedAt) aimedAt.hand = aimedAt.hand.filter((c) => c.rank !== '9');
expect(
  'a bot with nothing to pass a meltdown on with takes it',
  g.phase === 'react' && toAct(g) === 'p1' && botMove(g, 'p1', rng)?.t === 'yield',
);
const nine = g.deck.find((c) => c.rank === '9');
if (aimedAt && nine) aimedAt.hand.push(nine);
const passed = botMove(g, 'p1', rng);
expect('a bot holding the card passes a meltdown on', passed?.t === 'play' && passed.pit === 'p2');

/** Play a table out. Seat 0 plays as `first` says; the rest are bots. Returns who lost. */
function playOut(seed: number, first: 'bot' | 'random'): { loser: string | null; moves: number; whole: boolean } {
  const r = seededRng(seed);
  const t = newGame({ ...DEFAULT_SETTINGS, lives: 3 }, seats(4), r);
  let n = 0;
  let whole = true;
  while (t.phase !== 'over' && n < 5000) {
    n += 1;
    const pid = toAct(t) ?? '';
    const move = first === 'random' && pid === 'p0' ? null : botMove(t, pid, r);
    const done =
      move?.t === 'play'
        ? play(t, pid, move.card, move.pit, move.ace, r)
        : move?.t === 'choose'
          ? choose(t, pid, move.victim, r)
          : actFor(t, r);
    if (!done.ok || auditShoe(t).length) whole = false;
  }
  return { loser: t.loser, moves: n, whole };
}
let botLost = 0;
let randomLost = 0;
let botWhole = true;
const TABLES = 400;
for (let i = 0; i < TABLES; i++) {
  const a = playOut(1000 + i, 'bot');
  const b = playOut(1000 + i, 'random');
  botWhole &&= a.whole && b.whole && a.loser !== null && b.loser !== null;
  if (a.loser === 'p0') botLost += 1;
  if (b.loser === 'p0') randomLost += 1;
}
expect(`${TABLES} tables of bots all end, every move legal, shoe whole`, botWhole);
expect(
  `a bot loses less often than random play in the same seat (${botLost} against ${randomLost} of ${TABLES})`,
  botLost * 1.5 < randomLost,
);

// The levels, from the tournament (bots-tune.ts): one seat at each level against three medium bots,
// every level dealt the same rounds. A fair seat at a table of four loses about a quarter of them.
const rates = lossRates(3000, 2, 3, ['random', 'easy', 'medium', 'hard']);
const pct = (n: number | undefined): string => `${((n ?? 1) * 100).toFixed(1)}%`;
const at = (seat: keyof typeof rates): number => rates[seat] ?? 1;
expect(
  `the levels are ordered: random ${pct(rates.random)}, easy ${pct(rates.easy)}, medium ${pct(rates.medium)}, hard ${pct(rates.hard)} of rounds lost`,
  at('random') > at('easy') + 0.15 && at('easy') > at('medium') + 0.08 && at('medium') > at('hard') + 0.02,
);
// The impossible bot against three hard bots, on fewer rounds (it searches every move).
const top = lossRates(150, 2, 3, ['hard', 'impossible'], 'hard');
expect(
  `the impossible bot beats hard bots: it loses ${pct(top.impossible)} of rounds at a table of hard bots, a hard bot ${pct(top.hard)}`,
  (top.impossible ?? 1) < 0.15 && (top.impossible ?? 1) + 0.08 < (top.hard ?? 0),
);
expect(
  'a bot is held to its level: an easy one sometimes passes up a meltdown it holds',
  (() => {
    const t = rigged({ botLevel: 'easy' }, 3, ['K', '5', '2', '3']);
    load(t, 'p2', ['K', '6']);
    const moves = Array.from({ length: 60 }, (_, i) => botMove(t, 'p0', seededRng(i)));
    const lands = moves.filter((m) => m?.t === 'play' && m.pit === 'p2' && m.card === cardOf(t, '5').id).length;
    return lands > 0 && lands < 60;
  })(),
);

expect(
  'the bot level is one of the four, medium by default',
  cleanSettings({ botLevel: 'impossible' }).botLevel === 'impossible' &&
    cleanSettings({ botLevel: 'hard' }).botLevel === 'hard' &&
    cleanSettings({ botLevel: 'expert' }).botLevel === 'medium' &&
    cleanSettings({}).botLevel === 'medium',
);

const desk = openRoom('DESK', 'me', 'Me');
addBot(desk);
addBot(desk);
start(desk, rng);
let botTurns = 0;
while (desk.game && desk.game.phase !== 'over' && botTurns < 5000) {
  botTurns += 1;
  if (botMoment(desk)) moveBot(desk, rng);
  else if (!actFor(desk.game, rng).ok) break;
}
expect(
  'a practice table with two bots plays to the end',
  desk.game?.phase === 'over' && desk.seats.filter((x) => x.bot).length === 2 && desk.seats[1]?.name === 'Bot 1',
);
expect('a bot is marked in what a seat sees', viewFor(desk, 'me').seats.filter((x) => x.bot).length === 2);

if (failures()) {
  console.error(`pits bots selftest: ${failures()} failed`);
  process.exit(1);
}
