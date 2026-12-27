import { aceAsks, BLANK_RANGE, landing, powerPack, type PowerCard } from './power-cards';
import { LIMITS, type Card } from './types';

/** How likely a power card is to take a reactor to 21: for a teammate's, which is seen, and for a
 *  rival's, which is not. */

/** The chance that one card counts for each number from 0 to 11. */
export type Odds = readonly number[];

/** Whether this power card, played with one of these cards, takes a reactor on `total` to 21. */
export function reaches(power: PowerCard | undefined, hand: readonly Card[], total: number): boolean {
  if (!power || !hand.length) return false;
  if (power.kind === 'full') return true;
  const need = LIMITS.target - total;
  if (power.kind === 'blank') return need >= BLANK_RANGE[0] && need <= BLANK_RANGE[1];
  return hand.some((c) => [1, 11].some((ace) => (ace === 1 || (c.rank === 'A' && aceAsks(power))) && landing(total, c, ace === 11 ? 11 : 1, power).total === LIMITS.target));
}

const HAND = 4;
const PACK = powerPack();
const known = new Map<Odds, Odds>();

/** For each total a reactor can stand on, the chance that one power card out of `pool` with a hand of four
 *  cards at these odds finishes it. */
export function surges(odds: Odds, pool: readonly PowerCard[] = PACK): Odds {
  const kept = pool === PACK ? known.get(odds) : undefined;
  if (kept) return kept;
  const any = (need: number): number => 1 - (1 - (odds[need] ?? 0)) ** HAND;
  const chance = (power: PowerCard, total: number): number => {
    const need = LIMITS.target - total;
    switch (power.kind) {
      case 'full':
        return 1;
      case 'blank':
        return need <= BLANK_RANGE[1] ? 1 : 0;
      case 'minus':
        return any(LIMITS.target - Math.max(0, total - power.n));
      case 'half':
        return any(LIMITS.target - Math.floor(total / 2));
      case 'double':
        return need % 2 === 0 && need <= 20 ? any(need / 2) : 0;
      default:
        return 0;
    }
  };
  const out = Array.from({ length: LIMITS.target }, (_, total) => pool.reduce((sum, c) => sum + chance(c, total), 0) / Math.max(1, pool.length));
  if (pool === PACK) known.set(odds, out);
  return out;
}
