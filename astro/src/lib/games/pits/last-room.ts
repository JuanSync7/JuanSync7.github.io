import { cleanCode, cleanName, CODE_LENGTH } from './protocol';
import { adoptPlayer, savedLast, saveLast } from './storage';

/** The room this browser last sat in, kept past the tab's life: its code, and the seat id that
 *  gets the same chair back. Closing the tab, or a phone dropping it, is then one tap to undo. */
export interface LastRoom {
  code: string;
  pid: string;
  name: string;
  host: boolean;
  /** When it was last seen open, in milliseconds. */
  at: number;
}

/** A room nobody has touched for this long is not offered again. */
const KEEP_MS = 12 * 60 * 60 * 1000;

const isRecord = (u: unknown): u is Record<string, unknown> => typeof u === 'object' && u !== null;

export function lastRoom(now = Date.now()): LastRoom | null {
  const raw = savedLast();
  if (!raw) return null;
  try {
    const u: unknown = JSON.parse(raw);
    if (
      !isRecord(u) ||
      typeof u.code !== 'string' ||
      typeof u.pid !== 'string' ||
      typeof u.name !== 'string' ||
      typeof u.at !== 'number'
    )
      return null;
    const code = cleanCode(u.code);
    if (code.length !== CODE_LENGTH || u.pid.length === 0 || u.pid.length > 40 || now - u.at > KEEP_MS) return null;
    return { code, pid: u.pid, name: cleanName(u.name), host: u.host === true, at: u.at };
  } catch {
    return null;
  }
}

export const rememberRoom = (room: LastRoom): void => saveLast(JSON.stringify(room));
export const forgetRoom = (): void => saveLast(null);

/** Become the player who sat in that room, in this tab. */
export const resume = (room: LastRoom): void => adoptPlayer(room.pid);
