import {
  BOT_LEVELS,
  DEFAULT_SETTINGS,
  LIMITS,
  type Card,
  type LogEntry,
  type Phase,
  type Pit,
  type PlayerStats,
  type Reaction,
  type Settings,
} from './types';
import { minDecks } from './deck';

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
  stats: PlayerStats;
}

export interface TableView {
  pits: Pit[];
  hand: Card[];
  deckCount: number;
  discardCount: number;
  shoeSize: number;
  shuffles: number;
  /** Meltdowns on back-to-back turns so far. */
  chain: number;
  /** Milliseconds the player to act had left when this view was sent, or null with no timer. */
  timeLeft: number | null;
  turn: string | null;
  phase: Phase;
  chooser: string | null;
  /** The meltdown in flight. `yielded` is only ever true in the view of the player it is aimed at. */
  react: Reaction | null;
  loser: string | null;
  winner: string | null;
  log: LogEntry[];
}

export interface RoomView {
  code: string;
  you: string;
  settings: Settings;
  seats: SeatView[];
  round: number;
  table: TableView | null;
}

export type Intent =
  | { t: 'hello'; pid: string; name: string }
  | { t: 'play'; card: string; pit: string; ace: 1 | 11 }
  | { t: 'choose'; victim: string }
  | { t: 'yield' }
  | { t: 'leave' };

export type HostMessage =
  | { t: 'view'; view: RoomView }
  | { t: 'reject'; reason: string }
  | { t: 'error'; message: string };

const isRecord = (u: unknown): u is Record<string, unknown> => typeof u === 'object' && u !== null;
const shortText = (u: unknown, max: number): u is string => typeof u === 'string' && u.length > 0 && u.length <= max;

/** A message from a guest is never trusted: it is one of the four intents or it is dropped. */
export function parseIntent(u: unknown): Intent | null {
  if (!isRecord(u)) return null;
  if (u.t === 'hello' && shortText(u.pid, 40) && typeof u.name === 'string')
    return { t: 'hello', pid: u.pid, name: cleanName(u.name) };
  if (u.t === 'play' && shortText(u.card, 12) && shortText(u.pit, 40))
    return { t: 'play', card: u.card, pit: u.pit, ace: u.ace === 11 ? 11 : 1 };
  if (u.t === 'choose' && shortText(u.victim, 40)) return { t: 'choose', victim: u.victim };
  if (u.t === 'yield') return { t: 'yield' };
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
    table === null ||
    (isRecord(table) && Array.isArray(table.pits) && Array.isArray(table.hand) && Array.isArray(table.log));
  return (
    typeof u.code === 'string' && typeof u.you === 'string' && isRecord(u.settings) && Array.isArray(u.seats) && tableOk
  );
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
  const maxPlayers = clamp(s.maxPlayers, LIMITS.players, DEFAULT_SETTINGS.maxPlayers);
  return {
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
  return [...raw.toUpperCase()]
    .filter((ch) => CODE_LETTERS.includes(ch))
    .join('')
    .slice(0, CODE_LENGTH);
}
