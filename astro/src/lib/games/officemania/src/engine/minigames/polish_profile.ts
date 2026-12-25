import { CONFIG, NAMES } from "../config.ts";
import { same, type MiniGame } from "./kit.ts";

export interface PolishProfile {
  kind: "polish_profile";
  /** The choice made for each field, null until made. */
  picks: (number | null)[];
  /** When the last pick was made. The next one counts only after the carousel has turned. */
  last_at: number;
}

const CHOICES = 4;

/** A selfish task: fill the profile's fields from a slow carousel. It cannot be hurried. */
export const polishProfile: MiniGame<PolishProfile> = {
  kind: "polish_profile",
  title: "Polish your profile",
  pattern: "selfish",
  presence: "anywhere",
  surface: "tasks",
  people: () => 1,
  seconds: (tier) => CONFIG.selfish.dwell_seconds * (3 + tier),
  create: ({ tier, now }) => ({
    data: { kind: "polish_profile", picks: Array.from({ length: 3 + tier }, () => null), last_at: now },
  }),
  on(data, ev, { now }) {
    if (ev.t !== "act" || ev.action.a !== "pick") return same(data);
    const { field, choice } = ev.action;
    const open = data.picks[field] === null && Number.isInteger(choice) && choice >= 0 && choice < CHOICES;
    if (!open || now - data.last_at < CONFIG.selfish.dwell_seconds * 1000) return same(data);
    const picks = data.picks.map((p, i) => (i === field ? choice : p));
    return { data: { ...data, picks, last_at: now }, done: picks.every((p) => p !== null) };
  },
  view: (data) => ({
    teach: "Polish your profile. It pays only you.",
    fields: data.picks.map((p, i) => ({ name: NAMES.profile_fields[i] ?? `field ${i + 1}`, picked: p })),
    choices: CHOICES,
    ready_at: data.last_at + CONFIG.selfish.dwell_seconds * 1000,
  }),
  hidden: () => [],
  next(data, _people, task) {
    const field = data.picks.findIndex((p) => p === null);
    return field < 0 ? null : { role: 0, intent: { t: "act", task, action: { a: "pick", field, choice: 0 } } };
  },
};
