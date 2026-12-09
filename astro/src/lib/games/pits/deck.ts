import { LIMITS, RANKS, SUITS, type Card, type GameState, type Rank, type Rng } from './types';

/** The browser's secure generator, without modulo bias. */
export const secureRng: Rng = (n) => {
  if (n <= 1) return 0;
  const limit = Math.floor(0x100000000 / n) * n;
  const buf = new Uint32Array(1);
  for (;;) {
    crypto.getRandomValues(buf);
    const v = buf[0] ?? 0;
    if (v < limit) return v % n;
  }
};

/** A repeatable generator for tests (mulberry32). */
export function seededRng(seed: number): Rng {
  let a = seed >>> 0;
  return (n) => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * n);
  };
}

/** Every card of `decks` standard 52-card decks, in order. */
export function buildShoe(decks: number): Card[] {
  const out: Card[] = [];
  for (let d = 0; d < decks; d++)
    for (const suit of SUITS) for (const rank of RANKS) out.push({ id: `${d}-${rank}${suit}`, suit, rank });
  return out;
}

/** Fisher-Yates, in place. */
export function shuffle<T>(cards: T[], rng: Rng): T[] {
  for (let i = cards.length - 1; i > 0; i--) {
    const j = rng(i + 1);
    const a = cards[i];
    const b = cards[j];
    if (a === undefined || b === undefined) continue;
    cards[i] = b;
    cards[j] = a;
  }
  return cards;
}

export function cardValue(rank: Rank, aceAs: 1 | 11 = 1): number {
  if (rank === 'A') return aceAs;
  if (rank === 'J' || rank === 'Q' || rank === 'K') return 10;
  return Number(rank);
}

/** Where the cut card sits, as the number of cards left to draw when it comes up. A host may name
 *  it (`at`), held to half the pile so a small pile is not reshuffled at every draw; otherwise it
 *  falls at random between 15% and 30% of the pile from the bottom, never under 4. */
export function placeCut(pile: number, rng: Rng, at = 0): number {
  if (at > 0) return Math.max(1, Math.min(at, Math.floor(pile / 2)));
  const low = Math.max(4, Math.floor(pile * 0.15));
  const high = Math.max(low, Math.floor(pile * 0.3));
  return Math.min(Math.max(0, pile - 1), low + rng(high - low + 1));
}

/** The fewest decks a table of this size can be dealt from. */
export function minDecks(players: number): number {
  return Math.max(1, Math.ceil(players / LIMITS.seatsPerDeck));
}

/** Every card the game holds, wherever it is. */
export function allCards(s: GameState): Card[] {
  return [...s.deck, ...s.discard, ...s.players.flatMap((p) => p.hand), ...s.pits.flatMap((p) => p.cards)];
}

/** What is wrong with the shoe, or nothing: each card of each deck exists exactly once, and every
 *  pit's total is the sum of what was played on it. */
export function auditShoe(s: GameState): string[] {
  const problems: string[] = [];
  const seen = new Map<string, number>();
  for (const c of allCards(s)) seen.set(c.id, (seen.get(c.id) ?? 0) + 1);
  for (const c of buildShoe(s.settings.decks)) {
    const n = seen.get(c.id) ?? 0;
    if (n !== 1) problems.push(`${c.id} appears ${n} times`);
    seen.delete(c.id);
  }
  for (const id of seen.keys()) problems.push(`${id} does not belong to this shoe`);
  for (const p of s.pits) {
    const sum = p.cards.reduce((a, c) => a + c.value, 0);
    if (sum !== p.total) problems.push(`pit ${p.id} says ${p.total} but holds ${sum}`);
    const waiting =
      p.total === LIMITS.target &&
      ((s.phase === 'choose' && p.owner === null) || (s.phase === 'react' && s.react?.pit === p.id));
    if (p.total >= LIMITS.target && !waiting) problems.push(`pit ${p.id} was left at ${p.total}`);
  }
  return problems;
}
