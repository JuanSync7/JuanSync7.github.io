/** The office screen: the company setup, the year, the ending. Grouped as `common.ts` says. */

export const HEAD = {
  setup: "Company setup",
  settings: "Settings",
  quarters: "Quarters",
  news: "Office news",
  awards: "Awards",
  work: "Work finished",
  desks: "Desks",
} as const;

export const BUTTON = {
  add_bot: "Add a bot",
  remove_bot: "Send one home",
  remove: "Remove",
  add: "Add",
  open: "Open the office",
  again: "Another year with the same staff",
} as const;

export const LABEL = {
  minutes: "Minutes",
  difficulty: "Difficulty",
  where: "Where",
  names: "Names",
  bots_work: "Bots work",
  selfish: "Selfish tasks",
  first_day: "A first day of introductions",
  icebreaker: "Icebreaker (no scores, never folds)",
  kinds: "Kinds of task (at least 2)",
  topics: "Get-to-know-you questions (2 colleagues must type the same answer)",
  new_topic: "New question",
  topic_example: "their first job",
} as const;

export const SAY = {
  practice: "A practice office. It is held in this page, and no other phone can join it.",
  made_up: "Everyone is given a made-up name. Talk to find out who is who.",
  none_finished: "None finished yet.",
} as const;

export const PART = {
  join_at: "Join from a phone at ",
  join_code: " with this code: ",
  first_day: "First day. Introductions still to make: ",
  employee: "Employee of the year: ",
} as const;

/** Where the staff are, by the engine's names for the setting, which are shown as they are. */
export const PLACES = ["room", "online"] as const;

/** What each kind of task is, in the host's words, by the engine's name for the kind. */
export const KIND: Record<string, string> = {
  knower_doer: "One knows, one does",
  eyes_hands: "One sees, one steers",
  same_answer: "Type the same answer",
  carry: "Pass something on",
  chain: "A chain of people",
  halves: "Two phones, one picture",
  message: "Mail and chat",
  chore: "Chores done alone",
  selfish: "Selfish tasks",
};

/** A desk in the company setup, with the person's title. */
export const deskHired = (desk: number, first: string, last: string, title: string): string => `Desk ${desk}: ${first} ${last}, ${title}`;
/** A desk once the office is open, marked when its phone is away. */
export const deskLine = (desk: number, first: string, last: string, connected: boolean): string => `Desk ${desk}: ${first} ${last}${connected ? "" : " (away)"}`;
export const botsAtDesks = (n: number): string => `Bots at desks: ${n}`;
export const officeNeeds = (people: number): string => `An office needs ${people} people. Add a bot.`;

/** The pause between quarters. `clock` is the time to the next quarter as m:ss, or null when nothing counts it down. */
export const review = (met: boolean, clock: string | null): string =>
  `Quarterly review: target ${met ? "met" : "missed"}. The next quarter opens ${clock === null ? "by itself" : `in ${clock}`}.`;
/** What follows the count of introductions still open. */
export const firstDayRest = (of: number, clock: string): string => ` of ${of}. The first quarter opens in ${clock} at the latest.`;
/** A finished quarter in the list. `quarter` is counted from 1. */
export const quarterDone = (quarter: number, delivered: number, target: number, met: boolean): string =>
  `Quarter ${quarter}: ${delivered} of ${target}, ${met ? "target met" : "target missed"}`;
/** A name and its count: a kind of task, a person's credit, a title's finished tasks. */
export const counted = (name: string, n: number): string => `${name}: ${n}`;
/** The people an award names: "A and B", or "A, B, C". */
export const awardNames = (names: string[]): string => names.join(names.length === 2 ? " and " : ", ");
