import type { SeatView } from '../../../lib/games/officemania/src/engine/views';
import * as C from '../../../lib/games/officemania/web/src/words/common';

/** The site's own words for Officemania's screens: only what the game's page does not say. Every
 *  sentence the game has is imported from its words modules (lib/games/officemania/web/src/words),
 *  never typed here or in a screen, and these keep to the game's glossary; officemania:check holds both. */

/** What the foot of the page says about the screen above it. */
export const TAG = {
  practice: 'practice office',
  table: 'every phone is yours',
  host: 'this screen is the office',
  joined: (code: string): string => `office ${code}`,
} as const;

/** The two sides of a practice office, where the page is too narrow to show both. */
export const SIDE = { group: 'Which screen to show', office: 'Office screen', phone: 'Your phone', seat: (n: number): string => `Phone ${n}` } as const;

/** Why the page offers practice only, when the site has no server for offices. */
export const NOT_OPEN = {
  lead: 'Offices for phones are not open yet.',
  rest: 'A real office needs a server to pass messages between the office screen and the phones, and the site does not have one yet. Until it does, only the practice office works.',
} as const;

/** Names of groups of controls, said to a screen reader and never shown. */
export const HEARD = { phone: 'Your phone', groups: 'Chat groups', mailbox: 'Mailbox' } as const;

/** Said to a screen reader for the CEO meter's value, never shown. */
export const heardMeter = (delivered: number, target: number, ahead: boolean): string => `${delivered} of ${target}, ${ahead ? 'ahead of' : 'behind'} where the office should be by now`;

/** A row the game writes as "name: value", cut at its first or last colon so the page can set the two apart. */
export function cut(text: string, last = false): [string, string] {
  const at = last ? text.lastIndexOf(': ') : text.indexOf(': ');
  return at < 0 ? [text, ''] : [text.slice(0, at + 1), text.slice(at + 2)];
}


type Group = SeatView['groups'][number];
/** The newest post read in each group, by the group's id. Kept by the phone, never sent. */
export type Seen = Record<number, number>;

/** Posts by colleagues that came after the last one read. */
export function unreadIn(g: Group, seen: Seen, me: string): number {
  return g.posts.filter((p) => p.id > (seen[g.id] ?? 0) && p.by !== me).length;
}

/** A mailbox in reading order: unread first, and the newest first within each. The mail being read
 *  keeps its place among the unread, so it does not jump away from the finger that opened it. */
export function mailOrder<M extends { id: number; opened: boolean }>(mails: M[], inbox: boolean, reading: number | null = null): M[] {
  const read = (m: M): number => Number(inbox && m.opened && m.id !== reading);
  return [...mails].sort((a, b) => read(a) - read(b) || b.id - a.id);
}

/** Said to a screen reader, never shown: the tasks that have just landed on the desk. */
export const heardTray = (titles: string[]): string => `New on your desk: ${titles.join(', ')}.`;

/** Said to a screen reader, never shown: the year moving on. */
export function heardPhase(view: SeatView): string {
  if (view.phase === 'review') return 'Quarterly review.';
  if (view.phase === 'ended') return `${C.outcome(view.outcome === 'lasted')}.`;
  if (view.phase === 'quarter' && view.meter) return `${C.quarterNo(view.meter.quarter)} is open.`;
  return '';
}
