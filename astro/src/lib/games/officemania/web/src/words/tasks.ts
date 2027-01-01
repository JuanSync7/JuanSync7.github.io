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
  book_out: "Book it out",
  water: "Water",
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
  watered: "watered",
  fork: "Forklift",
  bay: "Bay",
  crate: "Crate",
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
  handover: "Hand-over code: ",
} as const;

/** The days a timesheet is filled in for. */
export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"] as const;
/** The turns of the coffee run, by the engine's letter for each. */
export const MOVE: Record<string, string> = { L: "Left", S: "Straight", R: "Right" };

/** The forklift's moves, by the engine's letter for each. */
export const GRID_MOVE: Record<string, string> = { U: "Up", D: "Down", L: "Left", R: "Right" };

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
export const placeWord = (kind: string): string => (kind === "filing" ? "Drawer" : kind === "wires" || kind === "cables" ? "Port" : "Box");
/** The name of the list of places: "Drawers". */
export const places = (word: string): string => `${word}s`;
/** "Drawer 2". */
export const placeNo = (word: string, n: number): string => `${word} ${n}`;

/** One desk of a parcel's chain: who it is, and whether the parcel is there now. */
export const chainDesk = (name: string, me: boolean, has: boolean): string => `${me ? "You" : name}${has ? (me ? " (you have it now)" : " (has it now)") : ""}`;
/** The name of a parcel's chain, for a screen reader: "Who the desk fan passes through". */
export const chainOf = (item: string): string => `Who the ${item} passes through`;

/** A time of the diary: free to pick, picked, or busy. */
export const timeFree = (time: string, picked: boolean): string => `${time}${picked ? ", your pick" : ", free"}`;
export const timeBusy = (time: string): string => `${time}, busy`;
export const pickedDifferent = (times: string[]): string => `You picked different times: ${times.join(" and ")}. Agree and pick again.`;
export const waitingPick = (names: string[]): string => (names.length ? `Picked. Waiting for ${names.join(" and ")} to pick.` : "Picked.");

/** The forklift's count, on both cards. */
export const movesSoFar = (moved: Shown, bumps: Shown): string => `Moves: ${show(moved)}. Bumps: ${show(bumps)}.`;
/** A square of the stock room, by its row and column, each counted from 1 at the top left. */
const square = (side: number, at: number): string => `row ${Math.floor(at / side) + 1}, column ${(at % side) + 1}`;
/** The stock room in words, for whoever cannot see its picture. */
export const floorWords = (side: number, at: number, bay: number, crates: number[]): string =>
  `The stock room, ${side} by ${side} squares. The forklift is at ${square(side, at)}. The loading bay is at ${square(side, bay)}.${crates.length ? ` Crates at ${crates.map((c) => square(side, c)).join("; ")}.` : ""}`;

/** A plant and how long it has been dry: "Fern, dry 6 days". */
export const plantDry = (name: string, days: number): string => `${name}, dry ${days} ${days === 1 ? "day" : "days"}`;
export const waterPlant = (name: string): string => `Water the ${name}`;
export const notDriest = (tries: Shown): string => `Not the driest. Tries so far: ${show(tries)}.`;

/** The two marks of a cable's half: "Row 2" at the torn edge, "Port 2" where it ends. */
export const rowNo = (n: number): string => `Row ${n}`;
export const portNo = (n: number): string => `Port ${n}`;
/** A half of the cables in words, for whoever cannot see its picture. */
export const cablesLeave = (devices: string[], rows: number[]): string => `Where each cable leaves your half: ${devices.map((d, i) => `${d} at row ${rows[i]}`).join(", ")}.`;
export const cablesEnd = (ends: number[]): string => `Where each row ends on your half: ${ends.map((port, i) => `row ${i + 1} in port ${port}`).join(", ")}.`;
