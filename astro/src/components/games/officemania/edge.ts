import { seeded } from '../../../lib/games/officemania/src/engine/rng';
import { isRoomCode, roomCode } from '../../../lib/games/officemania/src/room/code';

/** The site's edge of Officemania's page: where it reads the build's settings, the address bar and
 *  the browser's store. The game's own edge (its `web/src/lines.ts`, synced beside the rules) makes
 *  the lines and the kept keys; only the room server's address is the site's to name. */

/** The room server's address, as ws(s):// with no trailing slash, or null when the site has none:
 *  then only the practice office is offered. */
export function roomsBase(): string | null {
  const raw: unknown = import.meta.env.PUBLIC_OFFICEMANIA_ROOMS;
  if (typeof raw !== 'string' || !raw) return null;
  return raw.replace(/^http/, 'ws').replace(/\/+$/, '');
}

/** The name a join link carries its office code under. */
export const ROOM = 'office';

/** The office code a join link carries (`?office=CODE`), or null. */
export function codeInAddress(): string | null {
  const code = new URLSearchParams(window.location.search).get(ROOM)?.toUpperCase();
  return isRoomCode(code) ? code : null;
}

/** The link a phone opens to join an office. */
export const joinLink = (code: string): string => `${window.location.origin}${window.location.pathname}?${ROOM}=${code}`;

/** Puts a joined office's code in the address, so a reload stays in it. */
export function putInAddress(code: string): void {
  const url = new URL(window.location.href);
  url.searchParams.set(ROOM, code);
  window.history.replaceState(window.history.state, '', url);
}

/** Takes the code out of the address, so a reload after leaving does not walk back in. */
export function clearAddress(): void {
  const url = new URL(window.location.href);
  if (!url.searchParams.has(ROOM)) return;
  url.searchParams.delete(ROOM);
  window.history.replaceState(window.history.state, '', url);
}

/** The office code kept under `key`, made and kept when there is none or `fresh` is asked for. */
export function officeCode(key: string, fresh = false): string {
  const found = fresh ? null : localStorage.getItem(key);
  if (isRoomCode(found)) return found;
  const next = roomCode(seeded(Date.now()));
  localStorage.setItem(key, next);
  return next;
}

export type Screen = 'start' | 'practice' | 'table' | 'host';
/** Where this browser keeps the screen it was on. */
export const SCREEN = 'officemania:screen';

/** The screen this browser was on, so a reload keeps the office it was in. */
export function keptScreen(): Screen {
  const found = localStorage.getItem(SCREEN);
  return found === 'practice' || found === 'table' || (found === 'host' && roomsBase() !== null) ? found : 'start';
}

export const keepScreen = (screen: Screen): void => localStorage.setItem(SCREEN, screen);

/** The mark on <html> (`data-om-kept`) that the page's first script leaves when this browser was in an
 *  office. The door is drawn at build, where no browser can be asked, so with the mark the door is kept
 *  out of sight and a window of room is held until the office is drawn (officemania.css, useDrawn). */
export const KEPT_MARK = 'omKept';

/** Takes the mark off: this browser is at the door after all, or has walked back to it. */
export function dropKeptMark(): void {
  delete document.documentElement.dataset[KEPT_MARK];
}
