import { CONFIG } from "../engine/config.ts";
import { int, type Rng } from "../engine/rng.ts";

/** A room code a person can read aloud: no 0, O, 1 or I. */
export function roomCode(rng: Rng): string {
  const { code_alphabet, code_length } = CONFIG.room;
  return Array.from({ length: code_length }, () => code_alphabet[int(rng, code_alphabet.length)]).join("");
}

export function isRoomCode(x: unknown): x is string {
  const { code_alphabet, code_length } = CONFIG.room;
  return typeof x === "string" && x.length === code_length && [...x].every((ch) => code_alphabet.includes(ch));
}

/** A key only its own browser knows: a host's claim on a room, or a phone's claim on a seat. */
export function isKey(x: unknown): x is string {
  const [min, max] = CONFIG.room.seat_key_length as [number, number];
  return typeof x === "string" && x.length >= min && x.length <= max && /^[A-Za-z0-9_-]+$/.test(x);
}
