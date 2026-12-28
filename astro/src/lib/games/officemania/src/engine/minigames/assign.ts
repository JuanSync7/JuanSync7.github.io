import { CONFIG, NAMES } from "../config.ts";
import { int, shuffled } from "../rng.ts";
import { fullName } from "../staff.ts";
import type { Pattern } from "../types.ts";
import { same, type MiniGame } from "./kit.ts";

/**
 * Three knower-and-doer games with one shape: role 0 holds a plan that gives every item a number, and
 * role 1 has the controls and no plan. For the coffee order the number is how many cups of each drink.
 * For the cabinet it is a folder's drawer, and for the monitor a cable's port.
 */
export interface Assign<K extends string> {
  kind: K;
  items: string[];
  /** The number each item must get. */
  plan: number[];
  /** What the doer has set so far. Null is not yet placed. */
  got: (number | null)[];
  /** How many drawers or ports there are, or the most cups of one drink. */
  slots: number;
  tries: number;
}

interface Spec<K extends string> {
  kind: K;
  title: string;
  pattern: Pattern;
  presence: "anywhere" | "together";
  /** The items to choose from. Null takes the names of the room's own staff. */
  names: readonly string[] | null;
  /** The word before the plan when it is said aloud, e.g. "Order". */
  label: string;
  /** How an item and its number are joined when said aloud: "x" for a count, ">" for a place. */
  join: string;
  seconds: number;
  /** Cups are served as one tray. Folders and cables are placed one at a time. */
  tray: boolean;
  knower: (doer: string) => string;
  doer: (knower: string) => string;
}

/** The plan as a person would read it out. The card carries the same plan as a fact, for whoever reads the line. */
export function sayPlan(label: string, join: string, items: string[], plan: number[]): string {
  return `${label}: ${items.flatMap((item, i) => (plan[i] ? `${item}${join}${plan[i]}` : [])).join(", ")}`;
}

function assign<K extends string>(spec: Spec<K>): MiniGame<Assign<K>> {
  const say = (d: Assign<K>) => sayPlan(spec.label, spec.join, d.items, d.plan);
  return {
    kind: spec.kind,
    title: spec.title,
    pattern: spec.pattern,
    presence: spec.presence,
    surface: "window",
    people: () => 2,
    seconds: (tier) => spec.seconds + 5 * (tier - 1),
    create({ tier, rng, staff }) {
      const items = shuffled(rng, spec.names ?? staff.map(fullName)).slice(0, 2 + tier);
      const slots = spec.tray ? CONFIG.window.max_cups : 2 + tier;
      // A tray always has at least one cup of its first drink, so an order is never empty.
      // On a chart every name has a box of its own. A drawer or a port can take more than one item.
      const boxes = shuffled(rng, items.map((_item, i) => i + 1));
      const plan = items.map((_item, i) =>
        spec.names === null ? (boxes[i] ?? 1) : spec.tray ? (i === 0 ? 1 : 0) + int(rng, slots) : 1 + int(rng, slots),
      );
      return { data: { kind: spec.kind, items, plan, got: items.map(() => null), slots, tries: 0 } };
    },
    on(data, ev) {
      if (ev.t !== "act" || ev.role !== 1) return same(data);
      const a = ev.action;
      if (spec.tray && a.a === "serve") {
        const right = a.counts.length === data.plan.length && data.plan.every((n, i) => a.counts[i] === n);
        return right ? { data: { ...data, got: [...data.plan] }, done: true } : { data: { ...data, tries: data.tries + 1 }, done: false };
      }
      if (!spec.tray && a.a === "place") {
        if (data.plan[a.item] === undefined || data.got[a.item] !== null) return same(data);
        // A folder in the wrong drawer jumps back out.
        if (data.plan[a.item] !== a.slot) return { data: { ...data, tries: data.tries + 1 }, done: false };
        const got = data.got.map((g, i) => (i === a.item ? a.slot : g));
        return { data: { ...data, got }, done: got.every((g) => g !== null) };
      }
      return same(data);
    },
    view(data, role, people) {
      const [knower, doer] = people;
      if (role === 0) {
        return {
          teach: spec.knower(doer ? fullName(doer) : "your colleague"),
          items: data.items,
          plan: data.plan,
          slots: data.slots,
          say: say(data),
          fact: { f: "plan", to: doer ? fullName(doer) : "", items: data.items, plan: data.plan },
          placed: data.got.filter((g) => g !== null).length,
        };
      }
      return {
        teach: spec.doer(knower ? fullName(knower) : "your colleague"),
        items: data.items,
        got: data.got,
        slots: data.slots,
        tray: spec.tray,
        tries: data.tries,
      };
    },
    hidden: (data) => [{ role: 1, text: say(data) }],
    next(data, _people, task) {
      if (spec.tray) return { role: 1, intent: { t: "act", task, action: { a: "serve", counts: data.plan } } };
      const item = data.got.findIndex((g) => g === null);
      const slot = data.plan[item];
      return slot === undefined ? null : { role: 1, intent: { t: "act", task, action: { a: "place", item, slot } } };
    },
  };
}

export type CoffeeOrder = Assign<"coffee_order">;
export type Filing = Assign<"filing">;
export type Wires = Assign<"wires">;
export type OrgChart = Assign<"org_chart">;

export const coffeeOrder = assign<"coffee_order">({
  kind: "coffee_order",
  title: "Take the coffee order",
  pattern: "knower_doer",
  presence: "anywhere",
  names: NAMES.drinks,
  label: "Order",
  join: " x",
  seconds: 30,
  tray: true,
  knower: (doer) => `You hold the coffee order. Tell ${doer} what to make.`,
  doer: (knower) => `Work the coffee machine. ${knower} has the order.`,
});

export const filing = assign<"filing">({
  kind: "filing",
  title: "File the folders",
  pattern: "knower_doer",
  presence: "anywhere",
  names: NAMES.folders,
  label: "Filing",
  join: " > drawer ",
  seconds: 35,
  tray: false,
  knower: (doer) => `You hold the filing plan. Tell ${doer} which drawer each folder goes in.`,
  doer: (knower) => `File the folders. ${knower} has the plan.`,
});

export const wires = assign<"wires">({
  kind: "wires",
  title: "Plug in the monitor",
  pattern: "knower_doer",
  presence: "anywhere",
  names: NAMES.cables,
  label: "Wiring",
  join: " > port ",
  seconds: 35,
  tray: false,
  knower: (doer) => `You hold the wiring diagram. Tell ${doer} which port each cable goes in.`,
  doer: (knower) => `Plug in the monitor. ${knower} has the diagram.`,
});


/** Halves: one phone has the chart's lines, the other its empty boxes and the names. */
export const orgChart = assign<"org_chart">({
  kind: "org_chart",
  title: "Fill in the org chart",
  pattern: "halves",
  presence: "together",
  names: null,
  label: "Chart",
  join: " > box ",
  seconds: 30,
  tray: false,
  knower: (doer) => `You have the torn chart's lines. Tell ${doer} which box each name goes in.`,
  doer: (knower) => `Put each name in its box. ${knower} has the half with the lines.`,
});
