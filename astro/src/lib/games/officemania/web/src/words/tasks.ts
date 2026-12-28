/** The task cards and their pictures. Grouped as `common.ts` says. */

/** A value as a card shows it: nothing when the view does not carry it. */
type Shown = number | string | null | undefined;
const show = (v: Shown): string => (v === null || v === undefined ? "" : String(v));

export const BUTTON = {
  submit_timesheet: "Submit timesheet",
  approve: "Approve",
  write_mail: "Write the mail",
  in_inbox: "It is in your inbox",
  start_group: "Start the group in chat",
  reply_in_chat: "Reply in chat",
  pay: "Pay",
  sign: "Sign",
  serve: "Serve the tray",
  pour: "Pour",
  say: "Say it in chat",
} as const;

export const LABEL = {
  their_number: "Enter their number",
  code: "Enter code",
  answer: "Answer",
  alone: "alone",
  your_move: "Your move",
  pays_only_you: "meter +0, pays only you",
  no_score: "no score",
  tin: "tin",
  jar: "jar",
  empty: "empty",
} as const;

export const SAY = {
  sent: "Sent. Waiting for it to be opened.",
  nothing_arrived: "Nothing has arrived yet.",
  typed_yours: "Typed. Waiting for your colleague to type yours.",
  typed: "Typed. Waiting for your colleague.",
  replied: "Replied.",
  junction: "A junction. Your colleague knows the way.",
} as const;

export const PART = {
  staff_number: "Your staff number: ",
  /** Follows the door's name: "server room code: ". */
  code: " code: ",
} as const;

/** The days a timesheet is filled in for. */
export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"] as const;
/** The turns of the coffee run, by the engine's letter for each. */
export const MOVE: Record<string, string> = { L: "Left", S: "Straight", R: "Right" };

/** A timesheet's row: the day, led by its project when the sheet holds more than one. `project` is counted from 1. */
export const dayLabel = (project: number | null, day: string): string => `${project === null ? "" : `Project ${project} `}${day}`;
export const yourNotes = (labels: string[], hours: number[]): string => `Your notes: ${labels.map((l, i) => `${l} ${hours[i]}`).join(", ")}`;
export const daysWrong = (n: number): string => `${n} of the days did not match your notes.`;
export const less = (what: string): string => `Less ${what}`;
export const more = (what: string): string => `More ${what}`;

/** A wrong try reads the same way in every mini-game: what was wrong, then the count. */
export const notTheirNumber = (tries: Shown): string => `Not their number. Tries so far: ${show(tries)}.`;
export const notTheCode = (tries: Shown): string => `Not the code. Tries so far: ${show(tries)}.`;
export const didNothing = (tries: Shown): string => `That did nothing. Tries so far: ${show(tries)}.`;
export const notRight = (tries: Shown): string => `Not right. Tries so far: ${show(tries)}.`;

export const answersDiffered = (answers: string[]): string => `Your answers were different: ${answers.join(" and ")}. Agree and type again.`;
export const waitingReply = (names: string[]): string => `Waiting for a reply from ${names.join(" and ")}. Post a first message if you have not.`;
export const receipt = (amount: number): string => `Receipt ${amount}`;
/** Follows a profile field's name while it cannot be picked yet. `clock` is m:ss. */
export const readyIn = (clock: string): string => ` (ready in ${clock})`;
/** Where a placed thing went: "in 2". */
export const inPlace = (slot: Shown): string => `in ${show(slot)}`;
/** A button that puts a thing in a place, for a screen reader: "Red folder to 2". */
export const itemTo = (item: string, slot: number): string => `${item} to ${slot}`;
export const caught = (n: Shown, need: Shown, spilled: Shown): string => `Caught ${show(n)} of ${show(need)}, spilled ${show(spilled)}.`;
export const junctionOf = (at: number, length: Shown, crashes: Shown): string => `Junction ${at} of ${show(length)}. Crashes: ${show(crashes)}.`;
export const turnAt = (junction: number): string => `The turn to take at junction ${junction}`;

/** Who a task is done with. */
export const withNames = (names: string[]): string => `with ${names.join(", ")}`;
export const meterPlus = (value: number): string => `meter +${value}`;
export const sitWith = (names: string[]): string => `Go and sit with ${names.join(" and ")}: this one works best with your phones side by side.`;
/** A line posted in chat for a colleague: their name, then what to say. */
export const sayTo = (name: string, line: string): string => `${name}, ${line}`;

/** What a place is called in each window game, by the engine's name for the game. */
export const placeWord = (kind: string): string => (kind === "filing" ? "Drawer" : kind === "wires" ? "Port" : "Box");
/** The name of the list of places: "Drawers". */
export const places = (word: string): string => `${word}s`;
/** "Drawer 2". */
export const placeNo = (word: string, n: number): string => `${word} ${n}`;
