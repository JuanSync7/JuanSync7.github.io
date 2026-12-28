import { powerName } from '../../../data/power-words';
import type { SeatView } from '../../../lib/games/pits/protocol';
import type { LogEntry } from '../../../lib/games/pits/types';

const SUIT_SIGN = { S: '♠', H: '♥', D: '♦', C: '♣' } as const;

export const cardText = (c: { rank: string; suit: keyof typeof SUIT_SIGN }): string => `${c.rank}${SUIT_SIGN[c.suit]}`;

/** The letter a shared core goes by (`mid-0` is A), or null for a player's core. */
export function sharedLetter(id?: string): string | null {
  const n = /^mid-(\d)$/.exec(id ?? '')?.[1];
  return n === undefined ? null : ('ABCD'[Number(n)] ?? n);
}

/** The team a health silo belongs to (`heal-0` is the first team's), or null for any other pit. */
export function healthTeam(id?: string): number | null {
  const n = /^heal-(\d)$/.exec(id ?? '')?.[1];
  return n === undefined ? null : Number(n);
}

/** A team by the number the table knows it by. */
export const teamName = (team: number): string => `Team ${team + 1}`;

/** Names for the people and pits in a log line, from one seat's point of view. */
export function namer(seats: readonly SeatView[], you: string) {
  const mine = seats.find((s) => s.id === you)?.team;
  const who = (id?: string): string => (id === you ? 'You' : (seats.find((s) => s.id === id)?.name ?? 'Someone'));
  const pit = (id?: string): string => {
    const letter = sharedLetter(id);
    if (letter) return `shared core ${letter}`;
    const team = healthTeam(id);
    if (team !== null) return `${team === mine ? 'your team' : teamName(team)}'s health silo`;
    return id === you ? 'your core' : `${who(id)}'s core`;
  };
  const teamOf = (id?: string | null): number | undefined => seats.find((s) => s.id === id)?.team ?? undefined;
  return { who, pit, teamOf };
}

/** One line of the table's history in plain words. */
export function describe(e: LogEntry, seats: readonly SeatView[], you: string): string {
  const { who, pit } = namer(seats, you);
  const by = who(e.by);
  const target = who(e.target);
  switch (e.kind) {
    case 'play':
      return e.card ? `${by} played ${cardText(e.card)}${e.power ? ` with ${powerName(e.power).toLowerCase()}` : ''} on ${pit(e.pit)}: ${e.total}.` : `${by} played on ${pit(e.pit)}.`;
    case 'twentyone':
      return `Meltdown on ${pit(e.pit)}, aimed at ${e.target === you ? 'you' : target}.`;
    case 'bust':
      return `${by} overloaded ${pit(e.pit)} with ${e.total} and takes the blame.`;
    case 'hit':
      return `${target} took the blame and lost ${(e.lost ?? 1) > 1 ? `${e.lost} lives` : 'a life'}: ${e.total} left.`;
    case 'heal':
      return `${by} gave ${e.target === e.by ? (e.by === you ? 'yourself' : 'themselves') : e.target === you ? 'you' : target} a life from ${pit(e.pit)}: ${e.total} now.`;
    case 'life':
      return `${by} gained a life from a power card: ${e.total} now.`;
    case 'swap':
      return `${by} swapped ${e.by === you ? 'your' : 'their'} power card${e.power ? ` (${powerName(e.power).toLowerCase()})` : ''}.`;
    case 'skip':
      return `${target} ${e.target === you ? 'miss your' : 'misses their'} turn.`;
    case 'out':
      return `${target} ${e.target === you ? 'are' : 'is'} out of lives. ${e.target === you ? 'Your' : 'Their'} reactor is wasted.`;
    case 'shuffle':
      return `${e.voted ? 'Everyone agreed to a reshuffle' : 'Reshuffle'}: every cleared card went back in with the rest of the pile, ${e.total} to draw.`;
    case 'reset':
      return 'Nobody held a card: every core was emptied into the deck and the hands were dealt again.';
    case 'chain':
      return `Chain reaction: ${e.total} meltdowns in a row.`;
    case 'timeout':
      return `${target} ran out of time. The table played for ${e.target === you ? 'you' : 'them'}.`;
    case 'left':
      return `${target} left the table.`;
    case 'agreed':
      return 'The new rules are agreed. They start with the next full turn of the table.';
    case 'rules':
      return 'The new rules are in force.';
    case 'refused':
      return `${by} disagreed. The vote is over.`;
  }
}
