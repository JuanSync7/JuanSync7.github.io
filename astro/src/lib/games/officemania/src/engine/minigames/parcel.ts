import { CONFIG, NAMES } from "../config.ts";
import { int } from "../rng.ts";
import { fullName } from "../staff.ts";
import { chainPeople, freeName, same, type MiniGame } from "./kit.ts";

export interface Parcel {
  kind: "parcel";
  /** What is in the parcel. No two open parcels hold the same thing, so a code said aloud is for one parcel only. */
  item: string;
  /** The hand-over code of each leg: `codes[0]` takes the parcel from role 0 to role 1, and so on. */
  codes: string[];
  /** 0 until the post room has booked the parcel out. After that the parcel is with role `step - 1`, and role `step` takes it next. */
  step: number;
  tries: number;
}

/** The hand-over code as its holder would say it. The card carries the same code as a fact, for whoever reads the line. */
export function sayHandover(item: string, code: string): string {
  return `the hand-over code for the ${item} is ${code}.`;
}

/**
 * A chain that has to be talked along: role 0 books a parcel out of the post room, and each colleague after
 * takes it by typing a hand-over code that only whoever holds the parcel can see. Every leg has a code of its
 * own, so a code overheard once is of no use later. The last role is the desk the parcel is for.
 */
export const parcel: MiniGame<Parcel> = {
  kind: "parcel",
  title: "Deliver a parcel",
  pattern: "chain",
  presence: "anywhere",
  surface: "tasks",
  people: chainPeople,
  seconds: (_tier, people) => CONFIG.parcel.step_seconds * people,
  create({ people, taken_names, rng }) {
    const code = () => Array.from({ length: CONFIG.parcel.code_digits }, () => String(int(rng, 10))).join("");
    return { data: { kind: "parcel", item: freeName(NAMES.parcels, taken_names, rng), codes: people.slice(1).map(code), step: 0, tries: 0 } };
  },
  taken_name: (data) => data.item,
  on(data, ev) {
    if (ev.t !== "act" || ev.role !== data.step) return same(data);
    if (data.step === 0) return ev.action.a === "sign" ? { data: { ...data, step: 1 }, done: false } : same(data);
    if (ev.action.a !== "keypad") return same(data);
    if (ev.action.code !== data.codes[data.step - 1]) return { data: { ...data, tries: data.tries + 1 }, done: false };
    const step = data.step + 1;
    return { data: { ...data, step }, done: step > data.codes.length };
  },
  view(data, role, people) {
    const name = (i: number) => {
      const p = people[i];
      return p ? fullName(p) : "a colleague";
    };
    const last = data.codes.length;
    const holder = Math.max(0, data.step - 1);
    /** What the parcel is, everyone it passes through in order, who has it now, and whose step is next: the same on every card of the chain. */
    const where = { item: data.item, chain: people.map(fullName), step: data.step, with: name(holder), for: name(last), turn: role === data.step, holding: data.step > 0 && role === holder };
    const whose = role === last ? "you" : name(last);
    if (data.step === 0) {
      if (role === 0) return { teach: `The ${data.item} for ${whose} is in the post room. Book it out. You then get a hand-over code to tell ${name(1)}.`, ...where };
      return { teach: `The ${data.item} for ${whose} is in the post room. Wait: ${name(role - 1)} brings it, with a code for you to type.`, ...where };
    }
    if (role === holder) {
      const code = data.codes[holder] ?? "";
      const fact = { f: "handover", to: name(role + 1), parcel: data.item, code } as const;
      return { teach: `You have the ${data.item} for ${whose}. Tell ${name(role + 1)} the hand-over code.`, code, say: sayHandover(data.item, code), fact, ...where };
    }
    if (role === data.step) {
      return { teach: `${name(holder)} has the ${data.item} for ${whose}. Ask for the hand-over code and type it.`, digits: (data.codes[holder] ?? "").length, tries: data.tries, ...where };
    }
    if (role < holder) return { teach: `You passed the ${data.item} on. It is with ${name(holder)} now.`, ...where };
    return { teach: `The ${data.item} for ${whose} is with ${name(holder)}. Wait: ${name(role - 1)} brings it, with a code for you to type.`, ...where };
  },
  // Only whoever holds the parcel is shown its code. A code is three digits, which can turn up in a count by
  // chance, so what is hidden is the sentence that says it. The engine test reads the field as well.
  hidden(data) {
    const code = data.codes[data.step - 1];
    if (code === undefined) return [];
    return [...data.codes.keys(), data.codes.length].filter((role) => role !== data.step - 1).map((role) => ({ role, text: sayHandover(data.item, code) }));
  },
  next(data, _people, task) {
    if (data.step === 0) return { role: 0, intent: { t: "act", task, action: { a: "sign" } } };
    const code = data.codes[data.step - 1];
    return code === undefined ? null : { role: data.step, intent: { t: "act", task, action: { a: "keypad", code } } };
  },
};
