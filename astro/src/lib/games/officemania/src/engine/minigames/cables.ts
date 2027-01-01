import { NAMES } from "../config.ts";
import { shuffled } from "../rng.ts";
import { fullName } from "../staff.ts";
import { sayPlan } from "./assign.ts";
import { same, type MiniGame } from "./kit.ts";

export interface Cables {
  kind: "cables";
  /** What each cable comes from, in the order the first phone lists them. */
  devices: string[];
  /** The row each device's cable leaves the first phone at, counted from 1. No two share a row. */
  rows: number[];
  /** The port the cable entering the second phone at each row ends in: `ends[row - 1]`, counted from 1. */
  ends: number[];
  /** The port each device has been plugged into, null until it is. */
  got: (number | null)[];
  tries: number;
}

/** Where each cable leaves the first phone, as its holder would say it. The card carries the same as a fact. */
const sayRows = (d: Cables): string => sayPlan("Cables", " > row ", d.devices, d.rows);

/** The port a device's cable ends in: its row on the first phone, followed on the second. */
const portOf = (d: Cables, device: number): number | undefined => d.ends[(d.rows[device] ?? 0) - 1];

/**
 * Halves where each phone holds half of every answer. The cables run off the first phone's edge and on to
 * the second: role 0 sees which row each device's cable leaves at, role 1 sees which port each row ends in and
 * does the plugging. Side by side the two pictures join up. Apart, the rows have to be said.
 */
export const cables: MiniGame<Cables> = {
  kind: "cables",
  title: "Trace the cables",
  pattern: "halves",
  presence: "together",
  surface: "window",
  people: () => 2,
  seconds: (tier) => 25 + 5 * tier,
  create({ tier, rng }) {
    const devices = shuffled(rng, NAMES.devices).slice(0, 2 + tier);
    const numbers = devices.map((_d, i) => i + 1);
    // A half whose cables all run straight across asks nothing of its holder, so a shuffle that left every number in its place is turned by one.
    const mixed = (): number[] => {
      const s = shuffled(rng, numbers);
      return s.every((n, i) => n === i + 1) ? [...s.slice(1), ...s.slice(0, 1)] : s;
    };
    return { data: { kind: "cables", devices, rows: mixed(), ends: mixed(), got: devices.map(() => null), tries: 0 } };
  },
  on(data, ev) {
    if (ev.t !== "act" || ev.role !== 1 || ev.action.a !== "place") return same(data);
    const { item, slot } = ev.action;
    const port = portOf(data, item);
    if (port === undefined || data.got[item] !== null) return same(data);
    if (port !== slot) return { data: { ...data, tries: data.tries + 1 }, done: false };
    const got = data.got.map((g, i) => (i === item ? slot : g));
    return { data: { ...data, got }, done: got.every((g) => g !== null) };
  },
  view(data, role, people) {
    const [first, second] = people;
    if (role === 0) {
      return {
        teach: `Your half shows where each cable leaves. Tell ${second ? fullName(second) : "your colleague"} the row of each one.`,
        devices: data.devices,
        rows: data.rows,
        say: sayRows(data),
        fact: { f: "plan", to: second ? fullName(second) : "", items: data.devices, plan: data.rows },
        placed: data.got.filter((g) => g !== null).length,
      };
    }
    return {
      teach: `Your half shows the ports. Ask ${first ? fullName(first) : "your colleague"} for each cable's row, follow it, and plug it in.`,
      devices: data.devices,
      ends: data.ends,
      got: data.got,
      slots: data.devices.length,
      tries: data.tries,
    };
  },
  hidden: (data) => [{ role: 1, text: sayRows(data) }],
  next(data, _people, task) {
    const item = data.got.findIndex((g) => g === null);
    const slot = portOf(data, item);
    return slot === undefined ? null : { role: 1, intent: { t: "act", task, action: { a: "place", item, slot } } };
  },
};
