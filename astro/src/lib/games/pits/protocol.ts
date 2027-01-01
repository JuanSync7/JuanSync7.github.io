import type { BallotView } from './ballot';
import { BOT_LEVELS, DEFAULT_SETTINGS, LIMITS, type Card, type LogEntry, type Phase, type Pit, type PlayerStats, type Reaction, type Settings } from './types';
import { minDecks } from './deck';
import type { PowerCard } from './power-cards';
import { evenSeats } from './teams';

/** What one seat is allowed to know: its own hand, and only the size of everyone else's. */
export interface SeatView {
  id: string;
  name: string;
  connected: boolean;
  host: boolean;
  /** A seat the host's browser plays. */
  bot: boolean;
  /** Rounds lost and won since the room opened. */
  lost: number;
  won: number;
  /** In the current round, or waiting for the next one. */
  playing: boolean;
  lives: number;
  out: boolean;
  handCount: number;
  /** In a team battle: the seat's team, and its cards when it is a teammate's (or your own). */
  team: number | null;
  hand: Card[] | null;
  /** The power card of a teammate (or your own), shown as their hand is. */
  power: PowerCard | null;
  stats: PlayerStats;
  /** Meltdowns since the room opened, this round's included. */
  tally: Tally;
}

/** Who sets meltdowns off, who passes them on and who they are aimed at, over every round played. */
export type Tally = Pick<PlayerStats, 'started' | 'passed' | 'aimed'>;

export interface TableView {
  pits: Pit[];
  hand: Card[];
  /** Your power card, and whether it is new this turn and so waits for the next. */
  power: PowerCard | null;
  swapped: boolean;
  /** Power cards left to draw, or null at a table without them. */
  powerCount: number | null;
  deckCount: number;
  discardCount: number;
  shoeSize: number;
  shuffles: number;
  /** Meltdowns on back-to-back turns so far. */
  chain: number;
  /** Milliseconds the player to act had left when this view was sent, or null with no timer. */
  timeLeft: number | null;
  /** Names the moment being timed: it changes with every move, and not with a vote. */
  moment: string;
  turn: string | null;
  phase: Phase;
  chooser: string | null;
  /** The meltdown in flight. */
  react: Reaction | null;
  loser: string | null;
  winner: string | null;
  winTeam: number | null;
  log: LogEntry[];
}

export interface RoomView {
  code: string;
  you: string;
  /** The rules in force: the round's while one is on the table, the room's in the waiting room. */
  settings: Settings;
  /** Rules everyone agreed to, waiting for the turn to come back round. */
  next: Settings | null;
  /** The vote the table is taking, if any. */
  ballot: BallotView | null;
  /** This seat may ask for a reshuffle now. */
  mayShuffle: boolean;
  seats: SeatView[];
  round: number;
  table: TableView | null;
}

export type Intent =
  | { t: 'hello'; pid: string; name: string }
  /** `boost` plays the power card with it: what a blank counts for, and 0 with any other. */
  | { t: 'play'; card: string; pit: string; ace: 1 | 11; boost?: number }
  /** Swap the power card for another, in place of playing it this turn. */
  | { t: 'swap' }
  | { t: 'choose'; victim: string }
  | { t: 'yield' }
  /** Ask the table for a reshuffle, answer the vote being taken, or take back one's own. */
  | { t: 'ask' }
  | { t: 'vote'; n: number; yes: boolean }
  | { t: 'withdraw' }
  /** Between rounds: play for this team. */
  | { t: 'team'; team: number }
  | { t: 'leave' };

export type HostMessage = { t: 'view'; view: RoomView } | { t: 'reject'; reason: string } | { t: 'error'; message: string };

const isRecord = (u: unknown): u is Record<string, unknown> => typeof u === 'object' && u !== null;
const shortText = (u: unknown, max: number): u is string => typeof u === 'string' && u.length > 0 && u.length <= max;

/** A message from a guest is never trusted: it is one of the intents above or it is dropped. */
export function parseIntent(u: unknown): Intent | null {
  if (!isRecord(u)) return null;
  if (u.t === 'hello' && shortText(u.pid, 40) && typeof u.name === 'string')
    return { t: 'hello', pid: u.pid, name: cleanName(u.name) };
  if (u.t === 'play' && shortText(u.card, 12) && shortText(u.pit, 40))
    return { t: 'play', card: u.card, pit: u.pit, ace: u.ace === 11 ? 11 : 1, ...(typeof u.boost === 'number' ? { boost: u.boost } : {}) };
  if (u.t === 'choose' && shortText(u.victim, 40)) return { t: 'choose', victim: u.victim };
  if (u.t === 'swap') return { t: 'swap' };
  if (u.t === 'yield') return { t: 'yield' };
  if (u.t === 'ask') return { t: 'ask' };
  if (u.t === 'vote' && typeof u.n === 'number' && typeof u.yes === 'boolean') return { t: 'vote', n: u.n, yes: u.yes };
  if (u.t === 'withdraw') return { t: 'withdraw' };
  if (u.t === 'team' && typeof u.team === 'number' && Number.isInteger(u.team)) return { t: 'team', team: u.team };
  if (u.t === 'leave') return { t: 'leave' };
  return null;
}

