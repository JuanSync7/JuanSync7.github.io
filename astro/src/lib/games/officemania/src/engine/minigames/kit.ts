import { CONFIG } from "../config.ts";
import { pick, type Rng } from "../rng.ts";
import type { Fact } from "../facts.ts";
import type { Intent, Pattern, Person, Presence, Surface, TaskEvent, Tier } from "../types.ts";

export interface CreateCtx {
  /** Who takes part, in role order. */
  people: Person[];
  staff: Person[];
  tier: Tier;
  topics: string[];
  /** Names open tasks and chat groups already use, so two things a person must tell apart never share one. */
  taken_names: string[];
  now: number;
  rng: Rng;
}

export interface OnCtx {
  people: Person[];
  now: number;
}

/** A mail the game itself sends when a task is dealt. */
export interface SystemMail {
  from: string;
  to: string;
  subject: string;
  body: string;
}

export interface Step {
  role: number;
  intent: Intent;
}

/**
 * What one role is shown. Plain data, sent to that seat only. `teach` is the task's one-line lesson. `fact` is
 * what the role's `say` line says, as data: it is on the card of the one who may say it and on no other.
 */
export type RoleView = { teach: string; fact?: Fact } & Record<string, unknown>;

/**
 * One mini-game. Everything the dealer, the scorer and the checks need is here, so a new mini-game is
 * one record and never a new code path in the game.
 */
export interface MiniGame<D extends { kind: string }> {
  kind: D["kind"];
  /** What the task is called on its card, as the office would say it. */
  title: string;
  pattern: Pattern;
  presence: Presence;
  surface: Surface;
  /** How many people a task of this tier takes, in a staff of this size. 0 means it cannot be dealt. */
  people(tier: Tier, staff: number): number;
  /** How long it should take a group that has found each other. */
  seconds(tier: Tier, people: number): number;
  create(ctx: CreateCtx): { data: D; mails?: SystemMail[] };
  /** Applies one event. Returns the same data when the event does not concern this task. */
  on(data: D, ev: TaskEvent, ctx: OnCtx): { data: D; done: boolean };
  view(data: D, role: number, people: Person[]): RoleView;
  /** Text a role must never be shown, because finding it out is the task. */
  hidden(data: D): { role: number; text: string }[];
  /** The next intent that moves the task toward done, for bots and tests. Null when nothing is left. */
  next(data: D, people: Person[], task: number): Step | null;
  /** A name the task is known by to its people (a group, a room). The dealer keeps the next task off it. */
  taken_name?(data: D): string;
}

export function same<D>(data: D): { data: D; done: boolean } {
  return { data, done: false };
}

/** Makes two typed answers alike: lower case, with everything but letters and digits removed. */
export function alike(text: string): string {
  return text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
}

/** A name from the list that nothing open uses. When every name is taken, a number is added to one. */
export function freeName(list: string[], taken: string[], rng: Rng): string {
  const free = list.filter((n) => !taken.includes(n));
  if (free.length > 0) return pick(rng, free);
  const base = pick(rng, list);
  let n = 2;
  while (taken.includes(`${base} ${n}`)) n += 1;
  return `${base} ${n}`;
}

/** How many people a chain takes: one more than its tier, at most half the staff, inside the chain's own limits. */
export function chainPeople(tier: Tier, staff: number): number {
  const most = Math.min(CONFIG.chain.max_people, Math.max(CONFIG.chain.min_people, Math.floor(staff / 2)));
  return Math.min(most, tier + 1);
}
