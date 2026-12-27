import { auditShoe, minDecks } from './deck';
import { actFor } from './auto';
import { choose, newGame, play, removePlayer } from './engine';
import { beat } from './flow';
import { yieldTo } from './react';
import { answer, askShuffle, ballotFor, mayShuffle, settleVote, withdraw, type Ballot } from './ballot';
import { cleanSettings, type Intent, type RoomView, type SeatView, type Tally } from './protocol';
import { applyRules } from './rules-change';
import { DEFAULT_SETTINGS, LIMITS, NO_STATS, type GameState, type Outcome, type Rng, type Settings } from './types';

export interface Seat {
  id: string;
  name: string;
  connected: boolean;
  /** Played by the host's browser (see bots.ts). */
  bot?: boolean;
  lost: number;
  won: number;
  /** Meltdowns over the rounds already scored. Absent in a room saved before it was kept. */
  tally?: Tally;
}

/** Everything the host holds for one room. It is plain data so it can be kept across a reload. */
export interface Room {
  v: 1;
  code: string;
  hostId: string;
  settings: Settings;
  seats: Seat[];
  round: number;
  /** The last round whose result is already on the seats' scores. */
  scored: number;
  /** When the player to act runs out of time (host clock), or null with no timer running. */
  deadline: number | null;
  game: GameState | null;
  /** The vote being taken, and how many have been: a late answer names the one it is for. */
  ballot?: Ballot | null;
  votes?: number;
  /** Rules everyone said yes to, and the lap they were agreed in: they start with the next one. */
  agreed?: { settings: Settings; lap: number } | null;
  /** The lap a reshuffle was last refused in: it is not asked for again until the next. */
  refused?: number | null;
}

export function openRoom(code: string, hostId: string, hostName: string): Room {
  return {
    v: 1,
    code,
    hostId,
    settings: { ...DEFAULT_SETTINGS },
    seats: [{ id: hostId, name: hostName, connected: true, lost: 0, won: 0 }],
    round: 0,
    scored: 0,
    deadline: null,
    game: null,
  };
}

export const playing = (room: Room): boolean => room.game !== null && room.game.phase !== 'over';

/** Seat a guest, or give a returning one their seat back. */
export function join(room: Room, pid: string, name: string): Outcome {
  const seat = room.seats.find((s) => s.id === pid);
  if (seat) {
    seat.connected = true;
    seat.name = name;
    return { ok: true };
  }
  if (room.seats.length >= room.settings.maxPlayers) return { ok: false, error: 'This room is full.' };
  room.seats.push({ id: pid, name, connected: true, lost: 0, won: 0 });
  return { ok: true };
}

/** Drop a seat. Mid-round, the player's hand and pit leave the table with them. */
export function leave(room: Room, pid: string, rng: Rng): void {
  if (pid === room.hostId) return;
  if (room.game && playing(room)) {
    removePlayer(room.game, pid, rng);
  }
  room.seats = room.seats.filter((s) => s.id !== pid);
  tidy(room, rng);
}

/** Settings inside their limits, with a chair for everyone already sitting. */
export function fitted(room: Room, next: unknown): Settings {
  const settings = cleanSettings(next);
  settings.maxPlayers = Math.max(settings.maxPlayers, Math.min(room.seats.length, LIMITS.players[1]));
  settings.decks = Math.max(settings.decks, minDecks(settings.maxPlayers));
  return settings;
}

export function setSettings(room: Room, next: unknown): void {
  if (!playing(room)) room.settings = fitted(room, next);
}

export function start(room: Room, rng: Rng): Outcome {
  if (playing(room)) return { ok: false, error: 'A round is already being played.' };
  const seats = room.seats.filter((s) => s.connected).slice(0, room.settings.maxPlayers);
  if (seats.length < LIMITS.players[0]) return { ok: false, error: 'It takes at least two players.' };
  room.game = newGame(room.settings, seats, rng);
  room.round += 1;
  room.ballot = null;
  room.refused = null;
  return { ok: true };
}

export function toLobby(room: Room): void {
  if (!playing(room)) room.game = null;
}

/** When a round has just ended, the seats keep the score. */
function closeRound(room: Room): void {
  const g = room.game;
  if (!g || g.phase !== 'over' || room.scored === room.round) return;
  for (const seat of room.seats) {
    if (seat.id === g.loser) seat.lost += 1;
    if (seat.id === g.winner) seat.won += 1;
    seat.tally = tallyOf(seat, g.players.find((p) => p.id === seat.id)?.stats);
  }
  room.scored = room.round;
}

/** A seat's meltdowns so far, with a round that is not scored yet added on. */
function tallyOf(seat: Seat | undefined, now: Tally = NO_STATS): Tally {
  const was = seat?.tally ?? NO_STATS;
  return { started: was.started + now.started, passed: was.passed + now.passed, aimed: was.aimed + now.aimed };
}

