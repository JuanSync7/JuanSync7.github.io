import { cardValue } from './deck';
import { clearPit, endTurn, hurt, note, refill } from './flow';
import { heals, sameTeam } from './teams';
import { LIMITS, type GameState, type Outcome, type Pit, type Player, type Rng } from './types';

/** A meltdown in flight. A pit has reached exactly 21 and is aimed at a player, who has a short
 *  time to pass it on: a card that takes another pit to exactly 21 moves the blast to that pit's
 *  owner, who gets the same chance. Whoever does not pass it on takes it: at once if they say so,
 *  or when the clock runs out. */

const REFUSED = 'Only a card that takes another core to exactly 21 passes it on.';

/** A pit at 21 is aimed at a player. On the player who made it, it lands at once. */
export function strike(s: GameState, by: Player, pit: Pit, victim: Player, rng: Rng): void {
  s.chain += 1;
  note(s, { kind: 'twentyone', by: by.id, pit: pit.id, target: victim.id });
  if (s.chain > 1) note(s, { kind: 'chain', total: s.chain });
  s.react = { victim: victim.id, by: by.id, pit: pit.id };
  if (victim !== by) victim.stats.aimed += 1;
  s.phase = 'react';
  if (victim === by) land(s, rng);
}

/** The blast lands on whoever it was aimed at, and the turn that started it all ends. */
export function land(s: GameState, rng: Rng): Outcome {
  const r = s.react;
  if (s.phase !== 'react' || !r) return { ok: false, error: 'Nothing is in flight.' };
  const victim = s.players.find((x) => x.id === r.victim);
  const by = s.players.find((x) => x.id === r.by) ?? victim;
  const pit = s.pits.find((x) => x.id === r.pit);
  s.react = null;
  s.phase = 'play';
  if (pit) clearPit(s, pit);
  if (victim && by && !victim.out) {
    if (victim !== by && !sameTeam(victim, by)) by.stats.hits += 1;
    // A chain reaction costs one life, or (if the host says so) one for every meltdown in it.
    hurt(s, victim, by, r.pit, s.settings.chainCost === 'each' ? s.chain : 1);
  }
  const turn = s.players[s.turn];
  if (turn) endTurn(s, turn, rng);
  return { ok: true };
}

/** The player in the blast decides to take it: it lands now. */
export function yieldTo(s: GameState, pid: string, rng: Rng): Outcome {
  if (s.phase !== 'react' || s.react?.victim !== pid) return { ok: false, error: 'Nothing is aimed at you.' };
  return land(s, rng);
}

/** Pass the blast on: play a card that takes another pit to exactly 21. */
export function deflect(s: GameState, pid: string, cardId: string, pitId: string, aceAs: 1 | 11, rng: Rng): Outcome {
  const r = s.react;
  if (!r || r.victim !== pid) return { ok: false, error: 'It is not yours to pass on.' };
  const p = s.players.find((x) => x.id === pid);
  const at = p?.hand.findIndex((c) => c.id === cardId) ?? -1;
  const card = p?.hand[at];
  const pit = s.pits.find((x) => x.id === pitId);
  if (!p || !card || !pit) return { ok: false, error: 'That card or core is not on the table.' };
  const value = cardValue(card.rank, aceAs === 11 && s.settings.aceHigh ? 11 : 1);
  // Their own team's health silo saves a life, it does not move a meltdown.
  if (pit.id === r.pit || pit.owner === pid || heals(pit, p.team) || pit.total + value !== LIMITS.target) return { ok: false, error: REFUSED };
  p.hand.splice(at, 1);
  pit.cards.push({ ...card, value, by: pid });
  pit.total += value;
  note(s, { kind: 'play', by: pid, pit: pit.id, card, total: pit.total });
  const spent = s.pits.find((x) => x.id === r.pit);
  if (spent) clearPit(s, spent);
  s.react = null;
  refill(s, p, rng);
  p.stats.passed += 1;
  if (pit.owner === null) {
    s.phase = 'choose';
    s.chooser = pid;
    return { ok: true };
  }
  strike(s, p, pit, s.players.find((x) => x.id === pit.owner) ?? p, rng);
  return { ok: true };
}
