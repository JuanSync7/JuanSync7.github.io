import type { Difficulty, Length, NameList } from "./config.ts";
import type { Fact } from "./facts.ts";

export const PATTERNS = [
  "knower_doer",
  "eyes_hands",
  "same_answer",
  "carry",
  "chain",
  "halves",
  "message",
  "chore",
  "selfish",
] as const;
/** How a task splits what people see and what they can do. */
export type Pattern = (typeof PATTERNS)[number];
export type Presence = "anywhere" | "together";
export type Surface = "tasks" | "mail" | "chat" | "window";
export type Tier = 1 | 2 | 3;
export type SeatId = string;

export interface Settings {
  length: Length;
  difficulty: Difficulty;
  place: "room" | "online";
  /** Patterns the host left on. At least two. */
  patterns: Pattern[];
  selfish: boolean;
  icebreaker: boolean;
  /** Whether the year starts with a first day of introductions. */
  first_day: boolean;
  topics: string[];
  names: NameList;
}

/** A made-up member of staff. Nothing here says which real player holds the seat. */
export interface Person {
  seat: SeatId;
  first: string;
  last: string;
  title: string;
  desk: number;
  staff_no: number;
  address: string;
  connected: boolean;
  dropped_at: number | null;
}

export interface Mail {
  id: number;
  /** A staff address, or a department's name for mail the game sends. */
  from: string;
  to: string;
  subject: string;
  body: string;
  attachment: string | null;
  at: number;
  opened: boolean;
}

export interface Group {
  id: number;
  name: string;
  owner: SeatId | null;
  members: SeatId[];
}

export interface Post {
  id: number;
  group: number;
  seat: SeatId;
  text: string;
  parent: number | null;
  at: number;
  /** What the line says, as data, when a card's "say" control or a bot posted it. A typed line has none. */
  fact?: Fact;
}

/** What a player does inside a task. */
export type Action =
  | { a: "timesheet"; hours: number[] }
  | { a: "keypad"; code: string }
  | { a: "answer"; text: string }
  | { a: "claim"; receipt: number }
  | { a: "sign" }
  /** Choose one of a field's choices. A card with one list to choose from (a diary, a row of plants) is field 0. */
  | { a: "pick"; field: number; choice: number }
  | { a: "approve" }
  /** Put one item in one slot: a folder in a drawer, a cable in a port. */
  | { a: "place"; item: number; slot: number }
  /** Serve a tray: how many of each drink, in the order the machine lists them. */
  | { a: "serve"; counts: number[] }
  | { a: "jar"; lane: number }
  | { a: "pour" }
  | { a: "drive"; move: string }
  /** Press one named control of a machine. */
  | { a: "press"; key: string };

/** What a phone asks the host to do. The host checks every one against the rules and the sender's seat. */
export type Intent =
  | { t: "act"; task: number; action: Action }
  | { t: "mail.send"; to: string; subject: string; body: string; attachment: string | null }
  | { t: "mail.open"; mail: number }
  | { t: "chat.create"; name: string; members: string[] }
  /** `fact` is what the line says, as data. It is kept beside the post for readers; no rule reads it. */
  | { t: "chat.post"; group: number; text: string; parent: number | null; fact?: Fact };

/** What a task is told about: its own actions, and mail and chat that might complete it. */
export type TaskEvent =
  | { t: "act"; role: number; action: Action }
  | { t: "mail.sent"; mail: Mail }
  | { t: "mail.opened"; mail: Mail; seat: SeatId }
  | { t: "chat.created"; group: Group }
  | { t: "chat.posted"; post: Post; group: Group };
