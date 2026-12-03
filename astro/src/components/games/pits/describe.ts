import type { SeatView } from '../../../lib/games/pits/protocol';
import type { LogEntry } from '../../../lib/games/pits/types';

const SUIT_SIGN = { S: '♠', H: '♥', D: '♦', C: '♣' } as const;

export const cardText = (c: { rank: string; suit: keyof typeof SUIT_SIGN }): string => `${c.rank}${SUIT_SIGN[c.suit]}`;

/** Names for the people and pits in a log line, from one seat's point of view. */
export function namer(seats: readonly SeatView[], you: string) {
  const who = (id?: string): string => (id === you ? 'You' : (seats.find((s) => s.id === id)?.name ?? 'Someone'));
  const pit = (id?: string): string => {
    if (id === 'mid-0') return 'the left shared core';
    if (id === 'mid-1') return 'the right shared core';
    return id === you ? 'your core' : `${who(id)}'s core`;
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
      return `Meltdown on ${pit(e.pit)}, aimed at ${e.target === you ? 'you' : target}.`;
    case 'bust':
      return `${by} overloaded ${pit(e.pit)} with ${e.total}.`;
    case 'hit':
      return `${target} took the blame and lost a life: ${e.total} left.`;
    case 'out':
      return `${target} ${e.target === you ? 'are' : 'is'} out of lives. ${e.target === you ? 'Your' : 'Their'} reactor is wasted.`;
    case 'shuffle':
      return `The cleared cards were shuffled back in: ${e.total} to draw.`;
    case 'reset':
      return 'Every card was on the table, so the cores were swept back into the deck.';
    case 'chain':
      return `Chain reaction: ${e.total} meltdowns in a row.`;
    case 'timeout':
      return `${target} ran out of time, so the table played for ${e.target === you ? 'you' : 'them'}.`;
    case 'left':
      return `${target} left the table.`;
  }
}
