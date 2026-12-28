import { auditShoe } from './deck';
import { auditPowers } from './powers';
import { cleanSettings } from './protocol';
import type { Room, Seat } from './room';
import { DEFAULT_SETTINGS, NO_STATS, type GameState } from './types';

/** What a tab remembers: who it is, and (for a host) the room, so a reload does not end the game.
 *  Storage can be blocked; every read and write may quietly do nothing. */
const KEYS = { pid: 'pits-pid', name: 'pits-name', room: 'pits-room', seat: 'pits-seat', last: 'pits-last' } as const;

const isRecord = (u: unknown): u is Record<string, unknown> => typeof u === 'object' && u !== null;

function read(store: 'local' | 'session', key: string): string | null {
  try {
    return (store === 'local' ? localStorage : sessionStorage).getItem(key);
  } catch {
    return null;
  }
}

function write(store: 'local' | 'session', key: string, value: string | null): void {
  try {
    const s = store === 'local' ? localStorage : sessionStorage;
    if (value === null) s.removeItem(key);
    else s.setItem(key, value);
  } catch {
    // Blocked storage: the room simply does not survive a reload.
  }
}

/** This tab's player id: kept for the tab's life, so a reload takes the same seat. */
export function playerId(): string {
  const saved = read('session', KEYS.pid);
  if (saved) return saved;
  const id = crypto.randomUUID();
  write('session', KEYS.pid, id);
  return id;
}

/** Take a seat id from an earlier tab, to sit back down in the room it was in. */
export const adoptPlayer = (id: string): void => write('session', KEYS.pid, id);

export const savedLast = (): string | null => read('local', KEYS.last);
export const saveLast = (value: string | null): void => write('local', KEYS.last, value);

export const savedName = (): string => read('local', KEYS.name) ?? '';
export const saveName = (name: string): void => write('local', KEYS.name, name);

/** The room this tab last sat in as a guest, so a reload walks straight back to the seat. */
export const savedSeat = (): string => read('session', KEYS.seat) ?? '';
export const saveSeat = (code: string | null): void => write('session', KEYS.seat, code);

function isSeat(u: unknown): u is Seat {
  return isRecord(u) && typeof u.id === 'string' && typeof u.name === 'string' && typeof u.lost === 'number' && typeof u.won === 'number';
}

function isGame(u: unknown): u is GameState {
  if (!isRecord(u)) return false;
  const lists = [u.players, u.pits, u.deck, u.discard, u.log].every(Array.isArray);
  return lists && isRecord(u.settings) && typeof u.turn === 'number' && typeof u.phase === 'string' && typeof u.seq === 'number' && typeof u.chain === 'number';
}

/** Rules agreed before the reload still start when they were going to; a vote being taken is dropped. */
function agreedIn(u: unknown): Room['agreed'] {
  return isRecord(u) && typeof u.lap === 'number' ? { settings: cleanSettings(u.settings), lap: u.lap } : null;
}

/** A saved room is only taken back if it is whole: right shape, and a shoe that passes its audit. */
export function parseRoom(u: unknown): Room | null {
  if (!isRecord(u) || u.v !== 1 || typeof u.code !== 'string' || typeof u.hostId !== 'string') return null;
  if (!Array.isArray(u.seats) || !u.seats.every(isSeat)) return null;
  if (typeof u.round !== 'number' || typeof u.scored !== 'number') return null;
  let game: GameState | null = null;
  if (u.game !== null) {
    if (!isGame(u.game)) return null;
    try {
      if (auditShoe(u.game).length || auditPowers(u.game).length) return null;
    } catch {
      return null;
    }
    // A round saved by an earlier version lacks the rules and counts added since.
    game = {
      ...u.game,
      settings: { ...DEFAULT_SETTINGS, ...u.game.settings },
      players: u.game.players.map((p) => ({ ...p, stats: { ...NO_STATS, ...p.stats } })),
    };
  }
  const seats = u.seats.map((s) => ({ ...s, connected: s.id === u.hostId || s.bot === true }));
  return { v: 1, code: u.code, hostId: u.hostId, settings: cleanSettings(u.settings), seats, round: u.round, scored: u.scored, deadline: null, game, agreed: agreedIn(u.agreed) };
}

export function savedRoom(code: string, hostId: string): Room | null {
  const raw = read('local', KEYS.room);
  if (!raw) return null;
  try {
    const room = parseRoom(JSON.parse(raw));
    return room && room.code === code && room.hostId === hostId ? room : null;
  } catch {
    return null;
  }
}

// Kept past the tab's life, so a host who closed the tab can take the room back (see last-room.ts).
export const saveRoom = (room: Room | null): void => write('local', KEYS.room, room ? JSON.stringify(room) : null);
