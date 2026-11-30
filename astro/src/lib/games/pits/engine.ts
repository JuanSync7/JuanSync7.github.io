import { cardValue, minDecks, placeCut, buildShoe, shuffle } from './deck';
import { LIMITS, type Card, type GameState, type LogEntry, type Outcome, type Pit, type Player, type Rng, type Settings } from './types';

const LOG_KEEP = 40;
const MIDDLE = ['mid-0', 'mid-1'] as const;

function note(s: GameState, entry: Omit<LogEntry, 'n'>): void {
  s.seq += 1;
  s.log.push({ ...entry, n: s.seq });
  if (s.log.length > LOG_KEEP) s.log.splice(0, s.log.length - LOG_KEEP);
}

const alive = (s: GameState): Player[] => s.players.filter((p) => !p.out);

/** Deal a fresh round: one shuffled shoe, four cards each, a pit per player and two in the middle. */
export function newGame(settings: Settings, seats: readonly { id: string; name: string }[], rng: Rng): GameState {
  const decks = Math.max(settings.decks, minDecks(seats.length));
  const deck = shuffle(buildShoe(decks), rng);
  const players: Player[] = seats.map((seat) => ({
    id: seat.id,
    name: seat.name,
    lives: settings.lives,
    hand: [],
    out: false,
    stats: { hits: 0, busts: 0, taken: 0 },
  }));
  for (let round = 0; round < LIMITS.hand; round++)
    for (const p of players) {
      const c = deck.pop();
      if (c) p.hand.push(c);
    }
  const pits: Pit[] = [
    ...players.map((p) => ({ id: p.id, owner: p.id, total: 0, cards: [] })),
    ...MIDDLE.map((id) => ({ id, owner: null, total: 0, cards: [] })),
  ];
  return {
    settings: { ...settings, decks },
    players,
    pits,
    deck,
    discard: [],
    cut: settings.shoe === 'cut' ? placeCut(deck.length, rng) : null,
    turn: rng(players.length),
    phase: 'play',
    chooser: null,
    loser: null,
    winner: null,
    shuffles: 1,
    chain: 0,
    log: [],
    seq: 0,
  };
}

