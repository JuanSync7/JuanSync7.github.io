import type { SeatView } from '../../../lib/games/pits/protocol';

/** The seats for a table of players: a team's together, in turn order within it. Without teams, as
 *  they come. */
export const byTeam = (seats: readonly SeatView[]): SeatView[] =>
  [...seats].sort((a, b) => (a.team ?? -1) - (b.team ?? -1));
