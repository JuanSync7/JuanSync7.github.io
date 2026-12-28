import { cardValue } from '../../../lib/games/pits/deck';
import { aceAsks, landing, type PowerCard } from '../../../lib/games/pits/power-cards';
import type { RoomView } from '../../../lib/games/pits/protocol';
import { heals } from '../../../lib/games/pits/teams';
import { LIMITS, type Card, type Pit } from '../../../lib/games/pits/types';

/** A card on a core: the total it makes ('ask' when a blank's number is still to be said), what an ace
 *  counts for, and what to ask first. */
export interface Plan {
  after: number | 'ask';
  ace: 1 | 11;
  ask: 'ace' | 'blank' | null;
  /** What the core reads once a power card has worked on it, before the card lands. */
  from: number;
}

/** What a card would do on a core on your own turn, with your power card or without. */
export function planTurn(pit: Pit, card: Card, aceHigh: boolean, power?: PowerCard): Plan {
  const { total, value } = landing(pit.total, card, 1, power);
  const from = total - value;
  if (power?.kind === 'blank') return { after: 'ask', ace: 1, ask: 'blank', from };
  return { after: total, ace: 1, ask: card.rank === 'A' && aceHigh && aceAsks(power) ? 'ace' : null, from };
}

/** What it would do with a meltdown aimed at you: only a card that makes 21 on another core may be played. */
export function planPass(pit: Pit, card: Card, view: RoomView, burning: string): Plan | null {
  const team = view.seats.find((s) => s.id === view.you)?.team ?? undefined;
  if (pit.id === burning || pit.owner === view.you || heals(pit, team)) return null;
  const need = LIMITS.target - pit.total;
  const ace = card.rank === 'A' && view.settings.aceHigh && need === 11 ? 11 : 1;
  return cardValue(card.rank, ace) === need ? { after: LIMITS.target, ace, ask: null, from: pit.total } : null;
}
