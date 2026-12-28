import type { SeatView } from './protocol';
import { isShared, teamSize } from './teams';
import type { Pit, Settings } from './types';

/** Which reactor on the plant's drawing is whose, from one player's side: yours always stands at the
 *  front left. Round the table the players follow in turn order; in a team battle your team has the
 *  front left edge, the others follow clockwise, and a team's players stand along its line in turn
 *  order with their health silo at the end. Pure, so the check and the page share it. */

export interface Seating {
  /** The plant's drawing for this table (pages/games/plant). */
  sheet: string;
  /** The teams in the order their edges come, yours first; none without teams. */
  teams: number[];
  /** The players, each with their place on the sheet. */
  spots: { seat: SeatView; at: number }[];
  /** Every place on the sheet, taken or not. */
  places: number;
  /** The place on the sheet of a shared silo or of a team's health silo, by what the pit is. */
  sharedAt: (index: number) => number;
  healthAt: (team: number) => number;
}

/** The players in turn from `from` on. */
const turned = <T>(all: readonly T[], from: number): T[] => [...all.slice(from), ...all.slice(0, from)];

export function seatingOf(seats: readonly SeatView[], you: string, s: Settings, places: number, shared: number): Seating {
  const mine = seats.find((x) => x.id === you);
  if (!s.teams) {
    const around = turned(seats, Math.max(0, seats.findIndex((x) => x.id === you)));
    return {
      sheet: `${places}-${shared}`,
      teams: [],
      spots: around.map((seat, at) => ({ seat, at })),
      places,
      sharedAt: (i) => i,
      healthAt: (t) => t,
    };
  }
  const teams = turned(Array.from({ length: s.teams }, (_, t) => t), mine?.team ?? 0);
  const size = places / s.teams;
  const edge = (t: number): number => teams.indexOf(t);
  return {
    sheet: `teams/${s.teams}-${size}`,
    teams,
    spots: teams.flatMap((t, e) =>
      seats.filter((x) => x.team === t).slice(0, size).map((seat, i) => ({ seat, at: e * size + i })),
    ),
    places,
    sharedAt: edge,
    healthAt: edge,
  };
}

/** The seating of a round being played: a place for everyone in it. */
export function tableSeating(seats: readonly SeatView[], you: string, s: Settings, pits: readonly Pit[]): Seating {
  const players = seats.filter((x) => x.playing);
  if (!s.teams) return seatingOf(players, you, s, players.length, pits.filter(isShared).length || s.shared);
  const most = Math.max(...Array.from({ length: s.teams }, (_, t) => players.filter((x) => x.team === t).length), 2);
  return seatingOf(players, you, s, most * s.teams, s.teams);
}

/** The seating of the waiting room: every seat the host has set, taken or open. */
export const roomSeating = (seats: readonly SeatView[], you: string, s: Settings): Seating =>
  seatingOf(seats, you, s, s.teams ? teamSize(s) * s.teams : s.maxPlayers, s.shared);
