import { teamsLeft } from './teams';
import type { GameState, Player } from './types';

/** What a table is worth to a team, and so what every hit and every life given is worth. A player's
 *  lives are worth less the more they have: the last one keeps a turn in the round for their team,
 *  the fifth is a spare. A team is as strong as its players together, and its chance of winning is
 *  its share of all the teams' strength. So a hit is worth more on a player nearly out and on the
 *  team that is ahead, with no rule for either. */

export const WORTH = {
  /** How fast a life is worth less with every one already held. */
  fade: 0.7,
  /** How far ahead in strength a team must be to be likely to win: more is surer. */
  edge: 0.55,
} as const;

const LIFE = Array.from({ length: 64 }, (_, n) => {
  let sum = 0;
  for (let i = 1; i <= n; i++) sum += i ** -WORTH.fade;
  return sum;
});
export const strengthOf = (lives: number): number => LIFE[Math.min(LIFE.length - 1, Math.max(0, lives))] ?? 0;

/** Each team's strength, by team. */
export function strengths(players: readonly Pick<Player, 'team' | 'out' | 'lives'>[]): number[] {
  const out: number[] = [];
  for (const p of players) {
    if (p.team === undefined) continue;
    out[p.team] = (out[p.team] ?? 0) + (p.out ? 0 : strengthOf(p.lives));
  }
  return out;
}

/** A team's chance of winning from these strengths. A team with nothing left has none. */
export function chance(of: readonly number[], team: number): number {
  let all = 0;
  for (const s of of) if (s) all += Math.exp(WORTH.edge * s);
  const mine = of[team] ?? 0;
  return mine && all ? Math.exp(WORTH.edge * mine) / all : 0;
}

/** What a table is worth to a team, from 0 (lost) to 1 (won). */
export function teamWorth(s: GameState, team: number): number {
  if (s.phase === 'over') return s.winTeam === team ? 1 : 0;
  return teamsLeft(s.players).includes(team) ? chance(strengths(s.players), team) : 0;
}

/** What changing one player's lives does to a team's chance: below 0 is bad for it. */
export function swing(of: readonly number[], p: Pick<Player, 'team' | 'lives'>, change: number, team: number): number {
  if (p.team === undefined) return 0;
  const after = [...of];
  after[p.team] = (of[p.team] ?? 0) - strengthOf(p.lives) + strengthOf(p.lives + change);
  return chance(after, team) - chance(of, team);
}
