import { CONFIG, NAMES, type NameList } from "./config.ts";
import { int, pick, type Rng } from "./rng.ts";
import type { Person, SeatId } from "./types.ts";

/** The part of an address after the @, made from the company's name. `.office` is not a real ending. */
export function domainOf(company: string): string {
  return `${company.toLowerCase()}.office`;
}

export function fullName(p: Pick<Person, "first" | "last">): string {
  return `${p.first} ${p.last}`;
}

/**
 * Hires one person: a first and a last name no colleague has, a title, the next desk and a staff number.
 * Each first name and each last name is used once in a room, so no two people can be mixed up by half a name.
 */
export function hire(seat: SeatId, staff: readonly Person[], list: NameList, company: string, rng: Rng): Person {
  if (staff.length >= CONFIG.players.max) throw new Error("hire: the office is full");
  const free = (all: readonly string[], used: readonly string[]) => all.filter((n) => !used.includes(n));
  const first = pick(rng, free(NAMES.first[list], staff.map((p) => p.first)));
  const last = pick(rng, free(NAMES.last[list], staff.map((p) => p.last)));
  const numbers = staff.map((p) => p.staff_no);
  let staff_no = 1000 + int(rng, 9000);
  while (numbers.includes(staff_no)) staff_no = 1000 + int(rng, 9000);
  // The lowest desk nobody sits at. After another year some desks in the middle may be free.
  let desk = 1;
  while (staff.some((p) => p.desk === desk)) desk += 1;
  return {
    seat,
    first,
    last,
    title: pick(rng, NAMES.titles),
    desk,
    staff_no,
    address: `${first}.${last}@${domainOf(company)}`.toLowerCase(),
    connected: true,
    dropped_at: null,
  };
}
