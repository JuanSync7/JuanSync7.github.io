import { cardValue } from './deck';
import type { Intent } from './protocol';
import { LIMITS, type Card, type GameState, type Pit, type Player, type Rng } from './types';

/** How a bot plays. It is given what a person in its seat could see and nothing more: its own
 *  hand, every core's total, and everyone's lives. It never reads another hand or the shoe.
 *
 *  The thinking, in order:
 *  1. A meltdown aimed at it: pass it on if a card takes another core to exactly 21, else take it.
 *  2. Choosing who a shared core lands on: whoever has the fewest lives left.
 *  3. Its turn: score every card on every core and play the best.
 *     - exactly 21 on someone else's core is the best move there is, better on a player nearly out;
 *     - going over 21, or 21 on its own core, costs it a life, so only when nothing else is left;
 *     - otherwise a core is judged by how easy it is to finish from where the card leaves it:
 *       its own core should be hard to finish, an opponent's easy, a shared one hard (anyone
 *       may aim a shared core at the bot). */

interface Option {
  card: Card;
  pit: Pit;
  ace: 1 | 11;
  total: number;
}

/** How many of the thirteen ranks take a core from this total to exactly 21 in one card. */
export function finishers(total: number, aceHigh: boolean): number {
  const need = LIMITS.target - total;
  if (need === 10) return 4;
  if (need === 1 || (need === 11 && aceHigh)) return 1;
  return need >= 2 && need <= 9 ? 1 : 0;
}

function options(s: GameState, me: Player): Option[] {
  const out: Option[] = [];
  for (const card of me.hand)
    for (const pit of s.pits) {
      const faces: (1 | 11)[] = card.rank === 'A' && s.settings.aceHigh ? [1, 11] : [1];
      for (const ace of faces) out.push({ card, pit, ace, total: pit.total + cardValue(card.rank, ace) });
    }
  return out;
}

const livesOf = (s: GameState, id: string | null): number => s.players.find((p) => p.id === id)?.lives ?? 0;

function weakest(s: GameState, me: Player, rng: Rng): Player | undefined {
  const others = s.players.filter((p) => !p.out && p.id !== me.id);
  const least = Math.min(...others.map((p) => p.lives));
  const pick = others.filter((p) => p.lives === least);
  return pick[rng(pick.length)];
}

function score(s: GameState, me: Player, o: Option): number {
  const mine = o.pit.owner === me.id;
  if (o.total > LIMITS.target) return -80;
  if (o.total === LIMITS.target) {
    if (mine) return -100;
    // A shared core lands on whoever the bot then picks; an owned one on its owner.
    return o.pit.owner === null ? 90 : 100 - livesOf(s, o.pit.owner);
  }
  const easy = finishers(o.total, s.settings.aceHigh);
  if (mine) return -6 * easy;
  if (o.pit.owner === null) return -2 * easy;
  return 3 * easy;
}

const playOf = (o: Option): Intent => ({ t: 'play', card: o.card.id, pit: o.pit.id, ace: o.ace });

/** The move a bot in this seat makes now, or null when the table is not waiting on it. */
export function botMove(s: GameState, pid: string, rng: Rng): Intent | null {
  const me = s.players.find((p) => p.id === pid);
  if (!me || me.out) return null;
  if (s.phase === 'react') {
    const r = s.react;
    if (!r || r.victim !== pid || r.yielded) return null;
    const pass = options(s, me).filter((o) => o.total === LIMITS.target && o.pit.id !== r.pit && o.pit.owner !== pid);
    const best = pass[rng(pass.length)];
    return best ? playOf(best) : { t: 'yield' };
  }
  if (s.phase === 'choose') {
    if (s.chooser !== pid) return null;
    return { t: 'choose', victim: weakest(s, me, rng)?.id ?? pid };
  }
  if (s.phase !== 'play' || s.players[s.turn]?.id !== pid) return null;
  let best: Option[] = [];
  let top = -Infinity;
  for (const o of options(s, me)) {
    const v = score(s, me, o);
    if (v > top) [top, best] = [v, [o]];
    else if (v === top) best.push(o);
  }
  const pick = best[rng(best.length)];
  return pick ? playOf(pick) : null;
}

/** Who the table is waiting on, or null between rounds. */
export function toAct(s: GameState): string | null {
  if (s.phase === 'react') return s.react && !s.react.yielded ? s.react.victim : null;
  if (s.phase === 'choose') return s.chooser;
  return s.phase === 'play' ? (s.players[s.turn]?.id ?? null) : null;
}
