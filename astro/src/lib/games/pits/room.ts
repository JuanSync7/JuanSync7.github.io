import { auditShoe, minDecks } from './deck';
import { actFor } from './auto';
import { choose, newGame, play, removePlayer } from './engine';
import { land, yieldTo } from './react';
import { cleanSettings, type Intent, type RoomView, type SeatView } from './protocol';
import { DEFAULT_SETTINGS, LIMITS, type GameState, type Outcome, type Rng, type Settings } from './types';

export interface Seat {
  id: string;
  name: string;
  connected: boolean;
  /** Played by the host's browser (see bots.ts). */
  bot?: boolean;
  lost: number;
  won: number;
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

const playing = (room: Room): boolean => room.game !== null && room.game.phase !== 'over';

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
    closeRound(room);
  }
  room.seats = room.seats.filter((s) => s.id !== pid);
}

export function setSettings(room: Room, next: unknown): void {
  if (playing(room)) return;
  const settings = cleanSettings(next);
  settings.maxPlayers = Math.max(settings.maxPlayers, Math.min(room.seats.length, LIMITS.players[1]));
  settings.decks = Math.max(settings.decks, minDecks(settings.maxPlayers));
  room.settings = settings;
}

export function start(room: Room, rng: Rng): Outcome {
  if (playing(room)) return { ok: false, error: 'A round is already being played.' };
  const seats = room.seats.filter((s) => s.connected).slice(0, room.settings.maxPlayers);
  if (seats.length < LIMITS.players[0]) return { ok: false, error: 'It takes at least two players.' };
  room.game = newGame(room.settings, seats, rng);
  room.round += 1;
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
  }
  room.scored = room.round;
}

/** Apply a seated player's move. The shoe is audited after every one. */
export function act(room: Room, pid: string, intent: Intent, rng: Rng): Outcome {
  const g = room.game;
  if (!g || intent.t === 'hello' || intent.t === 'leave') return { ok: false, error: 'No round is being played.' };
  const result =
    intent.t === 'play'
      ? play(g, pid, intent.card, intent.pit, intent.ace, rng)
      : intent.t === 'yield'
        ? yieldTo(g, pid)
        : choose(g, pid, intent.victim, rng);
  // With no clock to react to, there is nothing to wait for: taking it lands it.
  if (result.ok && intent.t === 'yield' && g.settings.reactSeconds === 0) land(g, rng);
  if (result.ok) {
    const problems = auditShoe(g);
    if (problems.length) console.error('Meltdown: the shoe failed its audit', problems);
    closeRound(room);
  }
  return result;
}

/** The clock ran out on whoever was to act: the table acts for them. */
export function expire(room: Room, rng: Rng): void {
  if (!room.game || !playing(room)) return;
  actFor(room.game, rng);
  closeRound(room);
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
    };
  });
  for (const seat of room.seats) {
    if (seats.some((s) => s.id === seat.id)) continue;
    seats.push({
      id: seat.id,
      name: seat.name,
      connected: seat.connected,
      host: seat.id === room.hostId,
      bot: seat.bot === true,
      lost: seat.lost,
      won: seat.won,
      playing: false,
      lives: 0,
      out: false,
      handCount: 0,
      stats: { hits: 0, busts: 0, taken: 0 },
    });
  }
  return {
    code: room.code,
    you: pid,
    settings: room.settings,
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
      turn: g.phase === 'over' ? null : (g.players[g.turn]?.id ?? null),
      phase: g.phase,
      chooser: g.chooser,
      react: g.react && { ...g.react, yielded: g.react.yielded && g.react.victim === pid },
      loser: g.loser,
      winner: g.winner,
      // With the play-by-play off, a play is sent as who played on which core, not the card or the
      // total it left, so nobody (or their browser) can read the cards back out of the log.
      log: g.settings.playByPlay
        ? g.log
        : g.log.map((e) => (e.kind === 'play' ? { n: e.n, kind: e.kind, by: e.by, pit: e.pit } : e)),
    },
  };
}
