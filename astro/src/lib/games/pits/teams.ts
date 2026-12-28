import { LIMITS, type Pit, type Player, type Settings, type TeamCount } from './types';

/** Team battles. Two to four teams of the same size, one along each edge of the plant. Every player
 *  keeps their own reactor and their own lives, and sees their teammates' cards. Each team has a
 *  health silo and there is one shared silo in the middle for each team. The turn goes round the
 *  teams: the first player of each, then the second of each, so a team that has lost someone gets
 *  one turn fewer. The last team standing wins. */

export const healId = (team: number): string => `heal-${team}`;

/** The team a health silo belongs to, or null for any other pit. */
export const healthOf = (pit: Pick<Pit, 'team'>): number | null => pit.team ?? null;

/** Whether a pit is a shared one: nobody's core and no team's health silo. */
export const isShared = (pit: Pick<Pit, 'owner' | 'team'>): boolean => pit.owner === null && pit.team === undefined;

/** Whether a 21 here gives a life rather than takes one: the player's own team's health silo. */
export const heals = (pit: Pick<Pit, 'team'>, team: number | undefined): boolean => pit.team !== undefined && pit.team === team;

export const sameTeam = (a: Pick<Player, 'team'>, b: Pick<Player, 'team'>): boolean => a.team !== undefined && a.team === b.team;

/** Whether a player is on the team that won. */
export const isWinner = (p: Pick<Player, 'team'>, won: number | null | undefined): boolean => p.team !== undefined && p.team === won;

/** The teams with somebody still in, in order. */
export const teamsLeft = (players: readonly Pick<Player, 'team' | 'out'>[]): number[] =>
  [...new Set(players.filter((p) => !p.out).flatMap((p) => (p.team === undefined ? [] : [p.team])))].sort((a, b) => a - b);

/** Who a 21 on a shared silo or a health silo may go to: anyone still in for a shared silo; for a
 *  health silo, the team it belongs to (a life given by their own side, a meltdown from any other). */
export function targets<T extends { team?: number | null; out: boolean }>(players: readonly T[], pit: Pick<Pit, 'team'>): T[] {
  const team = healthOf(pit);
  return players.filter((p) => !p.out && (team === null || p.team === team));
}

/** How many players a team has at these settings. */
export const teamSize = (s: Pick<Settings, 'teams' | 'maxPlayers'>): number => (s.teams ? s.maxPlayers / s.teams : 0);

/** The most players a team may have with this many teams: the table seats eight. */
export const mostPerTeam = (teams: TeamCount): number =>
  teams ? Math.min(LIMITS.teamSize[1], Math.floor(LIMITS.players[1] / teams)) : 0;

/** The seats for a number of teams, as near the ones asked for as even teams allow. */
export function evenSeats(teams: TeamCount, seats: number): number {
  if (!teams) return seats;
  return teams * Math.min(mostPerTeam(teams), Math.max(LIMITS.teamSize[0], Math.ceil(seats / teams)));
}

/** The rules a round is played by. A team battle settles some of them itself: a shared silo for each
 *  team, a chain reaction that costs a life for every meltdown in it, and play to the last team. */
export const inForce = (s: Settings): Settings =>
  s.teams ? { ...s, shared: s.teams, chainCost: 'each', end: 'last-standing' } : s;

/** Why these seats cannot start a team battle, or null when they can. */
export function notEven(seats: readonly { team?: number }[], teams: TeamCount): string | null {
  if (!teams) return null;
  const sizes = Array.from({ length: teams }, (_, t) => seats.filter((s) => s.team === t).length);
  const [low, high] = [Math.min(...sizes), Math.max(...sizes)];
  if (low < LIMITS.teamSize[0]) return `Every team needs at least ${LIMITS.teamSize[0]} players.`;
  return low === high ? null : 'Every team needs the same number of players.';
}

/** The seats in turn order: the first player of each team, then the second of each, and so on. */
export function turnOrder<T extends { team?: number }>(seats: readonly T[], teams: TeamCount): T[] {
  if (!teams) return [...seats];
  const sides = Array.from({ length: teams }, (_, t) => seats.filter((s) => s.team === t));
  const most = Math.max(...sides.map((s) => s.length));
  return Array.from({ length: most }, (_, i) => sides.flatMap((side) => side.slice(i, i + 1))).flat();
}

/** Give a team to every seat without one that counts, always the smallest team. With `even`, seats
 *  then move from the largest team to the smallest until they are level: bots first, then whoever
 *  sat down last. */
export function seatTeams<T extends { team?: number; bot?: boolean }>(seats: T[], teams: TeamCount, even = false): void {
  if (!teams) return;
  const size = (t: number): number => seats.filter((s) => s.team === t).length;
  const order = Array.from({ length: teams }, (_, t) => t);
  const smallest = (): number => order.reduce((a, b) => (size(b) < size(a) ? b : a));
  for (const s of seats) if (s.team === undefined || s.team >= teams) s.team = undefined;
  for (const s of seats) s.team ??= smallest();
  for (let guard = 0; even && guard < seats.length; guard++) {
    const [low, high] = [smallest(), order.reduce((a, b) => (size(b) > size(a) ? b : a))];
    if (size(high) - size(low) < 2) return;
    const from = seats.filter((s) => s.team === high).reverse();
    const mover = from.find((s) => s.bot) ?? from[0];
    if (mover) mover.team = low;
  }
}