/** What follows from any change at the table: the score of a round that ended, agreed rules that
 *  are now due, and a vote whose last missing answer has just left. */
export function tidy(room: Room, rng: Rng): void {
  closeRound(room);
  if (room.agreed && (!room.game || !playing(room) || (room.game.lap ?? 0) > room.agreed.lap)) {
    room.settings = fitted(room, room.agreed.settings);
    room.agreed = null;
    if (room.game && playing(room)) applyRules(room.game, room.settings, rng);
  }
  settleVote(room, rng);
}

/** Apply a seated player's move. The shoe is audited after every one. */
export function act(room: Room, pid: string, intent: Intent, rng: Rng): Outcome {
  const g = room.game;
  if (!g || intent.t === 'hello' || intent.t === 'leave') return { ok: false, error: 'No round is being played.' };
  const result = move(room, g, pid, intent, rng);
  if (result.ok) {
    tidy(room, rng);
    const problems = auditShoe(g);
    if (problems.length) console.error('Meltdown: the shoe failed its audit', problems);
  }
  return result;
}

function move(room: Room, g: GameState, pid: string, intent: Exclude<Intent, { t: 'hello' | 'leave' }>, rng: Rng): Outcome {
  switch (intent.t) {
    case 'play':
      return play(g, pid, intent.card, intent.pit, intent.ace, rng);
    case 'yield':
      return yieldTo(g, pid, rng);
    case 'choose':
      return choose(g, pid, intent.victim, rng);
    case 'ask':
      return askShuffle(room, pid);
    case 'vote':
      return answer(room, pid, intent.n, intent.yes);
    case 'withdraw':
      return withdraw(room, pid);
  }
}

/** The clock ran out on whoever was to act: the table acts for them. */
export function expire(room: Room, rng: Rng): void {
  if (!room.game || !playing(room)) return;
  actFor(room.game, rng);
  tidy(room, rng);
}

/** The room as one seat may see it. */
export function viewFor(room: Room, pid: string): RoomView {
  const g = room.game;
  const seatOf = (id: string): Seat | undefined => room.seats.find((s) => s.id === id);
  // Players come first, in turn order (one who left mid-round keeps a place until it ends), then
  // whoever sat down since and is waiting for the next deal.
  const seats: SeatView[] = (g?.players ?? []).map((p) => {
    const seat = seatOf(p.id);
    return {
      id: p.id,
      name: seat?.name ?? p.name,
      connected: seat?.connected ?? false,
      host: p.id === room.hostId,
      bot: seat?.bot === true,
      lost: seat?.lost ?? 0,
      won: seat?.won ?? 0,
      playing: true,
      lives: p.lives,
      out: p.out,
      handCount: p.hand.length,
      stats: p.stats,
      tally: tallyOf(seat, room.scored === room.round ? undefined : p.stats),
    };
  });
  for (const seat of room.seats) {
    if (seats.some((s) => s.id === seat.id)) continue;
    seats.push({ id: seat.id, name: seat.name, connected: seat.connected, host: seat.id === room.hostId, bot: seat.bot === true, lost: seat.lost, won: seat.won, playing: false, lives: 0, out: false, handCount: 0, stats: { ...NO_STATS }, tally: tallyOf(seat) });
  }
  return {
    code: room.code,
    you: pid,
    settings: g?.settings ?? room.settings,
    next: room.agreed?.settings ?? null,
    ballot: ballotFor(room, pid),
    mayShuffle: mayShuffle(room, pid),
    seats,
    round: room.round,
    table: g && {
      // Off, each core shows its total and only the card on top, as a real table would.
      pits: g.settings.playByPlay ? g.pits : g.pits.map((p) => ({ ...p, cards: p.cards.slice(-1) })),
      hand: g.players.find((p) => p.id === pid)?.hand ?? [],
      deckCount: g.deck.length,
      discardCount: g.discard.length,
      shoeSize: g.settings.decks * 52,
      shuffles: g.shuffles,
      chain: g.chain,
      timeLeft: room.deadline === null || g.phase === 'over' ? null : Math.max(0, room.deadline - Date.now()),
      moment: `${room.round}:${beat(g)}:${g.phase}`,
      turn: g.phase === 'over' ? null : (g.players[g.turn]?.id ?? null),
      phase: g.phase,
      chooser: g.chooser,
      react: g.react,
      loser: g.loser,
      winner: g.winner,
      // With the play-by-play off, a play is sent as who played on which core, not the card or the
      // total it left, so nobody (or their browser) can read the cards back out of the log.
      log: g.settings.playByPlay ? g.log : g.log.map((e) => (e.kind === 'play' ? { n: e.n, kind: e.kind, by: e.by, pit: e.pit } : e)),
    },
  };
}
