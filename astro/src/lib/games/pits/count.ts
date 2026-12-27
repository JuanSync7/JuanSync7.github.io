import { buildShoe, placeCut, seededRng, shuffle } from './deck';
import { powerPack, type PowerCard } from './power-cards';
import { sameTeam } from './teams';
import { LIMITS, type Card, type GameState, type Player, type Rng } from './types';

/** What a player who counts cards knows, and the tables they can imagine from it.
 *
 *  A counter at the table sees every card that lands on a core and remembers it until the
 *  reshuffle sends it back into the shoe. With the play-by-play off a core shows only its top
 *  card, but each card is on top the moment it lands (and a card that overloads a core shows in
 *  the total it reached), so a perfect memory misses nothing. What a counter can never see:
 *  another player's hand (a teammate's is open to them), the order of the draw pile, where a random cut card sits, and the hand
 *  of a player who left, put face down on the pile.
 *
 *  So the cards nobody has shown are spread over the other hands, the draw pile and the face-down
 *  discards, and as far as the counter can tell, any arrangement of them is as likely as any
 *  other. `imagine` deals one such arrangement onto a copy of the table. */

/** Whether this player sees another's cards: their own, and in a team battle their teammates'. */
const sees = (s: GameState, me: string, p: Player): boolean => {
  const mine = s.players.find((x) => x.id === me);
  return p.id === me || (mine !== undefined && sameTeam(mine, p));
};

/** The ids of every card this player can see or remember. */
function known(s: GameState, me: string): Set<string> {
  const blind = new Set(s.blind ?? []);
  const out = new Set<string>();
  for (const p of s.players) if (sees(s, me, p)) for (const c of p.hand) out.add(c.id);
  for (const pit of s.pits) for (const c of pit.cards) out.add(c.id);
  for (const c of s.discard) if (!blind.has(c.id)) out.add(c.id);
  return out;
}

/** Every card this player has not seen since the last reshuffle, in the shoe's own order (so
 *  nothing about where they really are leaks into what is done with them). */
export function unseen(s: GameState, me: string): Card[] {
  const seen = known(s, me);
  return buildShoe(s.settings.decks).filter((c) => !seen.has(c.id));
}

/** The power cards this player has not seen: the ones to draw and the ones rivals hold. Used ones lie face up. */
export function unseenPowers(s: GameState, me: string): PowerCard[] {
  if (!s.powers) return [];
  const seen = new Set(s.powers.used.map((c) => c.id));
  for (const p of s.players) if (p.power && sees(s, me, p)) seen.add(p.power.id);
  return powerPack().filter((c) => !seen.has(c.id));
}

/** How many of the unseen cards would take a core on `total` to exactly 21, as a share of them. */
export function finishChance(pool: readonly Card[], total: number, aceHigh: boolean): number {
  const need = LIMITS.target - total;
  if (!pool.length || need < 1 || need > 11) return 0;
  const fits = pool.filter((c) => {
    if (c.rank === 'A') return need === 1 || (need === 11 && aceHigh);
    const v = ['J', 'Q', 'K', '10'].includes(c.rank) ? 10 : Number(c.rank);
    return v === need;
  });
  return fits.length / pool.length;
}

/** A copy of the table with the unseen cards dealt at random: into the other hands (each as many
 *  as it holds), the face-down discards, and the draw pile in a random order, with a random cut
 *  card where the host left it to chance. Everything this player knows stays as it is. */
export function imagine(s: GameState, me: string, seed: number): GameState {
  const rng: Rng = seededRng(seed);
  const t = structuredClone(s);
  const pool = shuffle(unseen(s, me), rng);
  const take = (n: number): Card[] => pool.splice(0, n);
  for (const p of t.players) if (!sees(t, me, p)) p.hand = take(p.hand.length);
  const blind = new Set(s.blind ?? []);
  const faceDown = take(blind.size);
  t.discard = [...s.discard.filter((c) => !blind.has(c.id)), ...faceDown];
  t.blind = faceDown.map((c) => c.id);
  t.deck = pool;
  if (t.powers) {
    const powers = shuffle(unseenPowers(s, me), rng);
    for (const p of t.players) if (p.power && !sees(t, me, p)) p.power = powers.pop() ?? null;
    t.powers.deck = powers;
  }
  if (t.cut !== null && t.settings.cutAt === 0) {
    // Somewhere in the last part of the pile it was placed in, and not reached yet.
    const placed = placeCut(s.settings.decks * 52 - LIMITS.hand * s.players.length, rng);
    t.cut = Math.min(placed, Math.max(0, t.deck.length - 1));
  }
  return t;
}
