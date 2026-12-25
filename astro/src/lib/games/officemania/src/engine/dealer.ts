import { CONFIG } from "./config.ts";
import { pairKey, person, trayOf, type Game, type Task } from "./game.ts";
import { bound, createData, GAMES, KINDS, type Kind } from "./minigames/index.ts";
import type { SystemMail } from "./minigames/kit.ts";
import { pick, shuffled, weighted, type Rng } from "./rng.ts";
import type { Person, SeatId, Tier } from "./types.ts";
import { quartersOf, taskCredit, taskValue, tiersOf, timedShare } from "./value.ts";

export interface Dealt {
  task: Omit<Task, "id" | "opened_at">;
  mails: SystemMail[];
}

function connected(g: Game): Person[] {
  return g.people.filter((p) => p.connected);
}

function hasWindow(g: Game, seat: SeatId): boolean {
  return trayOf(g, seat).some((t) => t.surface === "window");
}

/** Colleagues with room in their tray, the ones this seat has worked with least first. */
function partnersFor(g: Game, seat: SeatId, window: boolean, rng: Rng): Person[] {
  const free = connected(g).filter(
    // A colleague can be brought into one task more than a full tray. Without that room, a seat whose
    // colleagues are all full can only be dealt work done alone, and trays fill with timesheets.
    (p) => p.seat !== seat && trayOf(g, p.seat).length < CONFIG.tray_size + CONFIG.tray_guest_extra && !(window && hasWindow(g, p.seat)),
  );
  // A colleague already worked with much more than the least-met one is passed over, even when free.
  // Without this limit two people who keep finishing together are dealt to each other again and again.
  const worked = (p: Person) => g.worked[pairKey(seat, p.seat)] ?? 0;
  const least = Math.min(...connected(g).filter((p) => p.seat !== seat).map(worked));
  const fair = free.filter((p) => worked(p) - least <= CONFIG.pair_lead_limit);
  // Shuffled first, so colleagues worked with equally often are taken in a random order.
  return shuffled(rng, fair).sort((a, b) => (g.worked[pairKey(seat, a.seat)] ?? 0) - (g.worked[pairKey(seat, b.seat)] ?? 0));
}

/** The kinds this seat may be dealt now at this tier, each with its weight. */
function candidates(g: Game, seat: SeatId, tier: Tier): [Kind, number][] {
  const q = g.quarter;
  if (!q) return [];
  const s = g.settings;
  const quiet = g.clock - q.started_at < CONFIG.selfish.quiet_seconds * 1000;
  const selfishHeld = trayOf(g, seat).filter((t) => t.pattern === "selfish").length;
  const staff = connected(g).length;
  const allowed = KINDS.filter((kind) => {
    const game = GAMES[kind];
    // A kind that asks for nobody is never dealt in a quarter (the first-day introduction, the chore a
    // selfish task leaves). Left in, it would take a share of its pattern's weight and deal nothing for it.
    if (game.people(tier, staff) < 1) return false;
    if (!s.patterns.includes(game.pattern)) return false;
    if (game.presence === "together" && s.place === "online") return false;
    if (game.surface === "window" && hasWindow(g, seat)) return false;
    if (game.pattern === "selfish") {
      if (!s.selfish || s.icebreaker || quiet || selfishHeld >= CONFIG.selfish.max_in_tray) return false;
    }
    return true;
  });
  // A pattern's weight is shared among its kinds, so adding a mini-game does not make its pattern commoner.
  return allowed.map((kind) => {
    const pattern = GAMES[kind].pattern;
    const siblings = allowed.filter((k) => GAMES[k].pattern === pattern).length;
    const weight = s.icebreaker && pattern === "same_answer" ? CONFIG.icebreaker.same_answer_weight : CONFIG.pattern_weight[pattern];
    return [kind, weight / siblings];
  });
}

/** Every group's name, and every name an open task is about to give one. */
function groupNames(g: Game): string[] {
  const asked = g.tasks.map((t) => bound(t.data).taken_name()).filter((n) => n !== null);
  return [...g.groups.map((x) => x.name), ...asked];
}

function build(g: Game, kind: Kind, tier: Tier, seats: Person[], timed: boolean, rng: Rng): Dealt {
  const game = GAMES[kind];
  const seconds = game.seconds(tier, seats.length);
  const worth = { pattern: game.pattern, presence: game.presence, people: seats.length, seconds, timed };
  const made = createData(kind, { people: seats, staff: g.people, tier, topics: g.settings.topics, taken_names: groupNames(g), now: g.clock, rng });
  return {
    task: {
      kind,
      pattern: game.pattern,
      presence: game.presence,
      surface: game.surface,
      tier,
      seats: seats.map((p) => p.seat),
      seconds,
      value: taskValue(worth),
      credit: taskCredit(worth),
      deadline: timed ? g.clock + seconds * CONFIG.timed.clock_factor * 1000 : null,
      data: made.data,
    },
    mails: made.mails ?? [],
  };
}

/** Deals one task into a seat's tray, or null when nothing fits. */
export function deal(g: Game, seat: SeatId, rng: Rng): Dealt | null {
  const me = person(g, seat);
  const q = g.quarter;
  if (!me || !q) return null;
  const quarters = quartersOf(g.settings.length).quarters;
  const tier = pick(rng, tiersOf(q.index, quarters)) as Tier;
  let pool = candidates(g, seat, tier);
  while (pool.length > 0) {
    const kind = weighted(rng, pool);
    if (kind === null) return null;
    pool = pool.filter(([k]) => k !== kind);
    const game = GAMES[kind];
    const need = game.people(tier, connected(g).length);
    if (need < 1) continue;
    const partners = partnersFor(g, seat, game.surface === "window", rng).slice(0, need - 1);
    if (partners.length < need - 1) continue;
    // The first role goes to whoever in the group has held a first role least.
    const group = [me, ...partners].sort((a, b) => (g.led[a.seat] ?? 0) - (g.led[b.seat] ?? 0));
    const timed = game.pattern !== "selfish" && rng() < timedShare(q.index, quarters);
    return build(g, kind, tier, group, timed, rng);
  }
  return null;
}

/** A first-day introduction between two colleagues. It moves no meter and pays no credit. */
export function dealIntro(g: Game, a: Person, b: Person, rng: Rng): Dealt {
  const made = build(g, "introduce", 1, [a, b], false, rng);
  return { ...made, task: { ...made.task, value: 0, credit: 0 } };
}

/** The chore a selfish task leaves behind, dealt to the colleague its doer has worked with least. */
export function dealMess(g: Game, doer: SeatId, rng: Rng): Dealt | null {
  const culprit = person(g, doer);
  const others = connected(g).filter((p) => p.seat !== doer);
  if (!culprit || others.length === 0) return null;
  const least = shuffled(rng, others).sort((a, b) => (g.worked[pairKey(doer, a.seat)] ?? 0) - (g.worked[pairKey(doer, b.seat)] ?? 0))[0];
  if (!least) return null;
  const made = build(g, "approve", 1, [least, culprit], false, rng);
  // The culprit is named in the chore but takes no part in it.
  const worth = { pattern: "chore", presence: "anywhere", people: 1, seconds: made.task.seconds, timed: false } as const;
  return { ...made, task: { ...made.task, seats: [least.seat], value: taskValue(worth), credit: taskCredit(worth) } };
}
