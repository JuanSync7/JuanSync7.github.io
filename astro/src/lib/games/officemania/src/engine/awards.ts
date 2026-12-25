import type { Game } from "./game.ts";
import { fullName } from "./staff.ts";
import type { SeatId } from "./types.ts";

export interface Award {
  title: string;
  /** Everyone level at the top: a tie is shared, never broken by desk order. */
  names: string[];
  /** What was counted, in words, with the count. */
  why: string;
}

/** The seats with the highest count above zero. */
function top(counts: Record<string, number>): { keys: string[]; n: number } {
  const n = Math.max(0, ...Object.values(counts));
  return { keys: n > 0 ? Object.keys(counts).filter((k) => counts[k] === n) : [], n };
}

/** "1 chore", "4 chores". */
function count(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

/**
 * The year's awards, read from what was finished. None of them is credit, so they are given in a game
 * that folded and in an icebreaker too. An award nobody earned is left out.
 */
export function awards(g: Game): Award[] {
  if (g.phase !== "ended") return [];
  const name = (seat: SeatId) => {
    const p = g.people.find((x) => x.seat === seat);
    return p ? fullName(p) : "";
  };
  const of = (key: "shared" | "chore" | "timed") => Object.fromEntries(Object.entries(g.tally).map(([s, t]) => [s, t[key] ?? 0]));
  const out: Award[] = [];
  const give = (title: string, counts: Record<string, number>, words: (n: number) => string) => {
    const t = top(counts);
    if (t.keys.length > 0) out.push({ title, names: t.keys.map(name).sort(), why: words(t.n) });
  };
  give("Team player", of("shared"), (n) => `${count(n, "task")} finished with colleagues`);
  const pair = top(g.together);
  // A pair award is for one pair. When several pairs are level it says nothing about anyone, so it is left out.
  if (pair.keys.length === 1) {
    const [a, b] = (pair.keys[0] as string).split("|") as [SeatId, SeatId];
    out.push({ title: "Thick as thieves", names: [name(a), name(b)].sort(), why: `${count(pair.n, "task")} finished together` });
  }
  give("Beat the clock", of("timed"), (n) => `${count(n, "timed task")} finished in time`);
  give("Keeps the office running", of("chore"), (n) => `${count(n, "chore")} done`);
  give("Out for themselves", g.selfish_done, (n) => count(n, "selfish task"));
  return out;
}
