import { fullName } from "../staff.ts";
import { same, type MiniGame } from "./kit.ts";

export interface Introduce {
  kind: "introduce";
  /** Each one's own staff number, in role order. */
  numbers: [string, string];
  typed: [boolean, boolean];
  tries: number;
}

/**
 * The first day: two colleagues find each other and each types the other's staff number. A staff number is
 * shown only on its owner's phone, so the only way to get one is to ask.
 */
export const introduce: MiniGame<Introduce> = {
  kind: "introduce",
  title: "Meet a colleague",
  pattern: "same_answer",
  presence: "anywhere",
  surface: "tasks",
  // The dealer never picks it: the game deals it on the first day.
  people: () => 0,
  seconds: () => 30,
  create({ people }) {
    const [a, b] = people;
    return { data: { kind: "introduce", numbers: [String(a?.staff_no ?? ""), String(b?.staff_no ?? "")], typed: [false, false], tries: 0 } };
  },
  on(data, ev) {
    if (ev.t !== "act" || ev.action.a !== "keypad" || (ev.role !== 0 && ev.role !== 1) || data.typed[ev.role]) return same(data);
    if (ev.action.code !== data.numbers[1 - ev.role]) return { data: { ...data, tries: data.tries + 1 }, done: false };
    const typed: [boolean, boolean] = ev.role === 0 ? [true, data.typed[1]] : [data.typed[0], true];
    return { data: { ...data, typed }, done: typed[0] && typed[1] };
  },
  view(data, role, people) {
    const other = people[1 - role];
    const name = other ? fullName(other) : "your colleague";
    return {
      teach: `Your first day. Find ${name}, tell them your staff number and type theirs.`,
      yours: data.numbers[role] ?? "",
      digits: (data.numbers[1 - role] ?? "").length,
      typed: data.typed[role] === true,
      tries: data.tries,
      say: `my staff number is ${data.numbers[role] ?? ""}.`,
      fact: { f: "staff_no", to: other ? fullName(other) : "", number: data.numbers[role] ?? "" },
    };
  },
  hidden: (data) => [
    { role: 0, text: data.numbers[1] },
    { role: 1, text: data.numbers[0] },
  ],
  next(data, _people, task) {
    const role = data.typed[0] ? 1 : 0;
    return data.typed[role] ? null : { role, intent: { t: "act", task, action: { a: "keypad", code: data.numbers[1 - role] } } };
  },
};
