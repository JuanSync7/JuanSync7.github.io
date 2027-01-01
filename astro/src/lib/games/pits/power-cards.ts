import { cardValue } from './deck';
import { LIMITS, type Card } from './types';

/** The power deck: what each power card is, and what it does to a play. A power card is played with a
 *  number card on the player's own turn. Some change the reactor before the card lands, some change
 *  what the card counts for, and some leave the reactor alone. */

export type PowerKind =
  /** The reactor goes down by `n` (never below 0) before the card lands. */
  | 'minus'
  /** The reactor is halved, rounded down, before the card lands. */
  | 'half'
  /** The card counts twice. */
  | 'double'
  /** The next player misses their turn. */
  | 'skip'
  /** The card counts for any number from 1 to 10, as its player says. */
  | 'blank'
  /** The card takes the reactor to exactly 21, whatever it was on. */
  | 'full'
  /** Whoever plays it gains a life. */
  | 'life';

export interface PowerCard {
  /** Unique in the power deck. */
  id: string;
  kind: PowerKind;
  /** How much a minus card takes off; 0 on any other. */
  n: number;
}

/** What a blank may count for. */
export const BLANK_RANGE = [1, 10] as const;

/** How many of each stand in the deck. The two that need no setting up are there once. */
const PACK: readonly { kind: PowerKind; n?: number; of: number }[] = [
  { kind: 'minus', n: 1, of: 2 },
  { kind: 'minus', n: 2, of: 2 },
  { kind: 'minus', n: 3, of: 2 },
  { kind: 'minus', n: 4, of: 2 },
  { kind: 'minus', n: 5, of: 2 },
  { kind: 'half', of: 4 },
  { kind: 'double', of: 4 },
  { kind: 'skip', of: 3 },
  { kind: 'blank', of: 2 },
  { kind: 'full', of: 1 },
  { kind: 'life', of: 1 },
];

/** Every power card, in order. */
export const powerPack = (): PowerCard[] =>
  PACK.flatMap(({ kind, n = 0, of }) => Array.from({ length: of }, (_, i) => ({ id: `w-${kind}${n || ''}-${i}`, kind, n })));

export interface Landing {
  /** What the reactor stands on after the play. */
  total: number;
  /** What the card counted for. */
  value: number;
  /** What the power card did to the reactor before it landed (0 or less). */
  shift: number;
}

/** What a card does to a reactor on `total`, with a power card or without. `as` is what a blank counts for. */
export function landing(total: number, card: Pick<Card, 'rank'>, ace: 1 | 11, power?: PowerCard, as = 0): Landing {
  const before = power?.kind === 'minus' ? Math.max(0, total - power.n) : power?.kind === 'half' ? Math.floor(total / 2) : total;
  const value =
    power?.kind === 'full'
      ? LIMITS.target - total
      : power?.kind === 'blank'
        ? as
        : // An ace that counts twice counts 2: twice eleven would always be too much.
          power?.kind === 'double'
          ? 2 * cardValue(card.rank)
          : cardValue(card.rank, ace);
  return { total: before + value, value, shift: before - total };
}

/** Whether an ace played with this power card may still count 1 or 11. */
export const aceAsks = (power?: PowerCard): boolean => !power || !['double', 'blank', 'full'].includes(power.kind);