/** Cleared pit cards go back under the draw pile, shuffled with whatever is left of it. */
function reshuffle(s: GameState, rng: Rng): void {
  s.deck = shuffle([...s.deck, ...s.discard], rng);
  s.discard = [];
  s.shuffles += 1;
  s.cut = s.settings.shoe === 'cut' ? placeCut(s.deck.length, rng) : null;
  note(s, { kind: 'shuffle', total: s.deck.length });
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

function refill(s: GameState, p: Player, rng: Rng): void {
  while (p.hand.length < LIMITS.hand) {
    const c = drawOne(s, rng);
    if (!c) return;
    p.hand.push(c);
  }
}

function clearPit(s: GameState, pit: Pit): void {
  for (const c of pit.cards) s.discard.push({ id: c.id, suit: c.suit, rank: c.rank });
  pit.cards = [];
  pit.total = 0;
}

/** A player leaves the table for good: their hand and their pit go to the discards. */
function retire(s: GameState, p: Player): void {
  p.out = true;
  s.discard.push(...p.hand);
  p.hand = [];
  const pit = s.pits.find((x) => x.owner === p.id);
  if (pit) clearPit(s, pit);
  s.pits = s.pits.filter((x) => x.owner !== p.id);
}

function settle(s: GameState): void {
  const left = alive(s);
  if (left.length > 1) return;
  s.phase = 'over';
  s.winner = left[0]?.id ?? null;
}

function hurt(s: GameState, victim: Player, by: Player): void {
  victim.lives -= 1;
  victim.stats.taken += 1;
  note(s, { kind: 'hit', by: by.id, target: victim.id, total: victim.lives });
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

/** A pit at exactly 21 melts down on someone. Meltdowns on back-to-back turns are a chain reaction. */
function melt(s: GameState, by: Player, pit: Pit, victim: Player): void {
  note(s, { kind: 'twentyone', by: by.id, pit: pit.id, target: victim.id });
  s.chain += 1;
  if (s.chain > 1) note(s, { kind: 'chain', total: s.chain });
  if (victim !== by) by.stats.hits += 1;
  clearPit(s, pit);
  hurt(s, victim, by);
}

/** Pass the turn to the next player who is in and holds a card. If nobody holds one (every card
 *  is sitting in a pit), the pits are swept back into the shoe and hands are dealt again. */
function advance(s: GameState, rng: Rng): void {
  const n = s.players.length;
  for (let pass = 0; pass < 2; pass++) {
    for (let step = 1; step <= n; step++) {
      const i = (s.turn + step) % n;
      const p = s.players[i];
      if (!p || p.out) continue;
      refill(s, p, rng);
      if (p.hand.length === 0) continue;
      s.turn = i;
      return;
    }
    for (const pit of s.pits) clearPit(s, pit);
    note(s, { kind: 'reset' });
  }
}

function endTurn(s: GameState, p: Player, rng: Rng): void {
  if (s.phase === 'over') return;
  if (!p.out) refill(s, p, rng);
  advance(s, rng);
}

/** Play one card from the hand onto any pit. */
export function play(s: GameState, pid: string, cardId: string, pitId: string, aceAs: 1 | 11, rng: Rng): Outcome {
  if (s.phase !== 'play') return { ok: false, error: 'No card can be played right now.' };
  const p = s.players[s.turn];
  if (!p || p.id !== pid) return { ok: false, error: 'It is not your turn.' };
  const at = p.hand.findIndex((c) => c.id === cardId);
  const card = p.hand[at];
  const pit = s.pits.find((x) => x.id === pitId);
  if (!card) return { ok: false, error: 'That card is not in your hand.' };
  if (!pit) return { ok: false, error: 'That pit is not on the table.' };
  const value = cardValue(card.rank, aceAs === 11 && s.settings.aceHigh ? 11 : 1);
  p.hand.splice(at, 1);
  pit.cards.push({ ...card, value, by: pid });
  pit.total += value;
  note(s, { kind: 'play', by: pid, pit: pit.id, card, total: pit.total });
  if (pit.total !== LIMITS.target) s.chain = 0;
  if (pit.total === LIMITS.target) {
    if (pit.owner === null) {
      s.phase = 'choose';
      s.chooser = pid;
      return { ok: true };
    }
    const victim = s.players.find((x) => x.id === pit.owner) ?? p;
    melt(s, p, pit, victim);
  } else if (pit.total > LIMITS.target) {
    note(s, { kind: 'bust', by: pid, pit: pit.id, total: pit.total });
    p.stats.busts += 1;
    clearPit(s, pit);
    hurt(s, p, p);
  }
  endTurn(s, p, rng);
  return { ok: true };
}

/** After an exact 21 on a shared pit: name who pays. */
export function choose(s: GameState, pid: string, victimId: string, rng: Rng): Outcome {
  if (s.phase !== 'choose' || s.chooser !== pid) return { ok: false, error: 'There is nothing to choose.' };
  const p = s.players.find((x) => x.id === pid);
  const victim = s.players.find((x) => x.id === victimId && !x.out);
  const pit = s.pits.find((x) => x.owner === null && x.total === LIMITS.target);
  if (!p || !victim || !pit) return { ok: false, error: 'That player is not at the table.' };
  s.phase = 'play';
  s.chooser = null;
  melt(s, p, pit, victim);
  endTurn(s, p, rng);
  return { ok: true };
}

/** A player walks away or is removed by the host, mid-round. */
export function removePlayer(s: GameState, pid: string, rng: Rng): Outcome {
  const p = s.players.find((x) => x.id === pid);
  if (!p || p.out || s.phase === 'over') return { ok: false, error: 'That player is not in the round.' };
  const theirTurn = s.players[s.turn]?.id === pid;
  if (s.phase === 'choose' && s.chooser === pid) {
    const pit = s.pits.find((x) => x.owner === null && x.total === LIMITS.target);
    if (pit) clearPit(s, pit);
    s.phase = 'play';
    s.chooser = null;
  }
  note(s, { kind: 'left', target: pid });
  p.lives = 0;
  retire(s, p);
  settle(s);
  if (theirTurn && s.phase === 'play') advance(s, rng);
  return { ok: true };
}
