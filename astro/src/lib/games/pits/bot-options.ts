import type { Intent } from './protocol';
import { aceAsks, BLANK_RANGE, landing, type PowerCard, type PowerKind } from './power-cards';
import { LIMITS, type Card, type GameState, type Pit, type Player } from './types';

/** The plays open to a bot on its turn, with and without its power card, and when that card is better swapped. */

export interface Option {
  card: Card;
  pit: Pit;
  ace: 1 | 11;
  /** What the reactor stands on after it. */
  total: number;
  /** The power card played with it, and what it is told (what a blank counts for, else 0). */
  power?: PowerCard;
  boost?: number;
}

/** Every number card on every reactor, played alone. */
export function options(s: GameState, me: Player): Option[] {
  return me.hand.flatMap((card) => s.pits.flatMap((pit) => faces(s, card).map((ace) => ({ card, pit, ace, total: landing(pit.total, card, ace).total }))));
}

const faces = (s: GameState, card: Card, power?: PowerCard): readonly (1 | 11)[] =>
  card.rank === 'A' && s.settings.aceHigh && aceAsks(power) ? [1, 11] : [1];

/** The numbers worth calling a blank on a reactor: the one that makes 21, and the least it can add. */
function calls(power: PowerCard, total: number): number[] {
  const [low, high] = BLANK_RANGE;
  if (power.kind !== 'blank') return [0];
  const need = LIMITS.target - total;
  return need > low && need <= high ? [need, low] : [low];
}

/** Every play with the power card this player may use now: none at a table without them, or once it has
 *  been swapped this turn. */
export function powered(s: GameState, me: Player): Option[] {
  const { power } = me;
  if (!s.powers || !power || s.swapped) return [];
  return me.hand.flatMap((card) =>
    s.pits.flatMap((pit) =>
      faces(s, card, power).flatMap((ace) =>
        calls(power, pit.total).map((boost) => ({ card, pit, ace, total: landing(pit.total, card, ace, power, boost).total, power, boost })),
      ),
    ),
  );
}

export const playOf = (o: Option): Intent => ({
  t: 'play',
  card: o.card.id,
  pit: o.pit.id,
  ace: o.ace,
  ...(o.boost === undefined ? {} : { boost: o.boost }),
});

/** The power cards a good bot swaps when it does not play them. A played card is replaced at once, so none
 *  is worth saving for later (a bot that waited for a bigger gain lost more), and swapping the stronger
 *  kinds as well changed nothing (`npm run games:teams:tune -- --powers`). */
const POOR: readonly PowerKind[] = ['minus', 'skip'];

/** Whether a player who is not going to use their power card this turn does better to swap it. */
export const worthSwapping = (s: GameState, me: Player): boolean => Boolean(s.powers && me.power && !s.swapped && POOR.includes(me.power.kind));
