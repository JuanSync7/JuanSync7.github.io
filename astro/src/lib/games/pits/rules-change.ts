import { buildShoe, placeCut, shuffle } from './deck';
import { sharedIds } from './engine';
import { alive, aside, clearPit } from './flow';
import { dealPowers, dropPowers } from './powers';
import { inForce, isShared } from './teams';
import type { GameState, Rng, Settings } from './types';

/** New rules for a round already being played, once everyone has agreed to them. The table is changed
 *  as people at one would change it: nobody is dealt a new hand and no core in play is touched
 *  unless it is the one being taken away. */
export function applyRules(s: GameState, asked: Settings, rng: Rng): void {
  const was = s.settings;
  // Who plays with whom cannot change under a round: new teams wait for the next deal.
  const next = inForce({ ...asked, teams: was.teams });
  // Everyone still in gains or loses the same number of lives, and nobody is put out by a vote.
  for (const p of alive(s)) p.lives = Math.max(1, p.lives + next.lives - was.lives);
  // Another deck is shuffled into the draw pile. A deck cannot be picked back out of hands and
  // cores, so fewer decks wait for the next deal.
  const decks = Math.max(was.decks, next.decks);
  if (decks > was.decks) s.deck = shuffle([...s.deck, ...buildShoe(decks).slice(was.decks * 52)], rng);
  const shared = sharedIds(next.shared);
  for (const pit of s.pits) if (isShared(pit) && !shared.includes(pit.id)) clearPit(s, pit);
  s.pits = s.pits.filter((p) => !isShared(p) || shared.includes(p.id));
  for (const id of shared) if (!s.pits.some((p) => p.id === id)) s.pits.push({ id, owner: null, total: 0, cards: [] });
  if (next.powers && !was.powers) dealPowers(s, rng);
  if (!next.powers && was.powers) dropPowers(s);
  const moved = decks !== was.decks || next.shoe !== was.shoe || next.cutAt !== was.cutAt;
  if (moved) s.cut = next.shoe === 'cut' ? placeCut(s.deck.length, rng, next.cutAt) : null;
  s.settings = { ...next, decks };
  aside(s, { kind: 'rules' });
}

/** The settings two sets of rules disagree on. */
export const changed = (a: Settings, b: Settings): (keyof Settings)[] =>
  (Object.keys(a) as (keyof Settings)[]).filter((k) => a[k] !== b[k]);
