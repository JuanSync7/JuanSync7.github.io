import type { SeatView } from '../../../lib/games/officemania/src/engine/views';
import { BUTTON } from '../../../lib/games/officemania/web/src/words/office';
import { HEARD } from '../../../lib/games/officemania/web/src/words/phone';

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
export const SIDE = { group: 'Which screen to show', office: 'Office screen', phone: HEARD.phone, seat: (n: number): string => `Phone ${n}` } as const;

/** A practice office holds both screens of the game in one page: a short label over each says whose it is. */
export const REGION = { office: 'Office screen: what everyone sees', phone: `${HEARD.phone}: what only you see`, phones: 'The phones: what only each colleague sees' } as const;

/** The first thing to do in a practice office, said over both screens until the office is open. The press is named by the game's own word for it. */
export const FIRST = {
  lead: 'Start here.',
  phone: `Press ${BUTTON.open}. ${HEARD.phone} then gets its first task.`,
  phones: `Press ${BUTTON.open}. Every phone then gets its first task.`,
} as const;

/** The press that shows the office news from before the newest. */
export const earlierNews = (n: number): string => `Earlier news (${n})`;

/** Why the page offers practice only, when the site has no server for offices. */
export const NOT_OPEN = {
  lead: 'Offices for phones are not open yet.',
  rest: 'A real office needs a server to pass messages between the office screen and the phones, and the site does not have one yet. Until it does, only the practice office works.',
} as const;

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
