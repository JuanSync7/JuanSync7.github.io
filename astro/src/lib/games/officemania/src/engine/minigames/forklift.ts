import { CONFIG } from "../config.ts";
import { MOST_LISTED } from "../facts.ts";
import { int, shuffled, type Rng } from "../rng.ts";
import { fullName } from "../staff.ts";
import { same, type MiniGame } from "./kit.ts";

export interface Forklift {
  kind: "forklift";
  /** The stock room is a square of `side` by `side` squares, numbered along each row from the top left. */
  side: number;
  /** The square the forklift is on. */
  at: number;
  /** The loading bay: the square it must reach. */
  bay: number;
  /** Squares with a crate on them. The forklift cannot enter one. */
  crates: number[];
  /** How many squares it has moved, and how many times it was driven at a crate or a wall. */
  moved: number;
  bumps: number;
}

/** How each move changes the column and the row. "U" is towards the top of the spotter's picture. */
const STEP: Record<string, [number, number]> = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };
const WORD: Record<string, string> = { U: "up", D: "down", L: "left", R: "right" };

/** The square a move leads to, or null when a wall or a crate is in the way. */
function stepFrom(side: number, crates: number[], at: number, move: string): number | null {
  const d = STEP[move];
  if (!d) return null;
  const x = (at % side) + d[0];
  const y = Math.floor(at / side) + d[1];
  const to = y * side + x;
  return x < 0 || y < 0 || x >= side || y >= side || crates.includes(to) ? null : to;
}

/** The shortest way from a square to the bay, as moves. Null when there is none. */
export function wayToBay(d: Pick<Forklift, "side" | "crates" | "bay">, from: number): string[] | null {
  const came = new Map<number, { from: number; move: string }>();
  const queue = [from];
  const seen = new Set(queue);
  for (let head = 0; head < queue.length; head++) {
    const at = queue[head] as number;
    if (at === d.bay) {
      const moves: string[] = [];
      for (let cur = at; cur !== from; ) {
        const back = came.get(cur);
        if (!back) return null;
        moves.unshift(back.move);
        cur = back.from;
      }
      return moves;
    }
    for (const move of CONFIG.window.grid_moves) {
      const to = stepFrom(d.side, d.crates, at, move);
      if (to === null || seen.has(to)) continue;
      seen.add(to);
      came.set(to, { from: at, move });
      queue.push(to);
    }
  }
  return null;
}

/** The way as the spotter would call it. The card carries the same way as a fact, for whoever reads the line. */
export function sayWay(moves: string[]): string {
  return `Forklift: ${moves.map((m) => WORD[m] ?? m).join(", ")}.`;
}

/** A stock room with a way through it: the forklift and the bay well apart, and crates that block no square off. */
function stockRoom(tier: number, rng: Rng): Pick<Forklift, "side" | "at" | "bay" | "crates"> {
  const room = CONFIG.window.stock_room;
  const side = room.side[tier - 1] ?? 3;
  const want = room.crates[tier - 1] ?? 0;
  const apart = (a: number, b: number) => Math.abs((a % side) - (b % side)) + Math.abs(Math.floor(a / side) - Math.floor(b / side));
  for (let n = 0; n < room.tries; n++) {
    const squares = shuffled(rng, Array.from({ length: side * side }, (_x, i) => i));
    const at = squares[0] ?? 0;
    const bay = squares.slice(1).find((s) => apart(at, s) >= side - 1);
    if (bay === undefined) continue;
    const crates = squares.filter((s) => s !== at && s !== bay).slice(0, want);
    const free = Array.from({ length: side * side }, (_x, i) => i).filter((s) => !crates.includes(s));
    // Every free square must reach the bay, so no wrong move can strand the forklift, and the way is short enough to say.
    const ways = free.map((s) => wayToBay({ side, crates, bay }, s));
    if (ways.every((w) => w !== null) && (wayToBay({ side, crates, bay }, at)?.length ?? 0) <= MOST_LISTED) return { side, at, bay, crates };
  }
  // No room with crates came up in the tries allowed: an empty one always has a way.
  const at = int(rng, side * side);
  return { side, at, bay: side * side - 1 - at === at ? 0 : side * side - 1 - at, crates: [] };
}

/**
 * Eyes and hands on a floor, not a road: role 0 is the spotter and sees the stock room from above. Role 1
 * drives the forklift one square at a time and sees none of it. The spotter watches every move land, so the
 * way is called as it goes and any way round the crates will do.
 */
export const forklift: MiniGame<Forklift> = {
  kind: "forklift",
  title: "Guide the forklift",
  pattern: "eyes_hands",
  presence: "anywhere",
  surface: "window",
  people: () => 2,
  seconds: (tier) => 25 + 5 * tier,
  create: ({ tier, rng }) => ({ data: { kind: "forklift", ...stockRoom(tier, rng), moved: 0, bumps: 0 } }),
  on(data, ev) {
    if (ev.t !== "act" || ev.role !== 1 || ev.action.a !== "drive" || !CONFIG.window.grid_moves.includes(ev.action.move)) return same(data);
    const to = stepFrom(data.side, data.crates, data.at, ev.action.move);
    if (to === null) return { data: { ...data, bumps: data.bumps + 1 }, done: false };
    return { data: { ...data, at: to, moved: data.moved + 1 }, done: to === data.bay };
  },
  view(data, role, people) {
    const [spotter, driver] = people;
    const progress = { moved: data.moved, bumps: data.bumps };
    if (role === 0) {
      const way = wayToBay(data, data.at) ?? [];
      const to = driver ? fullName(driver) : "";
      return {
        teach: `You see the stock room. Tell ${driver ? fullName(driver) : "your driver"} each move (up, down, left, right, as drawn) to the Bay. Keep off the crates.`,
        side: data.side,
        at: data.at,
        bay: data.bay,
        crates: data.crates,
        say: sayWay(way),
        fact: { f: "way", to, moves: way, moved: data.moved },
        ...progress,
      };
    }
    return {
      teach: `You drive the forklift and cannot see the stock room. Ask ${spotter ? fullName(spotter) : "your spotter"} for each move. A bump into a wall or crate moves nothing.`,
      moves: CONFIG.window.grid_moves,
      ...progress,
    };
  },
  hidden: (data) => [{ role: 1, text: sayWay(wayToBay(data, data.at) ?? []) }],
  next(data, _people, task) {
    const move = wayToBay(data, data.at)?.[0];
    return move === undefined ? null : { role: 1, intent: { t: "act", task, action: { a: "drive", move } } };
  },
};
