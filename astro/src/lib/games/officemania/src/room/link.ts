import { CONFIG } from "../engine/config.ts";

/**
 * The line between the office screen and a phone, as one small shape. The sessions never know what kind
 * of line they are on: the room server over a WebSocket, or a line inside one process for tests.
 */
export interface Link {
  send(data: unknown): void;
  close(): void;
  onData(fn: (data: unknown) => void): void;
  onClose(fn: () => void): void;
}

/** The host's end of a room: it hears each guest's line as it opens. */
export interface HostLink {
  onGuest(fn: (link: Link) => void): void;
  /** Told when the room itself is lost, and why: a network that went, or another screen that took the office. */
  onClose(fn: (why: LinkFailure) => void): void;
  close(): void;
}

/** Why a line could not be made, or was lost. */
export type LinkFailure = "taken" | "missing" | "full" | "network" | "dropped" | "replaced";

/** Each failure as a sentence a player can act on. */
export const FAILURE_WORDS: Record<LinkFailure, string> = {
  taken: "Another screen already holds that office code.",
  missing: "No office has that code. Check it with the host.",
  full: "That office is full.",
  network: "The office cannot be reached. Check your connection, then reload this page.",
  dropped: "The host closed your connection.",
  replaced: "This office is now open on another screen. Carry on there, and close this one.",
};

/** What a phone says while it is still trying by itself: nothing for the player to do yet. */
export function retryWords(seconds: number): string {
  return `The office cannot be reached. ${retryIn(seconds)}`;
}

/**
 * How long to wait before try number `attempt` (from 0), or undefined once it is time to give up. The waits
 * grow along `room.retry_seconds`, then stay at its last one until `room.retry_for_seconds` have been waited:
 * an outage of a minute is common and must not end anyone's game.
 */
export function retryWait(attempt: number): number | undefined {
  const waits = CONFIG.room.retry_seconds;
  const last = waits[waits.length - 1];
  if (last === undefined) return undefined;
  let waited = 0;
  for (let i = 0; i < attempt; i++) waited += waits[i] ?? last;
  return waited >= CONFIG.room.retry_for_seconds ? undefined : (waits[attempt] ?? last);
}

/** Why a tap on a phone was not sent: there is no office on the line to hear it. Follows "Not done: ". */
export const NOT_SENT_WORDS = "the office cannot be reached, try again when it is back";

/** Said on a phone while the office screen is away. The office holds the clock, so nothing is running out. */
export const HOST_AWAY_WORDS = "The office screen is away. The clock is stopped until it comes back.";

/** "Trying again in 1 second." */
export function retryIn(seconds: number): string {
  return `Trying again in ${seconds === 1 ? "1 second" : `${seconds} seconds`}.`;
}
