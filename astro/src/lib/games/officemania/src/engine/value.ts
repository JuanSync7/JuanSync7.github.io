import { CONFIG, type Difficulty, type Length } from "./config.ts";
import type { Pattern, Presence } from "./types.ts";

export interface Worth {
  pattern: Pattern;
  presence: Presence;
  people: number;
  /** How long the task should take a group that has found each other. */
  seconds: number;
  timed: boolean;
}

/** What a finished task adds to the meter, in person-seconds: seconds x people x bonus. */
export function taskValue(w: Worth): number {
  if (w.pattern === "selfish") return 0;
  const b = CONFIG.bonus;
  let bonus: number;
  if (w.pattern === "chain") bonus = b.chain;
  else if (w.people === 1) bonus = b.chore;
  else if (w.presence === "together") bonus = b.together;
  else bonus = b.anywhere;
  if (w.timed) bonus *= b.timed;
  return Math.round(w.seconds * w.people * bonus);
}

/** What each person who worked on a finished task gets as credit. */
export function taskCredit(w: Worth): number {
  if (w.pattern === "selfish") return Math.round(w.seconds * CONFIG.selfish.credit_factor);
  return Math.round(taskValue(w) / w.people);
}

/** What a timed task takes off the meter when its clock runs out. */
export function failCost(value: number): number {
  return Math.round(value * CONFIG.timed.fail_cost_share);
}

export function quartersOf(length: Length): { quarters: number; quarter_seconds: number } {
  return CONFIG.lengths[length];
}

/**
 * A quarter's target: a share of the room's capacity (players x the quarter's seconds). The share rises
 * evenly from the first quarter to the last, so a game of five quarters ends no harder than one of three.
 * `quarter` counts from 0.
 */
export function quarterTarget(players: number, length: Length, difficulty: Difficulty, quarter: number): number {
  const d = CONFIG.difficulty[difficulty];
  const { quarters, quarter_seconds } = quartersOf(length);
  const share = quarters <= 1 ? d.first_share : d.first_share + ((d.last_share - d.first_share) * quarter) / (quarters - 1);
  return Math.round(players * quarter_seconds * share);
}

/** The part of dealt tasks that carry a clock, rising evenly from the first quarter to the last. */
export function timedShare(quarter: number, quarters: number): number {
  const t = CONFIG.timed;
  if (quarters <= 1) return t.first_share;
  return t.first_share + ((t.last_share - t.first_share) * quarter) / (quarters - 1);
}

/** The tiers dealt in a quarter: 1 and 2 at the start, 2 and 3 by the end. */
export function tiersOf(quarter: number, quarters: number): [number, number] {
  return quarters > 1 && quarter >= Math.ceil((quarters - 1) / 2) && quarter > 0 ? [2, 3] : [1, 2];
}
