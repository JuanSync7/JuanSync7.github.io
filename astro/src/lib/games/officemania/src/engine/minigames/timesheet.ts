import { int } from "../rng.ts";
import { same, type MiniGame } from "./kit.ts";

export interface Timesheet {
  kind: "timesheet";
  /** The hours to enter, day by day, one run of five days per project. */
  hours: number[];
  projects: number;
  /** Days the last submitted sheet had wrong. */
  wrong: number[];
}

/** A chore: copy the week's hours into the sheet. */
export const timesheet: MiniGame<Timesheet> = {
  kind: "timesheet",
  title: "Fill in the timesheet",
  pattern: "chore",
  presence: "anywhere",
  surface: "tasks",
  people: () => 1,
  seconds: (tier) => (tier === 1 ? 15 : 25),
  create({ tier, rng }) {
    const projects = tier === 1 ? 1 : 2;
    const hours = Array.from({ length: 5 * projects }, () => 2 + int(rng, 8));
    return { data: { kind: "timesheet", hours, projects, wrong: [] } };
  },
  on(data, ev) {
    if (ev.t !== "act" || ev.action.a !== "timesheet") return same(data);
    const given = ev.action.hours;
    const wrong = data.hours.flatMap((h, i) => (given[i] === h ? [] : [i]));
    const done = wrong.length === 0 && given.length === data.hours.length;
    return { data: { ...data, wrong }, done };
  },
  view: (data) => ({
    teach: "Copy your hours into the sheet and submit it.",
    hours: data.hours,
    projects: data.projects,
    wrong: data.wrong,
  }),
  hidden: () => [],
  next: (data, _people, task) => ({ role: 0, intent: { t: "act", task, action: { a: "timesheet", hours: data.hours } } }),
};
