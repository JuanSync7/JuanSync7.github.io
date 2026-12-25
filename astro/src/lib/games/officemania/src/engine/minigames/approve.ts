import { fullName } from "../staff.ts";
import { same, type MiniGame } from "./kit.ts";

export interface Approve {
  kind: "approve";
  /** Whose selfish task left this chore behind. */
  about: string;
}

/** A chore left by a colleague's selfish task: approve their profile change. */
export const approve: MiniGame<Approve> = {
  kind: "approve",
  title: "Approve a profile change",
  pattern: "chore",
  presence: "anywhere",
  surface: "tasks",
  // The dealer never picks it: the game deals it when a selfish task is done.
  people: () => 0,
  seconds: () => 10,
  create: ({ people }) => ({ data: { kind: "approve", about: people[1] ? fullName(people[1]) : "a colleague" } }),
  on(data, ev) {
    return ev.t === "act" && ev.action.a === "approve" ? { data, done: true } : same(data);
  },
  view: (data) => ({ teach: `${data.about} changed their profile. Approve it.`, about: data.about }),
  hidden: () => [],
  next: (_data, _people, task) => ({ role: 0, intent: { t: "act", task, action: { a: "approve" } } }),
};
