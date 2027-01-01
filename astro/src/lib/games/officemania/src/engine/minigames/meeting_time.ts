import { CONFIG, NAMES } from "../config.ts";
import { int, shuffled } from "../rng.ts";
import { fullName } from "../staff.ts";
import { same, type MiniGame } from "./kit.ts";

export interface MeetingTime {
  kind: "meeting_time";
  /** The times on the diary, earliest first. */
  times: string[];
  /** Each role's own diary: `free[role][i]` says whether that person is free at `times[i]`. */
  free: boolean[][];
  /** The one time everybody is free. */
  common: number;
  /** The time each role has picked, null until they have. */
  picks: (number | null)[];
  /** The times picked the last time they were not all the same, by role, for everyone to read. */
  mismatch: string[] | null;
  tries: number;
}

/** A diary's free times as its owner would say them. The card carries the same times as a fact. */
export function sayFree(times: string[]): string {
  return `I am free at ${times.length > 1 ? `${times.slice(0, -1).join(", ")} and ${times[times.length - 1]}` : (times[0] ?? "")}.`;
}

const freeTimes = (data: MeetingTime, role: number): string[] => data.times.filter((_t, i) => data.free[role]?.[i] === true);

/**
 * The same answer with a twist: nobody types anything. Each person has a diary of their own, exactly one time
 * is free in all of them, and everyone must pick that time. Only talking finds it.
 */
export const meetingTime: MiniGame<MeetingTime> = {
  kind: "meeting_time",
  title: "Agree a meeting time",
  pattern: "same_answer",
  presence: "anywhere",
  surface: "tasks",
  // Three diaries at the top tier, two below it.
  people: (tier, staff) => (tier === 3 && staff >= 3 ? 3 : staff < 2 ? 0 : 2),
  seconds: (tier, people) => 15 + 5 * tier + 5 * people,
  create({ people, tier, rng }) {
    const all = NAMES.meeting_times;
    const count = Math.min(all.length, 4 + tier);
    const start = int(rng, all.length - count + 1);
    const times = all.slice(start, start + count);
    const common = int(rng, count);
    const n = people.length;
    const free = people.map(() => times.map((_t, i) => i === common));
    // Every other time has somebody busy, so it can never be agreed. The first few are dealt one a person,
    // so every diary has a free time that is not the answer.
    shuffled(rng, times.map((_t, i) => i).filter((i) => i !== common)).forEach((slot, k) => {
      const keen = k < n ? k : -1;
      const busy = k < n ? (k + 1) % n : int(rng, n);
      for (let role = 0; role < n; role++) {
        const row = free[role];
        if (row && role !== busy) row[slot] = role === keen || rng() < CONFIG.meeting.extra_free_share;
      }
    });
    return { data: { kind: "meeting_time", times, free, common, picks: people.map(() => null), mismatch: null, tries: 0 } };
  },
  on(data, ev) {
    if (ev.t !== "act" || ev.action.a !== "pick" || ev.action.field !== 0) return same(data);
    const { choice } = ev.action;
    // A person picks only a time their own diary has free, and picking the same time again changes nothing.
    if (data.free[ev.role]?.[choice] !== true || data.picks[ev.role] === choice) return same(data);
    const picks = data.picks.map((p, role) => (role === ev.role ? choice : p));
    if (picks.some((p) => p === null)) return { data: { ...data, picks }, done: false };
    if (picks.every((p) => p === data.common)) return { data: { ...data, picks, mismatch: null }, done: true };
    const mismatch = picks.map((p) => data.times[p ?? 0] ?? "");
    return { data: { ...data, picks: picks.map(() => null), mismatch, tries: data.tries + 1 }, done: false };
  },
  view(data, role, people) {
    const others = people.filter((_p, i) => i !== role).map(fullName);
    const mine = freeTimes(data, role);
    return {
      teach: `Find a time to meet ${others.length ? others.join(" and ") : "your colleague"}. Say when you are free, then each pick the one time that suits you all.`,
      diary: data.times.map((time, i) => ({ time, free: data.free[role]?.[i] === true })),
      picked: data.picks[role] ?? null,
      waiting: others.filter((_n, i) => data.picks[i < role ? i : i + 1] === null),
      mismatch: data.mismatch,
      tries: data.tries,
      say: sayFree(mine),
      fact: { f: "free", to: others[0] ?? "", times: mine },
    };
  },
  // A diary is its owner's to tell: no card carries a colleague's. The line that says one is hidden from the others.
  hidden: (data) => data.free.flatMap((_row, owner) => data.free.flatMap((_r, role) => (role === owner ? [] : [{ role, text: sayFree(freeTimes(data, owner)) }]))),
  next(data, _people, task) {
    const role = data.picks.findIndex((p) => p === null);
    return role < 0 ? null : { role, intent: { t: "act", task, action: { a: "pick", field: 0, choice: data.common } } };
  },
};
