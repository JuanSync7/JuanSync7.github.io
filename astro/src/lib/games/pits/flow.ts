import { placeCut, shuffle } from './deck';
import { teamsLeft } from './teams';
import { LIMITS, type Card, type GameState, type LogEntry, type Pit, type Player, type Rng } from './types';

/** How a round moves along: its history, the shoe, lives, and whose turn is next. */

const LOG_KEEP = 40;

export function note(s: GameState, entry: Omit<LogEntry, 'n'>): void {
  s.seq += 1;
  s.log.push({ ...entry, n: s.seq });
  if (s.log.length > LOG_KEEP) s.log.splice(0, s.log.length - LOG_KEEP);
}

/** A line in the history that is not a move: the clock on whoever is to act runs on through it. */
export function aside(s: GameState, entry: Omit<LogEntry, 'n'>): void {
  note(s, entry);
  s.asides = (s.asides ?? 0) + 1;
}

/** The moves made so far, as a number that changes with every move and with nothing else. */
export const beat = (s: GameState): number => s.seq - (s.asides ?? 0);

export const alive = (s: GameState): Player[] => s.players.filter((p) => !p.out);

/** Every cleared card goes back into the draw pile, and the whole pile (what was left of it and
 *  what came back) is shuffled together. Cards still in a hand or a reactor stay where they are:
 *  a reactor's cards are its total. */
export function reshuffle(s: GameState, rng: Rng, voted = false): void {
  s.deck = shuffle([...s.deck, ...s.discard], rng);
  s.discard = [];
  s.blind = [];
  s.shuffles += 1;
  s.cut = s.settings.shoe === 'cut' ? placeCut(s.deck.length, rng, s.settings.cutAt) : null;
  if (voted) aside(s, { kind: 'shuffle', total: s.deck.length, voted });
  else note(s, { kind: 'shuffle', total: s.deck.length });
}

function drawOne(s: GameState, rng: Rng): Card | null {
  if (s.deck.length === 0) {
    if (s.discard.length === 0) return null;
    reshuffle(s, rng);
  }
  const card = s.deck.pop() ?? null;
  if (s.cut !== null && s.deck.length <= s.cut && s.discard.length > 0) reshuffle(s, rng);
  return card;
}

export function refill(s: GameState, p: Player, rng: Rng): void {
  while (p.hand.length < LIMITS.hand) {
    const c = drawOne(s, rng);
    if (!c) return;
    p.hand.push(c);
  }
}

export function clearPit(s: GameState, pit: Pit): void {
  for (const c of pit.cards) s.discard.push({ id: c.id, suit: c.suit, rank: c.rank });
  pit.cards = [];
  pit.total = 0;
  delete pit.shift;
}

/** A player leaves the table for good: their hand and their pit go to the discards. */
export function retire(s: GameState, p: Player): void {
  p.out = true;
  // Face down: nobody at the table saw these cards.
  s.blind = [...(s.blind ?? []), ...p.hand.map((c) => c.id)];
  s.discard.push(...p.hand);
  p.hand = [];
  if (p.power) s.powers?.used.push(p.power);
  p.power = null;
  const pit = s.pits.find((x) => x.owner === p.id);
  if (pit) clearPit(s, pit);
  s.pits = s.pits.filter((x) => x.owner !== p.id);
  // A team with nobody left has no use for its health silo.
  if (p.team === undefined || teamsLeft(s.players).includes(p.team)) return;
  const health = s.pits.find((x) => x.team === p.team);
  if (health) clearPit(s, health);
  s.pits = s.pits.filter((x) => x !== health);
}

export function settle(s: GameState): void {
  const left = alive(s);
  if (s.settings.teams) {
    const teams = teamsLeft(s.players);
    if (teams.length > 1) return;
    s.phase = 'over';
    s.winTeam = teams[0] ?? null;
    return;
  }
  if (left.length > 1) return;
  s.phase = 'over';
  s.winner = left[0]?.id ?? null;
}

/** A player loses a life to what happened at a pit. */
export function hurt(s: GameState, victim: Player, by: Player, pit: string, cost = 1): void {
  const lost = Math.min(victim.lives, Math.max(1, cost));
  victim.lives -= lost;
  victim.stats.taken += 1;
  note(s, { kind: 'hit', by: by.id, target: victim.id, pit, total: victim.lives, lost });
  if (victim.lives > 0) return;
  note(s, { kind: 'out', target: victim.id });
  if (s.settings.end === 'first-out') {
    victim.out = true;
    s.phase = 'over';
    s.loser = victim.id;
    return;
  }
  retire(s, victim);
  settle(s);
}

/** Pass the turn to the next player who is in and holds a card. If nobody holds one (every card
 *  is sitting in a pit), the pits are swept back into the shoe and hands are dealt again. */
export function advance(s: GameState, rng: Rng): void {
  const n = s.players.length;
  for (let pass = 0; pass < 2; pass++) {
    for (let step = 1; step <= n; step++) {
      const i = (s.turn + step) % n;
      const p = s.players[i];
      if (i === s.opener) s.lap = (s.lap ?? 0) + 1;
      if (!p || p.out) continue;
      refill(s, p, rng);
      if (p.hand.length === 0) continue;
      // A skip card: the next player misses this one. It never comes back on whoever played it.
      if (s.skip && i !== s.turn) {
        s.skip = false;
        note(s, { kind: 'skip', target: p.id });
        continue;
      }
      s.turn = i;
      s.swapped = false;
      s.skip = false;
      return;
    }
    for (const pit of s.pits) clearPit(s, pit);
    note(s, { kind: 'reset' });
  }
}

export function endTurn(s: GameState, p: Player, rng: Rng): void {
  if (s.phase === 'over') return;
  if (!p.out) refill(s, p, rng);
  advance(s, rng);
}
