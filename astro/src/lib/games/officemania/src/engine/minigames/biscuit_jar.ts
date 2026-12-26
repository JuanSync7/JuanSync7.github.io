import { CONFIG } from "../config.ts";
import { int } from "../rng.ts";
import { fullName } from "../staff.ts";
import { same, type MiniGame } from "./kit.ts";

export interface BiscuitJar {
  kind: "biscuit_jar";
  /** Where the tin stands for each pour, decided when the task is dealt. */
  tin: number[];
  /** How many pours have been made. `tin[pours]` is where the tin stands now. */
  pours: number;
  jar: number;
  caught: number;
  need: number;
  spilled: number;
}

/**
 * Halves: role 0 holds the biscuit tin and sees which lane it is over. Role 1 holds the jar and moves it,
 * and cannot see the tin. Side by side the two screens line up. Apart, the pourer has to call the lane.
 */
export const biscuitJar: MiniGame<BiscuitJar> = {
  kind: "biscuit_jar",
  title: "Catch the biscuits",
  pattern: "halves",
  presence: "together",
  surface: "window",
  people: () => 2,
  seconds: (tier) => 20 + 5 * tier,
  create({ tier, rng }) {
    const lanes = CONFIG.window.jar_lanes;
    const need = 2 + tier;
    // Enough stands for every catch and plenty of spills. The tin never stays where it was.
    const tin: number[] = [];
    for (let i = 0; i < need * 8; i++) {
      const last = tin[tin.length - 1];
      let lane = int(rng, lanes);
      if (lane === last) lane = (lane + 1) % lanes;
      tin.push(lane);
    }
    const first = tin[0] ?? 0;
    return { data: { kind: "biscuit_jar", tin, pours: 0, jar: (first + 1 + int(rng, lanes - 1)) % lanes, caught: 0, need, spilled: 0 } };
  },
  on(data, ev) {
    if (ev.t !== "act") return same(data);
    const a = ev.action;
    if (ev.role === 1 && a.a === "jar") {
      // A lane is one of the lanes: a whole number from 0. The parser holds a phone to that, and so does the jar.
      return Number.isInteger(a.lane) && a.lane >= 0 && a.lane < CONFIG.window.jar_lanes && a.lane !== data.jar ? { data: { ...data, jar: a.lane }, done: false } : same(data);
    }
    if (ev.role === 0 && a.a === "pour") {
      const lane = data.tin[data.pours % data.tin.length];
      const hit = lane === data.jar;
      const caught = data.caught + (hit ? 1 : 0);
      return { data: { ...data, pours: data.pours + 1, caught, spilled: data.spilled + (hit ? 0 : 1) }, done: caught >= data.need };
    }
    return same(data);
  },
  view(data, role, people) {
    const [pourer, catcher] = people;
    const lane = data.tin[data.pours % data.tin.length] ?? 0;
    const progress = { caught: data.caught, need: data.need, spilled: data.spilled, lanes: CONFIG.window.jar_lanes };
    if (role === 0) {
      return {
        teach: `Pour the biscuits. ${catcher ? fullName(catcher) : "Your colleague"} holds the jar and cannot see your tin.`,
        tin: lane,
        say: `jar to lane ${lane + 1}.`,
        fact: { f: "lane", to: catcher ? fullName(catcher) : "", lane },
        ...progress,
      };
    }
    return {
      teach: `Hold the jar under the tin. ${pourer ? fullName(pourer) : "Your colleague"} can see where it is.`,
      jar: data.jar,
      ...progress,
    };
  },
  // The catcher is never shown where the tin is. Its lane is one digit, so the test reads the field, not the text.
  hidden: () => [],
  next(data, _people, task) {
    const lane = data.tin[data.pours % data.tin.length] ?? 0;
    if (data.jar !== lane) return { role: 1, intent: { t: "act", task, action: { a: "jar", lane } } };
    return { role: 0, intent: { t: "act", task, action: { a: "pour" } } };
  },
};
