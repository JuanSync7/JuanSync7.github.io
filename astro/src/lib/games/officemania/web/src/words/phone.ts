/** The phone: its tabs, mail, chat, staff list and ending. Grouped as `common.ts` says. */
import { outcome, quarterNo } from "./common.ts";

export const HEAD = {
  new_mail: "New mail",
  new_group: "New group",
  your_awards: "Your awards",
} as const;

export const BUTTON = {
  back: "Back to the start",
  sent: "Sent",
  send: "Send",
  reply: "Reply",
  post: "Post",
  start_group: "Start group",
  staff: "Staff",
} as const;

export const LABEL = {
  to: "To",
  subject: "Subject",
  attachment: "Attachment",
  no_attachment: "No attachment",
  message: "Message",
  reply_under: "Reply under that message",
  group_name: "Group name",
  /** The subject a mail is sent with when none was typed and no file is attached. */
  hello: "Hello",
} as const;

export const SAY = {
  joining: "Joining the office.",
  nothing_here: "Nothing here.",
  met: "You have met your colleague. The first quarter opens when everyone has.",
  tray_empty: "Your tray is empty. More work is on its way.",
  you_are_employee: "You are the employee of the year.",
  awards_where: "Everyone's awards are on the office screen. The host can open another year with the same staff.",
} as const;

export const PART = {
  file: " (file)",
  you: " (you)",
} as const;

/** The names of the groups of tabs. Heard by a screen reader, never shown. */
export const HEARD = {
  phone: "Your phone",
  mailboxes: "Mailboxes",
  groups: "Chat groups",
} as const;

/** Heard, never shown: the tasks that have just landed on the desk, by their titles. */
export const heardTray = (titles: string[]): string => `New on your desk: ${titles.join(", ")}.`;
/**
 * Heard, never shown: the year moving to its next phase. `phase` is the engine's name for it, `quarter` the
 * quarter being played, counted from 1. It names no time: a clock is never read out.
 */
export function heardPhase(phase: string, quarter: number | null, lasted: boolean): string {
  if (phase === "first_day") return "Your first day is open.";
  if (phase === "quarter") return quarter === null ? "A quarter is open." : `${quarterNo(quarter)} is open.`;
  if (phase === "review") return "Quarterly review.";
  if (phase === "ended") return `${outcome(lasted)}.`;
  return "A new year. The office opens when the host says so.";
}

export const deskTab = (tasks: number): string => `Desk (${tasks})`;
export const mailTab = (unread: number): string => `Mail (${unread})`;
export const chatTab = (unread: number): string => `Chat (${unread})`;
export const inboxTab = (unread: number): string => `Inbox${unread > 0 ? ` (${unread} unread)` : ""}`;
/** What follows an open mail's body when it carries a file. */
export const attached = (file: string): string => ` [attached: ${file}]`;
export const inGroup = (members: string[]): string => `In this group: ${members.join(", ")}`;
export const showEarlier = (n: number): string => `Show ${n} earlier`;

export const welcome = (company: string): string =>
  `Welcome to ${company}. You are hired. The office opens when the host says so. Until then, find out who your colleagues are: the Staff tab lists them.`;
/** `clock` is the time to the next quarter as m:ss, or null when nothing counts it down. */
export const review = (clock: string | null): string => `Quarterly review. Look at the office screen.${clock === null ? "" : ` The next quarter opens in ${clock}.`}`;
export const employeeOfYear = (name: string): string => `Employee of the year: ${name}.`;
export const yourCredit = (credit: number): string => `Your credit: ${credit}.`;
