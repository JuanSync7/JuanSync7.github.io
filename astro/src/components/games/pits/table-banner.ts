import type { TableView } from '../../../lib/games/pits/protocol';
import type { TurnState } from './TurnBanner';

export interface Banner {
  state: TurnState;
  /** A few words in capitals that say whose move it is, and a line on what to do. */
  head: string;
  line: string;
}

/** What the turn banner says for this moment, from this player's side. */
export function bannerFor(table: TableView, you: string, picked: boolean, who: (id?: string) => string): Banner {
  const name = (id: string | null | undefined): string => who(id ?? undefined);
  if (table.phase === 'over') return { state: 'over', head: 'Round over', line: 'The round is over.' };
  if (table.phase === 'react') {
    const victim = table.react?.victim;
    return victim === you
      ? {
          state: 'alarm',
          head: 'Meltdown aimed at you',
          line: 'Pass the blame with a card that makes 21 on another core, or take the hit now.',
        }
      : { state: 'theirs', head: `${name(victim)} is under fire`, line: 'They can pass the blame on.' };
  }
  if (table.phase === 'choose')
    return table.chooser === you
      ? { state: 'mine', head: 'Your call', line: 'You melted down a shared core. Choose who is blamed.' }
      : {
          state: 'theirs',
          head: `${name(table.chooser)} is choosing`,
          line: 'They melted down a shared core and choose who is blamed.',
        };
  return table.turn === you
    ? {
        state: 'mine',
        head: 'Your turn',
        line: picked ? 'Drop it on a reactor, or tap the reactor.' : 'Play a card into any reactor.',
      }
    : { state: 'theirs', head: `${name(table.turn)}'s turn`, line: 'Wait for their card.' };
}
