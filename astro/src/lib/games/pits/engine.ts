import { buildShoe, minDecks, placeCut, shuffle } from './deck';
import { clearPit, endTurn, hurt, note, refill, retire, settle } from './flow';
import { landing } from './power-cards';
import { asked as askedPower, dealPowers, drawPower, sideEffect, spend } from './powers';
import { deflect, strike } from './react';
import { healId, healthOf, heals, inForce, targets } from './teams';
import { LIMITS, NO_STATS, type GameState, type Outcome, type Pit, type Player, type Rng, type Settings } from './types';

/** The id of each shared pit, in the order the plant stands them. */
export const sharedIds = (n: number): string[] => Array.from({ length: n }, (_, i) => `mid-${i}`);

/** Deal a fresh round: one shuffled shoe, four cards each, a pit per player and the host's number of
 *  shared ones in the middle. In a team battle the seats come in turn order with their teams
 *  (teams.ts `turnOrder`), and each team has a health silo as well. */
export function newGame(asked: Settings, seats: readonly { id: string; name: string; team?: number }[], rng: Rng): GameState {
  const settings = inForce(asked);
  const decks = Math.max(settings.decks, minDecks(seats.length));
  const deck = shuffle(buildShoe(decks), rng);
  const players: Player[] = seats.map((seat) => ({
    id: seat.id,
    name: seat.name,
    lives: settings.lives,
    hand: [],
    out: false,
    stats: { ...NO_STATS },
    ...(settings.teams ? { team: seat.team ?? 0 } : {}),
  }));
  for (let round = 0; round < LIMITS.hand; round++)
    for (const p of players) {
      const c = deck.pop();
      if (c) p.hand.push(c);
    }
  const pits: Pit[] = [
    ...players.map((p) => ({ id: p.id, owner: p.id, total: 0, cards: [] })),
    ...sharedIds(settings.shared).map((id) => ({ id, owner: null, total: 0, cards: [] })),
    ...Array.from({ length: settings.teams }, (_, team) => ({ id: healId(team), owner: null, team, total: 0, cards: [] })),
  ];
  const opener = rng(players.length);
  const game: GameState = {
    settings: { ...settings, decks },
    players,
    pits,
    deck,
    discard: [],
    cut: settings.shoe === 'cut' ? placeCut(deck.length, rng, settings.cutAt) : null,
    turn: opener,
    opener,
    lap: 0,
    phase: 'play',
    chooser: null,
    react: null,
    loser: null,
    winner: null,
    shuffles: 1,
    chain: 0,
    log: [],
    seq: 0,
  };
  if (settings.powers) dealPowers(game, rng);
  return game;
}

/** Play one card from the hand onto any pit. While a meltdown is waiting on you, the only card
 *  you may play is one that passes it on (see react.ts). `boost` plays your power card with it: what a
 *  blank counts for, and 0 with any other. */
