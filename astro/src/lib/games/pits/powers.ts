import { shuffle } from './deck';
import { alive, aside, note } from './flow';
import { BLANK_RANGE, powerPack, type PowerCard } from './power-cards';
import type { GameState, Outcome, Player, Rng } from './types';

/** Power cards at the table: everyone holds one, dealt from a deck of their own. On their turn a player
 *  plays it with a number card, keeps it, or swaps it for another, which waits for their next turn. */

/** Fill a player's empty power slot. The deck is shuffled again from the used ones when it runs out. */
export function drawPower(s: GameState, p: Player, rng: Rng): void {
  const piles = s.powers;
  if (!piles || p.power || p.out) return;
  if (!piles.deck.length) {
    piles.deck = shuffle(piles.used, rng);
    piles.used = [];
  }
  p.power = piles.deck.pop() ?? null;
}

/** Start playing with power cards: at the deal, or when the table agrees to them mid-round. */
export function dealPowers(s: GameState, rng: Rng): void {
  s.powers = { deck: shuffle(powerPack(), rng), used: [] };
  for (const p of alive(s)) drawPower(s, p, rng);
}

/** Stop playing with them. */
export function dropPowers(s: GameState): void {
  s.powers = null;
  s.swapped = false;
  s.skip = false;
  for (const p of s.players) p.power = null;
}

/** A power card leaves a hand, face up. */
export function spend(s: GameState, p: Player): void {
  if (p.power) s.powers?.used.push(p.power);
  p.power = null;
}

/** The power card a play asks for, or why it may not be played. `boost` is what a blank counts for. */
export function asked(s: GameState, p: Player, boost: number | undefined): { power?: PowerCard } | { error: string } {
  if (boost === undefined) return {};
  if (!s.powers || !p.power) return { error: 'You hold no power card.' };
  if (s.swapped) return { error: 'Your new power card waits for your next turn.' };
  const [low, high] = BLANK_RANGE;
  if (p.power.kind === 'blank' && !(Number.isInteger(boost) && boost >= low && boost <= high)) return { error: `A blank counts for ${low} to ${high}.` };
  return { power: p.power };
}

/** Swap the power card for another, in place of playing it this turn. The turn goes on. */
export function swapPower(s: GameState, pid: string, rng: Rng): Outcome {
  const p = s.players[s.turn];
  if (s.phase !== 'play' || p?.id !== pid) return { ok: false, error: 'It is not your turn.' };
  if (!s.powers || !p.power) return { ok: false, error: 'You hold no power card.' };
  if (s.swapped) return { ok: false, error: 'You have swapped it already this turn.' };
  // Not a move: the turn's clock runs on.
  aside(s, { kind: 'swap', by: pid, power: p.power });
  spend(s, p);
  drawPower(s, p, rng);
  s.swapped = true;
  return { ok: true };
}

/** What a power card does besides change the reactor. */
export function sideEffect(s: GameState, p: Player, power: PowerCard): void {
  if (power.kind === 'skip') s.skip = true;
  if (power.kind !== 'life') return;
  p.lives += 1;
  note(s, { kind: 'life', by: p.id, target: p.id, total: p.lives });
}

/** What is wrong with the power deck, or nothing: every power card exists exactly once. */
export function auditPowers(s: GameState): string[] {
  const held = s.players.flatMap((p) => (p.power ? [p.power] : []));
  if (!s.powers) return held.length ? ['a power card is held at a table without them'] : [];
  const have = [...s.powers.deck, ...s.powers.used, ...held].map((c) => c.id).sort();
  const want = powerPack().map((c) => c.id).sort();
  return have.join() === want.join() ? [] : [`the power deck holds ${have.length} of ${want.length} cards`];
}