export function parseHostMessage(u: unknown): HostMessage | null {
  if (!isRecord(u)) return null;
  if (u.t === 'reject' && typeof u.reason === 'string') return { t: 'reject', reason: u.reason };
  if (u.t === 'error' && typeof u.message === 'string') return { t: 'error', message: u.message };
  if (u.t === 'view' && isRoomView(u.view)) return { t: 'view', view: u.view };
  return null;
}

function isRoomView(u: unknown): u is RoomView {
  if (!isRecord(u)) return false;
  const table = u.table;
  const tableOk =
    table === null || (isRecord(table) && Array.isArray(table.pits) && Array.isArray(table.hand) && Array.isArray(table.log));
  return typeof u.code === 'string' && typeof u.you === 'string' && isRecord(u.settings) && Array.isArray(u.seats) && tableOk;
}

export function cleanName(raw: string): string {
  const name = raw.replace(/\s+/g, ' ').trim().slice(0, 16);
  return name || 'Player';
}

const clamp = (v: unknown, [lo, hi]: readonly [number, number], fallback: number): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : fallback;

/** A whole number inside its range, or the fallback. */
const inRange = (v: unknown, [lo, hi]: readonly [number, number], fallback: number): number =>
  typeof v === 'number' && Number.isInteger(v) && v >= lo && v <= hi ? v : fallback;

/** Host settings kept inside their limits, with enough decks for the seats. */
export function cleanSettings(u: unknown): Settings {
  const s = isRecord(u) ? u : {};
  const teams = LIMITS.teams.find((n) => n === s.teams) ?? DEFAULT_SETTINGS.teams;
  const maxPlayers = evenSeats(teams, clamp(s.maxPlayers, LIMITS.players, DEFAULT_SETTINGS.maxPlayers));
  return {
    teams,
    maxPlayers,
    lives: clamp(s.lives, LIMITS.lives, DEFAULT_SETTINGS.lives),
    decks: Math.max(minDecks(maxPlayers), clamp(s.decks, LIMITS.decks, DEFAULT_SETTINGS.decks)),
    shoe: s.shoe === 'cut' ? 'cut' : 'empty',
    // The cut card is at random (0) or a whole number of cards in its range.
    cutAt: s.cutAt === 0 ? 0 : inRange(s.cutAt, LIMITS.cutRange, DEFAULT_SETTINGS.cutAt),
    shared: clamp(s.shared, LIMITS.shared, DEFAULT_SETTINGS.shared),
    botLevel: BOT_LEVELS.find((l) => l === s.botLevel) ?? DEFAULT_SETTINGS.botLevel,
    chainCost: s.chainCost === 'each' ? 'each' : 'one',
    playByPlay: typeof s.playByPlay === 'boolean' ? s.playByPlay : DEFAULT_SETTINGS.playByPlay,
    voteShuffle: typeof s.voteShuffle === 'boolean' ? s.voteShuffle : DEFAULT_SETTINGS.voteShuffle,
    powers: s.powers === true,
    end: s.end === 'last-standing' ? 'last-standing' : 'first-out',
    aceHigh: s.aceHigh !== false,
    // A clock is one of the usual lengths or any whole number of seconds in its range; 0 turns the turn timer off.
    turnSeconds: s.turnSeconds === 0 ? 0 : inRange(s.turnSeconds, LIMITS.timerRange, DEFAULT_SETTINGS.turnSeconds),
    reactSeconds: s.reactSeconds === 0 ? 0 : inRange(s.reactSeconds, LIMITS.reactRange, DEFAULT_SETTINGS.reactSeconds),
  };
}

/** Room codes leave out the letters and digits that are misread aloud or on a phone (0/O, 1/I/L). */
const CODE_LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const CODE_LENGTH = 5;
/** The practice table's code. It is shorter than a room code, so nobody can be invited to it. */
export const SOLO_CODE = 'DESK';

export function makeCode(rng: (n: number) => number): string {
  let code = '';
  for (let i = 0; i < CODE_LENGTH; i++) code += CODE_LETTERS[rng(CODE_LETTERS.length)] ?? 'A';
  return code;
}

export function cleanCode(raw: string): string {
  return [...raw.toUpperCase()].filter((ch) => CODE_LETTERS.includes(ch)).join('').slice(0, CODE_LENGTH);
}
