// What the Meltdown selftests share: the tally, and tables set up by hand with the shoe kept whole.
import { seededRng } from '../../src/lib/games/pits/deck';
import { newGame } from '../../src/lib/games/pits/engine';
import { DEFAULT_SETTINGS, type Card, type GameState, type Rank, type Settings } from '../../src/lib/games/pits/types';

let failed = 0;
export const failures = (): number => failed;
export function expect(name: string, ok: boolean, detail = ''): void {
  if (!ok) failed += 1;
  console.log(`pits selftest: ${ok ? 'ok' : 'FAILED'} - ${name}${ok || !detail ? '' : ` (${detail})`}`);
}

export const seats = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `P${i}` }));

/** A dealt game with the current player's hand swapped for the ranks asked for, shoe kept whole. */
export function rigged(settings: Partial<Settings>, n: number, ranks: Rank[]): GameState {
  const g = newGame({ ...DEFAULT_SETTINGS, ...settings }, seats(n), seededRng(7));
  g.turn = 0;
  const me = g.players[0];
  if (!me) throw new Error('no player');
  g.deck.push(...me.hand);
  me.hand = [];
  for (const rank of ranks) {
    const at = g.deck.findIndex((c) => c.rank === rank);
    const [card] = g.deck.splice(at, 1);
    if (card) me.hand.push(card);
  }
  return g;
}
export const cardOf = (g: GameState, rank: Rank): Card => {
  const c = g.players[g.turn]?.hand.find((x) => x.rank === rank);
  if (!c) throw new Error(`no ${rank} in hand`);
  return c;
};
/** Put a pit at a total by moving real cards from the draw pile onto it. */
export function load(g: GameState, pitId: string, ranks: Rank[]): void {
  const pit = g.pits.find((p) => p.id === pitId);
  if (!pit) throw new Error('no pit');
  for (const rank of ranks) {
    const at = g.deck.findIndex((c) => c.rank === rank);
    const [card] = g.deck.splice(at, 1);
    if (!card) throw new Error('no card');
    const value = rank === 'K' ? 10 : Number(rank);
    pit.cards.push({ ...card, value, by: 'p1' });
    pit.total += value;
  }
}
