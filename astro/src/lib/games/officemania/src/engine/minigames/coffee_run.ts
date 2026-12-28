import { CONFIG } from "../config.ts";
import { pick } from "../rng.ts";
import { fullName } from "../staff.ts";
import { same, type MiniGame } from "./kit.ts";

export interface CoffeeRun {
  kind: "coffee_run";
  /** The road to the cafe, one move a junction. */
  route: string[];
  /** How many junctions the car has passed. */
  at: number;
  crashes: number;
}

/** The route as the passenger would call it. The card carries the same route as a fact, for whoever reads the line. */
export function sayRoute(route: string[]): string {
  return `Route: ${route.join(" ")}`;
}

/**
 * Eyes and hands, in steps: role 0 is the passenger and sees the road. Role 1 is the driver, with the
 * wheel and no view. A wrong turn is a crash that puts the car back one junction. This is the turn-by-turn
 * form; a form steered live waits until the delay through the room server has been measured.
 */
export const coffeeRun: MiniGame<CoffeeRun> = {
  kind: "coffee_run",
  title: "Drive to the coffee shop",
  pattern: "eyes_hands",
  presence: "anywhere",
  surface: "window",
  people: () => 2,
  seconds: (tier) => 30 + 5 * tier,
  create: ({ tier, rng }) => ({
    data: { kind: "coffee_run", route: Array.from({ length: 4 + 2 * tier }, () => pick(rng, CONFIG.window.route_moves)), at: 0, crashes: 0 },
  }),
  on(data, ev) {
    if (ev.t !== "act" || ev.role !== 1 || ev.action.a !== "drive") return same(data);
    if (ev.action.move !== data.route[data.at]) return { data: { ...data, at: Math.max(0, data.at - 1), crashes: data.crashes + 1 }, done: false };
    const at = data.at + 1;
    return { data: { ...data, at }, done: at === data.route.length };
  },
  view(data, role, people) {
    const [passenger, driver] = people;
    const progress = { at: data.at, length: data.route.length, crashes: data.crashes };
    if (role === 0) {
      return {
        teach: `You can see the road. Call the turns to ${driver ? fullName(driver) : "your driver"}.`,
        route: data.route,
        say: sayRoute(data.route),
        fact: { f: "route", to: driver ? fullName(driver) : "", route: data.route },
        ...progress,
      };
    }
    return {
      teach: `You have the wheel and no view. ${passenger ? fullName(passenger) : "Your passenger"} calls the turns.`,
      moves: CONFIG.window.route_moves,
      ...progress,
    };
  },
  hidden: (data) => [{ role: 1, text: sayRoute(data.route) }],
  next(data, _people, task) {
    const move = data.route[data.at];
    return move === undefined ? null : { role: 1, intent: { t: "act", task, action: { a: "drive", move } } };
  },
};
