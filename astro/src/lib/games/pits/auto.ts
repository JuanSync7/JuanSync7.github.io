import { choose, play } from './engine';
import { note } from './flow';
import { swapPower } from './powers';
import type { Intent } from './protocol';
import { land } from './react';
import type { GameState, Outcome, Rng } from './types';

/** The clock ran out. A meltdown in flight lands on whoever it was aimed at. On a turn, the table
 *  plays a card for the player: any card from their hand onto any core, an ace as 1. While they
 *  were choosing who a shared core's meltdown lands on, it lands on them. */
export function actFor(s: GameState, rng: Rng): Outcome {
  if (s.phase === 'react') return land(s, rng);
  if (s.phase === 'choose' && s.chooser) {
    note(s, { kind: 'timeout', target: s.chooser });
    return choose(s, s.chooser, s.chooser, rng);
  }
  const p = s.players[s.turn];
  const card = p?.hand[rng(p.hand.length)];
  const pit = s.pits[rng(s.pits.length)];
  if (s.phase !== 'play' || !p || !card || !pit) return { ok: false, error: 'There is nothing to play.' };
  note(s, { kind: 'timeout', target: p.id });
  return play(s, p.id, card.id, pit.id, 1, rng);
}

/** Make a bot's move on a table with no room round it (an imagined one, a tournament's), or the clock's
 *  when it has none. */
export function take(s: GameState, pid: string, move: Intent | null, rng: Rng): Outcome {
  if (move?.t === 'play') return play(s, pid, move.card, move.pit, move.ace, rng, move.boost);
  if (move?.t === 'choose') return choose(s, pid, move.victim, rng);
  if (move?.t === 'swap') return swapPower(s, pid, rng);
  return s.phase === 'react' ? land(s, rng) : actFor(s, rng);
}
