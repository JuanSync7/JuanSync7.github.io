import { CONFIG } from "../config.ts";
import { same, type MiniGame } from "./kit.ts";

/** What the printer says, by the control that clears it. The card names the entry it shows as `state`. */
export const PRINTER: Record<string, string> = {
  pull_jam: "Paper jam",
  swap_toner: "Toner empty",
  load_paper: "Out of paper",
  close_tray: "Tray open",
  print: "Ready",
};

const LABELS: Record<string, string> = {
  pull_jam: "Pull out the jam",
  swap_toner: "Swap the toner",
  load_paper: "Load paper",
  close_tray: "Close the tray",
  print: "Print",
};

export interface Printer {
  kind: "printer";
  /** The controls to press, in order. The last is always Print. */
  steps: string[];
  at: number;
  tries: number;
}

/** A chore: read what the printer says, clear it, and print the page. */
export const printer: MiniGame<Printer> = {
  kind: "printer",
  title: "Fix the printer",
  pattern: "chore",
  presence: "anywhere",
  surface: "window",
  people: () => 1,
  seconds: (tier) => 10 + 5 * tier,
  create: ({ tier, rng }) => {
    const faults = [...(tier >= 2 ? ["pull_jam"] : []), ...(tier >= 3 ? ["swap_toner"] : [])];
    // A jam and an empty toner come up in either order.
    if (faults.length === 2 && rng() < 0.5) faults.reverse();
    return { data: { kind: "printer", steps: [...faults, "load_paper", "close_tray", "print"], at: 0, tries: 0 } };
  },
  on(data, ev) {
    if (ev.t !== "act" || ev.action.a !== "press") return same(data);
    if (ev.action.key !== data.steps[data.at]) return { data: { ...data, tries: data.tries + 1 }, done: false };
    const at = data.at + 1;
    return { data: { ...data, at }, done: at === data.steps.length };
  },
  view: (data) => ({
    teach: "The printer has stopped. Read what it says, clear it, and print the page.",
    message: PRINTER[data.steps[data.at] ?? "print"] ?? "",
    /** Which entry of `PRINTER` the screen shows: the message as data, for a reader that does not read words. */
    state: data.steps[data.at] ?? "print",
    controls: CONFIG.window.press_keys.map((key) => ({ key, label: LABELS[key] ?? key })),
    tries: data.tries,
  }),
  hidden: () => [],
  next(data, _people, task) {
    const key = data.steps[data.at];
    return key === undefined ? null : { role: 0, intent: { t: "act", task, action: { a: "press", key } } };
  },
};
