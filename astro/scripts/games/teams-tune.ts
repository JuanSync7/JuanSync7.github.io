// The tournament that tunes how bots play a team battle: one team plays at a level (or at random), the
// others at another, dealt from the same seeds for every level. It prints how often that team won (a
// fair share is one in the number of teams) and how long a round ran. Change a knob in TEAM_LEVELS
// (team-bot.ts) or WORTH (team-worth.ts), run this, and read the table.
// Usage: npx tsx scripts/games/teams-tune.ts [tables=400] [--teams=2] [--size=2] [--lives=3]
//        [--rest=medium] [--me=random,easy,medium,hard]
import { actFor } from '../../src/lib/games/pits/auto';
import { botMove, toAct } from '../../src/lib/games/pits/bot';
import { seededRng } from '../../src/lib/games/pits/deck';
import { choose, newGame, play } from '../../src/lib/games/pits/engine';
import { turnOrder } from '../../src/lib/games/pits/teams';
import { BOT_LEVELS, DEFAULT_SETTINGS, LIMITS, type BotLevel, type GameState, type TeamCount } from '../../src/lib/games/pits/types';
import type { Seat } from './bots-tune';

export interface Battle {
  teams: TeamCount;
  size: number;
  lives: number;
}
export const PAIRS: Battle = { teams: 2, size: 2, lives: 3 };

/** One round from a seed: one team (a different one each seed) plays as `me`, the rest as `rest`. */
export function battle(seed: number, me: Seat, rest: BotLevel, b: Battle): { won: boolean; game: GameState; turns: number } {
  const r = seededRng(seed);
  const mine = seed % b.teams;
  const seats = Array.from({ length: b.teams * b.size }, (_, i) => ({ id: `p${i}`, name: `P${i}`, team: Math.floor(i / b.size) }));
  const g = newGame({ ...DEFAULT_SETTINGS, lives: b.lives, teams: b.teams, maxPlayers: seats.length }, turnOrder(seats, b.teams), r);
  let turns = 0;
  for (let n = 0; g.phase !== 'over' && n < 6000; n++) {
    const pid = toAct(g) ?? '';
    const level = g.players.find((p) => p.id === pid)?.team === mine ? me : rest;
    const move = level === 'random' ? null : botMove(g, pid, r, level);
    if (g.phase === 'play') turns += 1;
    if (move?.t === 'play') play(g, pid, move.card, move.pit, move.ace, r);
    else if (move?.t === 'choose') choose(g, pid, move.victim, r);
    else actFor(g, r);
  }
  return { won: g.winTeam === mine, game: g, turns };
}

/** How often a team of `me` wins, and the mean number of turns in a round. */
export function winRate(tables: number, me: Seat, rest: BotLevel, b: Battle = PAIRS): { won: number; turns: number } {
  let [won, turns] = [0, 0];
  for (let i = 0; i < tables; i++) {
    const got = battle(9000 + i, me, rest, b);
    if (got.won) won += 1;
    turns += got.turns;
  }
  return { won: won / tables, turns: turns / tables };
}

if (process.argv[1]?.endsWith('teams-tune.ts')) {
  const text = (name: string): string | undefined => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1];
  const tables = Number(process.argv.slice(2).find((a) => /^\d+$/.test(a)) ?? 400);
  const teams = LIMITS.teams.find((n) => n === Number(text('teams') ?? 2)) ?? 2;
  const b: Battle = { teams, size: Number(text('size') ?? 2), lives: Number(text('lives') ?? 3) };
  const rest = BOT_LEVELS.find((l) => l === text('rest')) ?? 'medium';
  const all: Seat[] = ['random', ...BOT_LEVELS];
  const wanted = text('me')?.split(',') ?? ['random', 'easy', 'medium', 'hard'];
  console.log(`${b.teams} teams of ${b.size}, ${b.lives} lives: one team against ${rest} bots, ${tables} rounds (a fair team wins ${(100 / b.teams).toFixed(0)}%):`);
  for (const me of all.filter((l) => wanted.includes(l))) {
    const { won, turns } = winRate(tables, me, rest, b);
    console.log(`  ${me.padEnd(10)} wins ${(won * 100).toFixed(1)}%  ${turns.toFixed(0)} turns a round`);
  }
}
