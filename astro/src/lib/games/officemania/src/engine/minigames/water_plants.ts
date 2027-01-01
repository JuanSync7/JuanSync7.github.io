import { CONFIG, NAMES } from "../config.ts";
import { shuffled } from "../rng.ts";
import { same, type MiniGame } from "./kit.ts";

export interface WaterPlants {
  kind: "water_plants";
  plants: string[];
  /** How many days each plant has gone without water. No two are the same. */
  days: number[];
  watered: boolean[];
  tries: number;
}

/** The plant to water now: the one left dry longest of those still to do. -1 when all are watered. */
function driest(d: WaterPlants): number {
  let at = -1;
  d.days.forEach((n, i) => {
    if (!d.watered[i] && (at < 0 || n > (d.days[at] ?? 0))) at = i;
  });
  return at;
}

/** A chore: water the office plants, the driest first. It is a question of order, not of copying. */
export const waterPlants: MiniGame<WaterPlants> = {
  kind: "water_plants",
  title: "Water the plants",
  pattern: "chore",
  presence: "anywhere",
  surface: "tasks",
  people: () => 1,
  seconds: (tier) => 8 + 4 * tier,
  create({ tier, rng }) {
    const plants = shuffled(rng, NAMES.plants).slice(0, 2 + tier);
    const days = shuffled(rng, Array.from({ length: CONFIG.plants.most_days }, (_x, i) => i + 1)).slice(0, plants.length);
    return { data: { kind: "water_plants", plants, days, watered: plants.map(() => false), tries: 0 } };
  },
  on(data, ev) {
    if (ev.t !== "act" || ev.action.a !== "pick" || ev.action.field !== 0) return same(data);
    const plant = ev.action.choice;
    if (data.watered[plant] !== false) return same(data);
    if (plant !== driest(data)) return { data: { ...data, tries: data.tries + 1 }, done: false };
    const watered = data.watered.map((w, i) => w || i === plant);
    return { data: { ...data, watered }, done: watered.every(Boolean) };
  },
  view: (data) => ({
    teach: "Water the plants, the driest first. Each one says how many days it has been dry.",
    plants: data.plants.map((name, i) => ({ name, days: data.days[i] ?? 0, watered: data.watered[i] === true })),
    tries: data.tries,
  }),
  hidden: () => [],
  next(data, _people, task) {
    const plant = driest(data);
    return plant < 0 ? null : { role: 0, intent: { t: "act", task, action: { a: "pick", field: 0, choice: plant } } };
  },
};
