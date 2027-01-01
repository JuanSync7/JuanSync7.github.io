import { CONFIG } from "./config.ts";

/**
 * What a line in chat says, as data beside its words, so that nothing that reads the game (a bot, a browser
 * check, another page's screens) has to take a sentence apart to learn it. `to` is the colleague the line is
 * said to, by name. A fact is for readers only: the rules never read one, and decide from the game's state.
 */
export type Fact =
  /** "the server room code is 4821." */
  | { f: "code"; to: string; room: string; code: string }
  /** "what is the server room code?" */
  | { f: "want_code"; to: string; room: string }
  /** "my staff number is 4821." */
  | { f: "staff_no"; to: string; number: string }
  /** "tell me about a hobby." */
  | { f: "ask"; to: string; topic: string }
  /** "about a hobby: Chess" */
  | { f: "answer"; to: string; topic: string; text: string }
  /** "Order: Flat white x2, Espresso x1": each item and its number, in the card's own order. 0 is an item the sentence leaves out. */
  | { f: "plan"; to: string; items: string[]; plan: number[] }
  /** "jar to lane 3." The lane is counted from 0, as the card's `tin` and `jar` are, so the sentence's 3 is 2 here. */
  | { f: "lane"; to: string; lane: number }
  /** "Route: L S R" */
  | { f: "route"; to: string; route: string[] }
  /** "the hand-over code for the desk fan is 482." The code that takes one parcel from whoever holds it. */
  | { f: "handover"; to: string; parcel: string; code: string }
  /** "I am free at 10:00 and 14:00." The times of the speaker's own diary, as the card writes them. */
  | { f: "free"; to: string; times: string[] }
  /** "Forklift: up, up, right." The moves from where the forklift stood when it had made `moved` moves. */
  | { f: "way"; to: string; moves: string[]; moved: number };

/** The most entries a fact lists: the widest plan, route, diary or way any mini-game makes fits inside it. */
export const MOST_LISTED = 12;

function isRecord(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

/** A string no longer than a chat message, which is where a fact travels. */
function text(x: unknown): x is string {
  return typeof x === "string" && x.length <= CONFIG.chat.text_length;
}

function count(x: unknown): x is number {
  return typeof x === "number" && Number.isSafeInteger(x) && x >= 0;
}

function texts(x: unknown): x is string[] {
  return Array.isArray(x) && x.length <= MOST_LISTED && x.every(text);
}

/**
 * Reads a fact from anything: a new value with the fact's own keys and no other, or null when it does not
 * fit. A phone's fact comes through here twice, in the room's parser and again where the game keeps the post.
 */
export function readFact(raw: unknown): Fact | null {
  if (!isRecord(raw) || !text(raw.to)) return null;
  const to = raw.to;
  switch (raw.f) {
    case "code":
      return text(raw.room) && text(raw.code) ? { f: "code", to, room: raw.room, code: raw.code } : null;
    case "want_code":
      return text(raw.room) ? { f: "want_code", to, room: raw.room } : null;
    case "staff_no":
      return text(raw.number) ? { f: "staff_no", to, number: raw.number } : null;
    case "ask":
      return text(raw.topic) ? { f: "ask", to, topic: raw.topic } : null;
    case "answer":
      return text(raw.topic) && text(raw.text) ? { f: "answer", to, topic: raw.topic, text: raw.text } : null;
    case "plan": {
      const plan = raw.plan;
      if (!texts(raw.items) || !Array.isArray(plan) || plan.length !== raw.items.length || !plan.every(count)) return null;
      return { f: "plan", to, items: [...raw.items], plan: [...plan] };
    }
    case "lane":
      return count(raw.lane) ? { f: "lane", to, lane: raw.lane } : null;
    case "route":
      return texts(raw.route) && raw.route.every((m) => CONFIG.window.route_moves.includes(m)) ? { f: "route", to, route: [...raw.route] } : null;
    case "handover":
      return text(raw.parcel) && text(raw.code) ? { f: "handover", to, parcel: raw.parcel, code: raw.code } : null;
    case "free":
      return texts(raw.times) ? { f: "free", to, times: [...raw.times] } : null;
    case "way":
      return texts(raw.moves) && raw.moves.every((m) => CONFIG.window.grid_moves.includes(m)) && count(raw.moved) ? { f: "way", to, moves: [...raw.moves], moved: raw.moved } : null;
    default:
      return null;
  }
}
