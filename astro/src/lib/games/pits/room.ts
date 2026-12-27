import { auditShoe, minDecks } from './deck';
import { actFor } from './auto';
import { choose, newGame, play, removePlayer } from './engine';
import { auditPowers, swapPower } from './powers';
import { yieldTo } from './react';
import { answer, askShuffle, settleVote, withdraw, type Ballot } from './ballot';
import { cleanSettings, type Intent, type Tally } from './protocol';
import { tallyOf } from './room-view';
import { applyRules } from './rules-change';
import { evenSeats, isWinner, notEven, seatTeams, turnOrder } from './teams';
import { DEFAULT_SETTINGS, LIMITS, type GameState, type Outcome, type Rng, type Settings } from './types';

export interface Seat {
  id: string;
  name: string;
  connected: boolean;
  /** Played by the host's browser (see bots.ts). */
  bot?: boolean;
  /** The team it plays for in a team battle. */
  team?: number;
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
  seatTeams(room.seats, room.settings.teams);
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
  // Teams are set between rounds, and there is a chair for everyone sitting down.
  if (playing(room) || evenSeats(settings.teams, LIMITS.players[1]) < room.seats.length) settings.teams = room.settings.teams;
  settings.maxPlayers = evenSeats(settings.teams, Math.max(settings.maxPlayers, Math.min(room.seats.length, LIMITS.players[1])));
  settings.decks = Math.max(settings.decks, minDecks(settings.maxPlayers));
  return settings;
}

export function setSettings(room: Room, next: unknown): void {
  if (playing(room)) return;
  const was = room.settings.teams;
  room.settings = fitted(room, next);
  seatTeams(room.seats, room.settings.teams, room.settings.teams !== was);
}

/** A seat changes team, between rounds. Teams may be uneven until the deal. */
export function setTeam(room: Room, pid: string, team: number): Outcome {
  const seat = room.seats.find((s) => s.id === pid);
  if (playing(room)) return { ok: false, error: 'Teams cannot change during a round.' };
  if (!seat || team < 0 || team >= room.settings.teams) return { ok: false, error: 'That team is not at the table.' };
  seat.team = team;
  return { ok: true };
}

export function start(room: Room, rng: Rng): Outcome {
  if (playing(room)) return { ok: false, error: 'A round is already being played.' };
  const seats = room.seats.filter((s) => s.connected).slice(0, room.settings.maxPlayers);
  if (seats.length < LIMITS.players[0]) return { ok: false, error: 'It takes at least two players.' };
  const uneven = notEven(seats, room.settings.teams);
  if (uneven) return { ok: false, error: uneven };
  room.game = newGame(room.settings, turnOrder(seats, room.settings.teams), rng);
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
    const player = g.players.find((p) => p.id === seat.id);
    if (seat.id === g.winner || (player && isWinner(player, g.winTeam))) seat.won += 1;
    seat.tally = tallyOf(seat, player?.stats);
  }
  room.scored = room.round;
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
  if (intent.t === 'team') return setTeam(room, pid, intent.team);
  const g = room.game;
  if (!g || intent.t === 'hello' || intent.t === 'leave') return { ok: false, error: 'No round is being played.' };
  const result = move(room, g, pid, intent, rng);
  if (result.ok) {
    tidy(room, rng);
    const problems = [...auditShoe(g), ...auditPowers(g)];
    if (problems.length) console.error('Meltdown: the shoe failed its audit', problems);
  }
  return result;
}

function move(room: Room, g: GameState, pid: string, intent: Exclude<Intent, { t: 'hello' | 'leave' | 'team' }>, rng: Rng): Outcome {
  switch (intent.t) {
    case 'play':
      return play(g, pid, intent.card, intent.pit, intent.ace, rng, intent.boost);
    case 'swap':
      return swapPower(g, pid, rng);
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
