import { CONFIG } from "../engine/config.ts";
import { readFact } from "../engine/facts.ts";
import type { Action, Intent } from "../engine/types.ts";
import { isKey } from "./code.ts";

/** What a phone may send. Anything else is dropped. A phone never sends state. */
export type GuestMessage = { t: "hello"; seat: string } | { t: "intent"; n: number; intent: Intent };

/** What the office screen sends a phone. `view` is that seat's own view and nothing else. */
export type HostMessage =
  | { t: "view"; view: unknown }
  | { t: "refused"; n: number; why: string }
  | { t: "closed"; why: string };

function isRecord(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

function text(x: unknown, limit: number): x is string {
  return typeof x === "string" && x.length <= limit;
}

function count(x: unknown): x is number {
  return typeof x === "number" && Number.isSafeInteger(x) && x >= 0;
}

// The widest input any mini-game reads. A mini-game still checks the value against its own task.
const MOST_HOURS = 10;
const MOST_CODE = 12;
const MOST_FIELD = 12;

function parseAction(raw: unknown): Action | null {
  if (!isRecord(raw)) return null;
  switch (raw.a) {
    case "timesheet": {
      const h = raw.hours;
      if (!Array.isArray(h) || h.length > MOST_HOURS || !h.every((x) => count(x) && x <= 24)) return null;
      return { a: "timesheet", hours: h as number[] };
    }
    case "keypad":
      return text(raw.code, MOST_CODE) ? { a: "keypad", code: raw.code } : null;
    case "answer":
      return text(raw.text, CONFIG.answer_length) ? { a: "answer", text: raw.text } : null;
    case "claim":
      return count(raw.receipt) && raw.receipt < MOST_FIELD ? { a: "claim", receipt: raw.receipt } : null;
    case "pick":
      return count(raw.field) && raw.field < MOST_FIELD && count(raw.choice) && raw.choice < MOST_FIELD
        ? { a: "pick", field: raw.field, choice: raw.choice }
        : null;
    case "place":
      return count(raw.item) && raw.item < MOST_FIELD && count(raw.slot) && raw.slot < MOST_FIELD
        ? { a: "place", item: raw.item, slot: raw.slot }
        : null;
    case "serve": {
      const c = raw.counts;
      if (!Array.isArray(c) || c.length > MOST_FIELD || !c.every((x) => count(x) && x < MOST_FIELD)) return null;
      return { a: "serve", counts: c as number[] };
    }
    case "jar":
      return count(raw.lane) && raw.lane < MOST_FIELD ? { a: "jar", lane: raw.lane } : null;
    case "pour":
      return { a: "pour" };
    case "drive":
      // A turn of the coffee run or a move of the forklift. Each mini-game takes only its own.
      return text(raw.move, 1) && (CONFIG.window.route_moves.includes(raw.move) || CONFIG.window.grid_moves.includes(raw.move)) ? { a: "drive", move: raw.move } : null;
    case "press":
      return text(raw.key, 20) && CONFIG.window.press_keys.includes(raw.key) ? { a: "press", key: raw.key } : null;
    case "sign":
      return { a: "sign" };
    case "approve":
      return { a: "approve" };
    default:
      return null;
  }
}

/** Reads an intent from a browser, held to the limits table. Null for anything that does not fit. */
export function parseIntent(raw: unknown): Intent | null {
  if (!isRecord(raw)) return null;
  const mail = CONFIG.mail;
  const chat = CONFIG.chat;
  switch (raw.t) {
    case "act": {
      const action = parseAction(raw.action);
      return count(raw.task) && action ? { t: "act", task: raw.task, action } : null;
    }
    case "mail.send": {
      const att = raw.attachment;
      if (!text(raw.to, 120) || !text(raw.subject, mail.subject_length) || !text(raw.body, mail.body_length)) return null;
      if (att !== null && !text(att, mail.attachment_length)) return null;
      return { t: "mail.send", to: raw.to, subject: raw.subject, body: raw.body, attachment: att };
    }
    case "mail.open":
      return count(raw.mail) ? { t: "mail.open", mail: raw.mail } : null;
    case "chat.create": {
      const m = raw.members;
      if (!text(raw.name, chat.name_length) || !Array.isArray(m) || m.length > chat.max_members) return null;
      if (!m.every((x): x is string => text(x, 120))) return null;
      return { t: "chat.create", name: raw.name, members: m };
    }
    case "chat.post": {
      const parent = raw.parent;
      if (!count(raw.group) || !text(raw.text, chat.text_length) || (parent !== null && !count(parent))) return null;
      // A fact that does not fit drops the whole message, as any other field does. With none, the post has none.
      const fact = raw.fact === undefined ? undefined : readFact(raw.fact);
      if (fact === null) return null;
      return { t: "chat.post", group: raw.group, text: raw.text, parent, ...(fact ? { fact } : {}) };
    }
    default:
      return null;
  }
}

export function parseGuestMessage(raw: unknown): GuestMessage | null {
  if (!isRecord(raw)) return null;
  // A key that is also the name of something every object has is dropped: the game keeps its records by seat.
  if (raw.t === "hello") return isKey(raw.seat) && !(raw.seat in {}) ? { t: "hello", seat: raw.seat } : null;
  if (raw.t === "intent") {
    const intent = parseIntent(raw.intent);
    return count(raw.n) && intent ? { t: "intent", n: raw.n, intent } : null;
  }
  return null;
}

export function parseHostMessage(raw: unknown): HostMessage | null {
  if (!isRecord(raw)) return null;
  if (raw.t === "view" && isRecord(raw.view)) return { t: "view", view: raw.view };
  if (raw.t === "refused" && count(raw.n) && typeof raw.why === "string") return { t: "refused", n: raw.n, why: raw.why };
  if (raw.t === "closed" && typeof raw.why === "string") return { t: "closed", why: raw.why };
  return null;
}
