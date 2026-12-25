/**
 * Words the office screen and the phone both show. Every module in this folder is plain text: no React, no DOM.
 * Each groups its words by what they are, and `test/words.test.ts` holds each group to its punctuation:
 * `HEAD` a heading, `BUTTON` something to press, `LABEL` a field's name or a short mark, `SAY` whole sentences,
 * `PART` a piece that stands beside a value or markup. A sentence with a value in it is a function.
 */

export const HEAD = {
  lasted: "The company lasted the year",
  folded: "The company folded",
} as const;

export const BUTTON = {
  open_new: "Open a new office",
} as const;

export const LABEL = {
  ceo_meter: "CEO meter",
  pace: "Where the office should be by now",
} as const;

export const SAY = {
  opening: "Opening the office.",
} as const;

/** The ending's heading, on the office screen and on a phone. */
export const outcome = (lasted: boolean): string => (lasted ? HEAD.lasted : HEAD.folded);

/** Why a tap or a setting changed nothing. The reason is the engine's or the room's, and follows the colon. */
export const notDone = (why: string): string => `Not done: ${why}.`;

/** "Quarter 2": the quarter being played, counted from 1. */
export const quarterNo = (n: number): string => `Quarter ${n}`;
export const meterSoFar = (delivered: number, target: number): string => `CEO meter ${delivered} / ${target}`;
/**
 * The CEO meter's value for a screen reader, heard and never shown. It holds no clock: it changes when the value
 * does, and when the office falls behind or catches up.
 */
export const heardMeter = (delivered: number, target: number, ahead: boolean): string =>
  `${delivered} of ${target}, ${ahead ? "ahead of" : "behind"} where the office should be by now`;
/** `clock` is the time already written as m:ss. */
export const timeLeft = (clock: string): string => `${clock} left`;
export const missedQuarters = (n: number): string => `Missed quarters: ${n}`;

/** "Head of Snacks, desk 3". */
export const titleAtDesk = (title: string, desk: number): string => `${title}, desk ${desk}`;
