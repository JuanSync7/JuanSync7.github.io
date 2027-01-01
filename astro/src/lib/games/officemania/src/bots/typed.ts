/**
 * What a person typed by hand.
 *
 * A line in chat that carries a fact is read by its fact (`seat_bot.ts`), and its words are never taken apart.
 * A line a person typed carries none: "the lab code is 4821", "lane 3", "left, then straight". A bot must
 * still understand a colleague who talks, so those lines are read here, as a person's sentence, and nowhere
 * else under `src/bots/`. This is the one file the guard of `test/facts.test.ts` lets read a sentence.
 */

/** A run of exactly `digits` digits in a sentence. Null when none is there. */
export function codeIn(text: string, digits: number): string | null {
  return new RegExp(`(?<!\\d)\\d{${digits}}(?!\\d)`).exec(text)?.[0] ?? null;
}

/** The answer in a line: what follows the last colon, or the whole line when it has none. */
export function answerIn(text: string): string {
  return text.slice(text.lastIndexOf(":") + 1).trim();
}

/** The number given to an item: the first number after the item's name. "Red folder > drawer 2" gives 2. */
export function numberFor(text: string, item: string): number | null {
  const at = text.toLowerCase().lastIndexOf(item.toLowerCase());
  const found = at < 0 ? null : /\d+/.exec(text.slice(at + item.length).split(",")[0] ?? "");
  return found ? Number(found[0]) : null;
}

const TURNS: Record<string, string> = { l: "L", left: "L", s: "S", straight: "S", r: "R", right: "R" };

/** The turns called, as letters or as words. */
export function routeIn(text: string): string[] {
  return text.toLowerCase().split(/[^a-z]+/).flatMap((w) => TURNS[w] ?? []);
}

/** Whether a line is about a thing: it names it, in capitals or not. */
export function about(text: string, word: string): boolean {
  return text.toLowerCase().includes(word.toLowerCase());
}

/** The code for one room's door in a line that says "the <room> code". Null for a line about anything else. */
export function doorCodeIn(text: string, room: string, digits: number): string | null {
  return text.includes(`the ${room} code`) ? codeIn(text, digits) : null;
}

/** Whether a line gives a staff number. */
export const aboutStaffNumber = (text: string): boolean => about(text, "staff number");

/** Whether a line calls a lane, and the lane it calls, counted from 0. Null when it names no number. */
export const aboutLane = (text: string): boolean => about(text, "lane");
export function laneIn(text: string): number | null {
  const lane = numberFor(text, "lane");
  return lane === null ? null : lane - 1;
}

/** Whether a line calls a route, and the turns after the word. */
export const aboutRoute = (text: string): boolean => about(text, "route");
export function routeAfter(text: string): string[] {
  return routeIn(text.replace(/^.*route/i, ""));
}

/** The hand-over code for one parcel in a line that names what is in it. Null for a line about anything else. */
export function handoverIn(text: string, parcel: string, digits: number): string | null {
  return about(text, parcel) ? codeIn(text, digits) : null;
}

/** The times of a diary that a line names, as the diary writes them: "10:00", or the hour alone ("10"). */
export function timesIn(text: string, times: string[]): string[] {
  return times.filter((t) => new RegExp(`(?<![\\d:])${t.split(":")[0]}(:00)?(?![\\d:])`).test(text));
}

const WAYS: Record<string, string> = { u: "U", up: "U", forward: "U", d: "D", down: "D", back: "D", l: "L", left: "L", r: "R", right: "R" };

/** The forklift's moves called in a line, as letters or as words. */
export function wayIn(text: string): string[] {
  return text.toLowerCase().split(/[^a-z]+/).flatMap((w) => WAYS[w] ?? []);
}
