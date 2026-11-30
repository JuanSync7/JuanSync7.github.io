import type { SeatView } from '../../../lib/games/pits/protocol';
import type { LogEntry } from '../../../lib/games/pits/types';

const SUIT_SIGN = { S: '♠', H: '♥', D: '♦', C: '♣' } as const;

export const cardText = (c: { rank: string; suit: keyof typeof SUIT_SIGN }): string => `${c.rank}${SUIT_SIGN[c.suit]}`;

/** Names for the people and pits in a log line, from one seat's point of view. */
export function namer(seats: readonly SeatView[], you: string) {
  const who = (id?: string): string => (id === you ? 'You' : (seats.find((s) => s.id === id)?.name ?? 'Someone'));
  const pit = (id?: string): string => {
    if (id === 'mid-0') return 'the left shared pit';
    if (id === 'mid-1') return 'the right shared pit';
    return id === you ? 'your pit' : `${who(id)}'s pit`;
  };
  return { who, pit };
}

/** One line of the table's history in plain words. */
export function describe(e: LogEntry, seats: readonly SeatView[], you: string): string {
  const { who, pit } = namer(seats, you);
  const by = who(e.by);
  const target = who(e.target);
  switch (e.kind) {
    case 'play':
      return `${by} played ${e.card ? cardText(e.card) : 'a card'} on ${pit(e.pit)}: ${e.total}.`;
    case 'twentyone':
      return `Exact 21 on ${pit(e.pit)}. ${target} ${e.target === you ? 'pay' : 'pays'}.`;
    case 'bust':
      return `${by} went over 21 on ${pit(e.pit)} with ${e.total}.`;
    case 'hit':
      return `${target} lost a life: ${e.total} left.`;
    case 'out':
      return `${target} ${e.target === you ? 'are' : 'is'} out of lives.`;
    case 'shuffle':
      return `The cleared cards were shuffled back in: ${e.total} to draw.`;
    case 'reset':
      return 'Every card was on the table, so the pits were swept back into the deck.';
    case 'left':
      return `${target} left the table.`;
  }
}
