/** The start page, the rules card, and the screen that opens an office for phones. Grouped as `common.ts` says. */

export const HEAD = {
  game: "Officemania",
  join: "Join an office",
  solo: "Play alone with bots",
  table: "Play every desk yourself",
  host: "Open an office for phones",
  how: "How to play",
} as const;

export const BUTTON = {
  join: "Join",
  solo: "Open a practice office",
  table: "Open a table of phones",
  host: "Open an office",
  take_back: "Take the office back on this screen",
  try_again: "Try again",
} as const;

export const LABEL = {
  code: "Office code",
} as const;

export const SAY = {
  pitch: "A made-up office. Everyone has a desk, a tray of small tasks, and a CEO who watches one number.",
  join: "Type the code shown on the office screen.",
  solo: "One page holds the office screen and your phone. Bots fill the other desks and talk in the group chat.",
  host: "This screen becomes the office screen. Everyone else joins from a phone with its code.",
  practice_only: "This copy of the page cannot open offices, so only the practice office works.",
  no_offices: "This copy of the page cannot open offices.",
  not_opened: "The office could not be opened.",
} as const;

export const tableAbout = (phones: number): string =>
  `One page holds the office screen and ${phones} phones side by side, so you can try a task from both ends. Add bots in the company setup if you want more desks filled.`;

/** The rules a new player needs before the first quarter, in the order they meet them. */
export const howToPlay = (strikes_to_fold: number): string[] => [
  "Everyone works for the same company. You win or fold together.",
  "Your phone is your desk. Its tray holds small tasks, and most need a colleague: one of you knows, the other does.",
  "Names are made up, so say yours out loud. Talk across the room, or use the chat and the mail on the phone.",
  "Each finished task fills the CEO meter. Fill it to the target before the quarter's clock runs out.",
  `Miss ${strikes_to_fold} quarters and the company folds. Last the year and you all keep your jobs.`,
  "A selfish task helps only you and leaves a chore for someone else. Take it or leave it.",
];

/** `trying` is what the connection says it is doing about it, from `src/room/link.ts`. */
export const hostLost = (trying: string): string => `The office screen lost its connection. ${trying} The office and its staff are kept.`;