export function play(s: GameState, pid: string, cardId: string, pitId: string, aceAs: 1 | 11, rng: Rng, boost?: number): Outcome {
  if (s.phase === 'react') {
    if (boost !== undefined) return { ok: false, error: 'A power card is only for your own turn.' };
    return deflect(s, pid, cardId, pitId, aceAs, rng);
  }
  if (s.phase !== 'play') return { ok: false, error: 'No card can be played right now.' };
  const p = s.players[s.turn];
  if (!p || p.id !== pid) return { ok: false, error: 'It is not your turn.' };
  const at = p.hand.findIndex((c) => c.id === cardId);
  const card = p.hand[at];
  const pit = s.pits.find((x) => x.id === pitId);
  if (!card) return { ok: false, error: 'That card is not in your hand.' };
  if (!pit) return { ok: false, error: 'That pit is not on the table.' };
  const got = askedPower(s, p, boost);
  if ('error' in got) return { ok: false, error: got.error };
  const { power } = got;
  const { value, shift, total } = landing(pit.total, card, aceAs === 11 && s.settings.aceHigh ? 11 : 1, power, boost);
  p.hand.splice(at, 1);
  pit.cards.push({ ...card, value, by: pid });
  pit.total = total;
  if (shift) pit.shift = (pit.shift ?? 0) + shift;
  note(s, { kind: 'play', by: pid, pit: pit.id, card, total, ...(power ? { power } : {}) });
  if (power) {
    spend(s, p);
    sideEffect(s, p, power);
    drawPower(s, p, rng);
  }
  // A card played on a turn starts any chain afresh: only a card that passes a meltdown on adds to one.
  s.chain = 0;
  if (pit.total === LIMITS.target) {
    // Draw now, not when the turn ends: if the blast comes back round, the hand is whole to pass it on.
    refill(s, p, rng);
    if (!heals(pit, p.team)) p.stats.started += 1;
    if (pit.owner === null) {
      s.phase = 'choose';
      s.chooser = pid;
      return { ok: true };
    }
    strike(s, p, pit, s.players.find((x) => x.id === pit.owner) ?? p, rng);
    return { ok: true };
  }
  if (pit.total > LIMITS.target) {
    note(s, { kind: 'bust', by: pid, pit: pit.id, total: pit.total });
    p.stats.busts += 1;
    clearPit(s, pit);
    hurt(s, p, p, pit.id);
  }
  endTurn(s, p, rng);
  return { ok: true };
}

/** After an exact 21 on a shared pit or a health silo: name who it goes to. A player's own health silo
 *  gives a life to someone on their team; a rival team's is aimed at someone on that team. */
export function choose(s: GameState, pid: string, victimId: string, rng: Rng): Outcome {
  if (s.phase !== 'choose' || s.chooser !== pid) return { ok: false, error: 'There is nothing to choose.' };
  const p = s.players.find((x) => x.id === pid);
  const pit = s.pits.find((x) => x.owner === null && x.total === LIMITS.target);
  if (!p || !pit) return { ok: false, error: 'That player is not at the table.' };
  // The chooser may always take it themselves: it is what the clock does for them.
  const victim = [...targets(s.players, pit), p].find((x) => x.id === victimId);
  if (!victim) return { ok: false, error: healthOf(pit) === null ? 'That player is not at the table.' : 'This silo is not theirs.' };
  s.chooser = null;
  if (heals(pit, p.team)) {
    victim.lives += 1;
    p.stats.healed += 1;
    note(s, { kind: 'heal', by: p.id, target: victim.id, pit: pit.id, total: victim.lives });
    clearPit(s, pit);
    s.phase = 'play';
    endTurn(s, s.players[s.turn] ?? p, rng);
    return { ok: true };
  }
  strike(s, p, pit, victim, rng);
  return { ok: true };
}

/** A player walks away or is removed by the host, mid-round. Whatever the table was waiting on
 *  them for (a choice, a reaction) is dropped, and its pit cleared. */
export function removePlayer(s: GameState, pid: string, rng: Rng): Outcome {
  const p = s.players.find((x) => x.id === pid);
  if (!p || p.out || s.phase === 'over') return { ok: false, error: 'That player is not in the round.' };
  const waitedOn = (s.phase === 'choose' && s.chooser === pid) || (s.phase === 'react' && s.react?.victim === pid);
  const moves = waitedOn || (s.phase === 'play' && s.players[s.turn]?.id === pid);
  if (waitedOn) {
    const pit = s.pits.find((x) => x.total === LIMITS.target);
    if (pit) clearPit(s, pit);
    s.chooser = null;
    s.react = null;
    s.phase = 'play';
  }
  note(s, { kind: 'left', target: pid });
  p.lives = 0;
  retire(s, p);
  settle(s);
  const turn = s.players[s.turn];
  if (moves && s.phase === 'play' && turn) endTurn(s, turn, rng);
  return { ok: true };
}
