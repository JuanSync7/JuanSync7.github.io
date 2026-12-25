import type { SeatView } from '../../../lib/games/officemania/src/engine/views';

/** What each kind of task is, in the host's words. These are the game's own words, from the lobby
 *  of its page (`web/src/Office.tsx`), which the game does not yet export as a module. */
export const PATTERN_WORDS: Record<string, string> = {
  knower_doer: 'One knows, one does',
  eyes_hands: 'One sees, one steers',
  same_answer: 'Type the same answer',
  carry: 'Pass something on',
  chain: 'A chain of people',
  halves: 'Two phones, one picture',
  message: 'Mail and chat',
  chore: 'Chores done alone',
  selfish: 'Selfish tasks',
};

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

/** Said to a screen reader, never shown: the jobs that have just landed on the desk. */
export const heardTray = (titles: string[]): string => `New on your desk: ${titles.join(', ')}.`;

/** Said to a screen reader, never shown: the year moving on. */
export function heardPhase(view: SeatView): string {
  if (view.phase === 'review') return 'Quarterly review.';
  if (view.phase === 'ended') return view.outcome === 'lasted' ? 'The company lasted the year.' : 'The company folded.';
  if (view.phase === 'quarter' && view.meter) return `Quarter ${view.meter.quarter} is open.`;
  return '';
}
