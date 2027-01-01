import { NAMES } from "../config.ts";
import { int } from "../rng.ts";
import { fullName } from "../staff.ts";
import { freeName, same, type MiniGame } from "./kit.ts";

export interface DoorCode {
  kind: "door_code";
  room: string;
  code: string;
  tries: number;
}

/** A carry task: role 0 holds a door code in a mail, and role 1 must enter it on a keypad. */
export const doorCode: MiniGame<DoorCode> = {
  kind: "door_code",
  title: "Get through the door",
  pattern: "carry",
  presence: "anywhere",
  surface: "tasks",
  people: () => 2,
  seconds: (tier) => 20 + 5 * tier,
  create({ people, tier, taken_names, rng }) {
    // Two open codes for one room could not be told apart: the same mail subject, the same question.
    const room = freeName(NAMES.rooms, taken_names, rng);
    const code = Array.from({ length: 3 + tier }, () => String(int(rng, 10))).join("");
    const knower = people[0];
    const mails = knower
      ? [{ from: "Facilities", to: knower.address, subject: `Today's code for the ${room}`, body: `The ${room} code today is ${code}.` }]
      : [];
    return { data: { kind: "door_code", room, code, tries: 0 }, mails };
  },
  taken_name: (data) => data.room,
  on(data, ev) {
    if (ev.t !== "act" || ev.role !== 1 || ev.action.a !== "keypad") return same(data);
    return ev.action.code === data.code ? { data, done: true } : { data: { ...data, tries: data.tries + 1 }, done: false };
  },
  view(data, role, people) {
    const [knower, doer] = people;
    if (role === 0) {
      return {
        teach: `${doer ? fullName(doer) : "A colleague"} needs the ${data.room} code. Tell them: it is below, and in your mail.`,
        room: data.room,
        code: data.code,
        say: `the ${data.room} code is ${data.code}.`,
        fact: { f: "code", to: doer ? fullName(doer) : "", room: data.room, code: data.code },
      };
    }
    return {
      teach: `Ask ${knower ? fullName(knower) : "your colleague"} for the ${data.room} code.`,
      room: data.room,
      digits: data.code.length,
      tries: data.tries,
    };
  },
  hidden: (data) => [{ role: 1, text: data.code }],
  next: (data, _people, task) => ({ role: 1, intent: { t: "act", task, action: { a: "keypad", code: data.code } } }),
};
