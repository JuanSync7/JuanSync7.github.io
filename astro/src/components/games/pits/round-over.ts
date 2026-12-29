import type { RoomView, TableView } from '../../../lib/games/pits/protocol';
import { namer, teamName } from './describe';

/** How the round ended, in one line, from this player's side. */
export function roundOver(view: RoomView, table: TableView): string {
  const { who } = namer(view.seats, view.you);
  if (table.winTeam !== null) {
    const names = view.seats.filter((s) => s.team === table.winTeam && s.playing).map((s) => who(s.id));
    const mine = view.seats.find((s) => s.id === view.you)?.team === table.winTeam;
    return `${mine ? 'Your team is' : `${teamName(table.winTeam)} is`} the last one standing: ${names.join(', ')}.`;
  }
  if (table.loser) {
    const you = table.loser === view.you;
    return `${who(table.loser)} ${you ? 'are' : 'is'} out of lives and ${you ? 'lose' : 'loses'} the round. Everyone else survives.`;
  }
  if (table.winner) return `${who(table.winner)} ${table.winner === view.you ? 'are' : 'is'} the last one standing.`;
  return 'The round is over.';
}
