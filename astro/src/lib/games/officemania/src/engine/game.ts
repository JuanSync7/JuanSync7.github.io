import { CONFIG, NAMES } from "./config.ts";
import { readFact } from "./facts.ts";
import { deal, dealIntro, dealMess, type Dealt } from "./dealer.ts";
import { bound, GAMES, type Kind, type TaskData } from "./minigames/index.ts";
import { pick, shuffled, type Rng } from "./rng.ts";
import { defaultSettings, parseSettings } from "./settings.ts";
import { fullName, hire } from "./staff.ts";
import type { Group, Intent, Mail, Pattern, Person, Post, Presence, SeatId, Settings, Surface, TaskEvent, Tier } from "./types.ts";
import { failCost, quarterTarget, quartersOf } from "./value.ts";

export interface Task {
  id: number;
  kind: Kind;
  pattern: Pattern;
  presence: Presence;
  surface: Surface;
  tier: Tier;
  /** Who takes part, in role order. */
  seats: SeatId[];
  seconds: number;
  value: number;
  credit: number;
  /** When a timed task fails, on the game's clock. Null for a task with no clock. */
  deadline: number | null;
  opened_at: number;
  data: TaskData;
}

export interface Quarter {
  index: number;
  started_at: number;
  ends_at: number;
  target: number;
  delivered: number;
  by_pattern: Partial<Record<Pattern, number>>;
}

export interface Review {
  quarter: number;
  target: number;
  delivered: number;
  met: boolean;
  by_pattern: Partial<Record<Pattern, number>>;
}

/**
 * What one line of the office news says, as data. `quarter` is counted from 1, as the line says it. `value` is
 * what a delivery added to the CEO meter and `cost` what a task that ran out of time took off it.
 */
export type News =
  | { kind: "first_day" }
  | { kind: "met"; seats: SeatId[] }
  | { kind: "delivered"; task: Kind; seats: SeatId[]; value: number }
  | { kind: "out_of_time"; task: Kind; seats: SeatId[]; cost: number }
  | { kind: "quarter"; quarter: number; met: boolean }
  /** A line from a room stored before the news carried its facts: only its words are known. */
  | { kind: "earlier" };

export interface Game {
  phase: "lobby" | "first_day" | "quarter" | "review" | "ended";
  /** When the first day ends whether or not everyone has met, and how many introductions it began with. */
  first_day_ends_at: number | null;
  introductions: number;
  outcome: "lasted" | "folded" | null;
  settings: Settings;
  company: string;
  people: Person[];
  /** Milliseconds since the host opened the office. The host passes time in with `tick`. */
  clock: number;
  quarter: Quarter | null;
  review_ends_at: number | null;
  strikes: number;
  /** Open tasks only. A finished, failed or withdrawn task leaves the list. */
  tasks: Task[];
  credit: Record<SeatId, number>;
  selfish_done: Record<SeatId, number>;
  /** The last thing each person was told about a task of their own: how it closed, and when. */
  told: Record<SeatId, { line: string; good: boolean; at: number }>;
  /** How many tasks of each kind the office has finished. */
  finished: Record<string, number>;
  /** How often two seats have been dealt a task together, keyed by the two seats in order. */
  worked: Record<string, number>;
  /** How often a seat has held a task's first role. */
  led: Record<SeatId, number>;
  /** What each seat finished, for the awards: shared tasks, chores, and tasks with a clock. */
  tally: Record<SeatId, { shared?: number; chore?: number; timed?: number }>;
  /** How many tasks each pair finished together, by `pairKey`. */
  together: Record<string, number>;
  refill_at: Record<SeatId, number>;
  mail: Mail[];
  groups: Group[];
  posts: Post[];
  reviews: Review[];
  /** The last few things that happened, in plain words, for the office screen. */
  ticker: string[];
  /** What each line of `ticker` says, as data: the same length and the same order. */
  news: News[];
  next_id: number;
}

export type GameEvent =
  | { t: "join"; seat: SeatId }
  /** Gives a desk back. Only before the office opens. */
  | { t: "leave"; seat: SeatId }
  | { t: "settings"; raw: unknown }
  | { t: "start" }
  /** After the ending: back to company setup with the same staff, company and settings. */
  | { t: "again" }
  | { t: "tick"; now: number }
  | { t: "drop"; seat: SeatId }
  | { t: "return"; seat: SeatId }
  | { t: "intent"; seat: SeatId; intent: Intent };

export interface Stepped {
  game: Game;
  /** Why the event changed nothing, or null when it was applied. */
  refused: string | null;
}

export function newGame(rng: Rng): Game {
  return {
    phase: "lobby",
    outcome: null,
    settings: defaultSettings(),
    company: pick(rng, NAMES.companies),
    people: [],
    clock: 0,
    quarter: null,
    review_ends_at: null,
    strikes: 0,
    tasks: [],
    credit: {},
    selfish_done: {},
    told: {},
    finished: {},
    first_day_ends_at: null,
    introductions: 0,
    worked: {},
    led: {},
    tally: {},
    together: {},
    refill_at: {},
    mail: [],
    groups: [],
    posts: [],
    reviews: [],
    ticker: [],
    news: [],
    next_id: 1,
  };
}

export function pairKey(a: SeatId, b: SeatId): string {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

export function person(g: Game, seat: SeatId): Person | undefined {
  return g.people.find((p) => p.seat === seat);
}

export function peopleOf(g: Game, task: Task): Person[] {
  return task.seats.flatMap((s) => person(g, s) ?? []);
}

export function trayOf(g: Game, seat: SeatId): Task[] {
  return g.tasks.filter((t) => t.seats.includes(seat));
}

/** Adds a line to the office news, with what it says as data beside it. */
function say(g: Game, line: string, news: News): void {
  g.ticker.push(line);
  g.news.push(news);
  if (g.ticker.length > CONFIG.ticker_length) {
    g.ticker.shift();
    g.news.shift();
  }
}

/** "A", "A and B", "A, B and C". */
function names(g: Game, task: Task): string {
  const all = peopleOf(g, task).map(fullName);
  const last = all.pop() ?? "";
  return all.length === 0 ? last : `${all.join(", ")} and ${last}`;
}

/** Tells everyone on a task how it closed. The office news is for the room; this is for the people it happened to. */
function tell(g: Game, task: Task, line: string, good: boolean): void {
  for (const s of task.seats) g.told[s] = { line, good, at: g.clock };
}

function closeTask(g: Game, task: Task): void {
  g.tasks = g.tasks.filter((t) => t.id !== task.id);
  const at = g.clock + CONFIG.refill_pause_seconds * 1000;
  for (const s of task.seats) g.refill_at[s] = at;
}

function addMail(g: Game, m: Omit<Mail, "id" | "at" | "opened">): Mail {
  const mail: Mail = { ...m, id: g.next_id++, at: g.clock, opened: false };
  g.mail.push(mail);
  return mail;
}

function place(g: Game, dealt: Dealt): void {
  const task: Task = { ...dealt.task, id: g.next_id++, opened_at: g.clock };
  g.tasks.push(task);
  const [lead, ...rest] = task.seats;
  // A first role is only a choice when the task is shared. Work done alone is not counted as one.
  if (lead !== undefined && rest.length > 0) g.led[lead] = (g.led[lead] ?? 0) + 1;
  for (const a of task.seats) for (const b of task.seats) if (a < b) g.worked[pairKey(a, b)] = (g.worked[pairKey(a, b)] ?? 0) + 1;
  for (const m of dealt.mails) addMail(g, { ...m, attachment: null });
}

function finish(g: Game, task: Task, rng: Rng): void {
  const q = g.quarter;
  if (q) {
    q.delivered += task.value;
    q.by_pattern[task.pattern] = (q.by_pattern[task.pattern] ?? 0) + task.value;
  }
  for (const s of task.seats) g.credit[s] = (g.credit[s] ?? 0) + task.credit;
  g.finished[task.kind] = (g.finished[task.kind] ?? 0) + 1;
  if (task.kind !== "introduce") {
    const key = task.pattern === "chore" ? "chore" : task.seats.length > 1 ? "shared" : null;
    for (const s of task.seats) {
      const t = (g.tally[s] ??= {});
      if (key) t[key] = (t[key] ?? 0) + 1;
      if (task.deadline !== null) t.timed = (t.timed ?? 0) + 1;
    }
    for (const a of task.seats) for (const b of task.seats) if (a < b) g.together[pairKey(a, b)] = (g.together[pairKey(a, b)] ?? 0) + 1;
  }
  closeTask(g, task);
  const title = GAMES[task.kind].title;
  // A task that pays only its doer says so. None is dealt in icebreaker mode, where credit is out of play.
  const own = task.pattern === "selfish";
  tell(g, task, task.value > 0 ? `Done: ${title}, +${task.value}.` : own ? `Done: ${title}. Nothing for the CEO meter, +${task.credit} credit for you.` : `Done: ${title}.`, true);
  if (task.pattern === "selfish") {
    const doer = task.seats[0];
    if (doer !== undefined) {
      g.selfish_done[doer] = (g.selfish_done[doer] ?? 0) + 1;
      const mess = dealMess(g, doer, rng);
      if (mess) place(g, mess);
    }
    return;
  }
  if (task.kind === "introduce") say(g, `${names(g, task)} have met.`, { kind: "met", seats: [...task.seats] });
  else say(g, `Done: ${GAMES[task.kind].title}, by ${names(g, task)}, +${task.value}.`, { kind: "delivered", task: task.kind, seats: [...task.seats], value: task.value });
}

/** Tells every open task about something that happened, and finishes the ones it completes. */
function notify(g: Game, ev: TaskEvent, rng: Rng, only?: number): boolean {
  let changed = false;
  for (const task of [...g.tasks]) {
    if (only !== undefined && task.id !== only) continue;
    const r = bound(task.data).on(ev, { people: peopleOf(g, task), now: g.clock });
    if (r.data !== task.data) {
      task.data = r.data;
      changed = true;
    }
    if (r.done) {
      finish(g, task, rng);
      changed = true;
    }
  }
  return changed;
}

function beginQuarter(g: Game, index: number, carried: number, rng: Rng): void {
  const seconds = quartersOf(g.settings.length).quarter_seconds;
  g.phase = "quarter";
  g.review_ends_at = null;
  g.quarter = {
    index,
    started_at: g.clock,
    ends_at: g.clock + seconds * 1000,
    target: quarterTarget(g.people.length, g.settings.length, g.settings.difficulty, index),
    delivered: carried,
    by_pattern: {},
  };
  g.refill_at = {};
  refill(g, rng);
}

/** Deals each connected seat one task at a time until every tray is full or nothing more can be dealt. */
function refill(g: Game, rng: Rng): void {
  let dealtOne = true;
  while (dealtOne) {
    dealtOne = false;
    for (const p of g.people) {
      if (!p.connected || trayOf(g, p.seat).length >= CONFIG.tray_size) continue;
      if ((g.refill_at[p.seat] ?? 0) > g.clock) continue;
      const dealt = deal(g, p.seat, rng);
      if (dealt) {
        place(g, dealt);
        dealtOne = true;
      }
    }
  }
}

function endQuarter(g: Game): void {
  const q = g.quarter;
  if (!q) return;
  const met = q.delivered >= q.target;
  g.reviews.push({ quarter: q.index, target: q.target, delivered: q.delivered, met, by_pattern: q.by_pattern });
  // Open cards are about to leave every desk, so each person is told how the quarter went and what they had left.
  for (const p of g.people) {
    const open = trayOf(g, p.seat).length;
    const left = open === 0 ? "" : open === 1 ? " 1 of your tasks was still open." : ` ${open} of your tasks were still open.`;
    g.told[p.seat] = { line: `Quarter ${q.index + 1} closed: target ${met ? "met" : "missed"}.${left}`, good: met, at: g.clock };
  }
  g.tasks = [];
  if (!met) g.strikes += 1;
  say(g, met ? `Quarter ${q.index + 1}: target met.` : `Quarter ${q.index + 1}: target missed. A warning from the board.`, { kind: "quarter", quarter: q.index + 1, met });
  const folded = !g.settings.icebreaker && g.strikes >= CONFIG.strikes_to_fold;
  const last = q.index + 1 >= quartersOf(g.settings.length).quarters;
  if (folded || last) {
    g.phase = "ended";
    g.outcome = folded ? "folded" : "lasted";
    return;
  }
  g.phase = "review";
  g.review_ends_at = g.clock + CONFIG.review_seconds * 1000;
}

/** Everyone is paired once, in a shuffled order. With an odd number, the last one also meets the first. */
function beginFirstDay(g: Game, rng: Rng): void {
  g.phase = "first_day";
  g.first_day_ends_at = g.clock + CONFIG.first_day_seconds * 1000;
  const order = shuffled(rng, g.people);
  for (let i = 0; i < order.length; i += 2) {
    const a = order[i];
    const b = order[i + 1] ?? order[0];
    if (a && b && a !== b) place(g, dealIntro(g, a, b, rng));
  }
  g.introductions = g.tasks.length;
  say(g, "First day. Find the colleague your phone names.", { kind: "first_day" });
}

function tick(g: Game, now: number, rng: Rng): void {
  // A time that is no time (not a number, or endless) is passed over like one that runs back.
  if (!Number.isFinite(now) || now <= g.clock) return;
  g.clock = now;
  if (g.phase === "first_day") {
    // The year starts when everyone has met, or when the first day runs out. Nobody is charged for a miss.
    if (g.tasks.length === 0 || (g.first_day_ends_at !== null && now >= g.first_day_ends_at)) {
      g.tasks = [];
      g.first_day_ends_at = null;
      beginQuarter(g, 0, 0, rng);
    }
    return;
  }
  const q = g.quarter;
  if (g.phase === "review" && q && g.review_ends_at !== null && now >= g.review_ends_at) {
    const surplus = Math.max(0, q.delivered - q.target);
    beginQuarter(g, q.index + 1, Math.round(surplus * CONFIG.carry_over_share), rng);
    return;
  }
  if (g.phase !== "quarter" || !q) return;
  const wait = CONFIG.drop_wait_seconds * 1000;
  for (const task of [...g.tasks]) {
    const gone = peopleOf(g, task).some((p) => !p.connected && p.dropped_at !== null && now - p.dropped_at >= wait);
    if (gone || peopleOf(g, task).length < task.seats.length) {
      // Withdrawn at no cost: nobody is charged for a colleague's phone.
      closeTask(g, task);
    } else if (task.deadline !== null && now >= task.deadline) {
      q.delivered = Math.max(0, q.delivered - failCost(task.value));
      say(g, `${GAMES[task.kind].title}: ${names(g, task)} ran out of time, -${failCost(task.value)}.`, { kind: "out_of_time", task: task.kind, seats: [...task.seats], cost: failCost(task.value) });
      tell(g, task, `Out of time: ${GAMES[task.kind].title}, -${failCost(task.value)}.`, false);
      closeTask(g, task);
    }
  }
  if (now >= q.ends_at) endQuarter(g);
  else refill(g, rng);
}

function tooLong(text: string, limit: number): boolean {
  return text.length > limit;
}

function applyIntent(g: Game, seat: SeatId, intent: Intent, rng: Rng): string | null {
  const me = person(g, seat);
  if (!me) return "no such desk";
  if (g.phase !== "quarter" && g.phase !== "review" && g.phase !== "first_day") return "the office is not open";
  switch (intent.t) {
    case "act": {
      const task = g.tasks.find((t) => t.id === intent.task);
      const role = task ? task.seats.indexOf(seat) : -1;
      if (!task || role < 0) return "not your task";
      return notify(g, { t: "act", role, action: intent.action }, rng, task.id) ? null : "that changed nothing";
    }
    case "mail.send": {
      const lim = CONFIG.mail;
      if (!g.people.some((p) => p.address === intent.to)) return "nobody has that address";
      if (tooLong(intent.subject, lim.subject_length) || tooLong(intent.body, lim.body_length)) return "the mail is too long";
      if (intent.attachment !== null && tooLong(intent.attachment, lim.attachment_length)) return "the attachment's name is too long";
      if (g.mail.filter((m) => m.from === me.address).length >= lim.max_per_player) return "you have sent too many mails";
      const mail = addMail(g, { from: me.address, to: intent.to, subject: intent.subject, body: intent.body, attachment: intent.attachment });
      notify(g, { t: "mail.sent", mail }, rng);
      return null;
    }
    case "mail.open": {
      const mail = g.mail.find((m) => m.id === intent.mail);
      if (!mail || mail.to !== me.address) return "not your mail";
      mail.opened = true;
      notify(g, { t: "mail.opened", mail, seat }, rng);
      return null;
    }
    case "chat.create": {
      const lim = CONFIG.chat;
      const name = intent.name.trim();
      if (name.length === 0 || tooLong(name, lim.name_length)) return "the group's name is empty or too long";
      const members: SeatId[] = [seat];
      for (const address of intent.members) {
        const p = g.people.find((x) => x.address === address);
        if (!p) return "nobody has that address";
        if (!members.includes(p.seat)) members.push(p.seat);
      }
      if (members.length < 2 || members.length > lim.max_members) return `a group needs 2 to ${lim.max_members} people`;
      if (g.groups.filter((x) => x.owner === seat).length >= lim.max_groups_per_player) return "you have started too many groups";
      const group: Group = { id: g.next_id++, name, owner: seat, members };
      g.groups.push(group);
      notify(g, { t: "chat.created", group }, rng);
      return null;
    }
    case "chat.post": {
      const lim = CONFIG.chat;
      const group = g.groups.find((x) => x.id === intent.group);
      if (!group || !group.members.includes(seat)) return "not your group";
      const text = intent.text.trim();
      if (text.length === 0 || tooLong(text, lim.text_length)) return "the message is empty or too long";
      const inGroup = g.posts.filter((p) => p.group === group.id);
      if (inGroup.length >= lim.max_posts_per_group) return "the group is full";
      // A reply hangs under a first message, never under another reply.
      if (intent.parent !== null && !inGroup.some((p) => p.id === intent.parent && p.parent === null)) return "no such message to reply to";
      // A fact is kept only when it is one: this is the rules' own reading, for an intent that came past the room's parser.
      const fact = intent.fact === undefined ? null : readFact(intent.fact);
      const post: Post = { id: g.next_id++, group: group.id, seat, text, parent: intent.parent, at: g.clock, ...(fact ? { fact } : {}) };
      g.posts.push(post);
      notify(g, { t: "chat.posted", post, group }, rng);
      return null;
    }
  }
}

/**
 * The whole game as one function: a state and an event give the next state. It reads no clock, no
 * network and no random source of its own, so a game replays exactly from its seed and its events.
 */
export function step(before: Game, ev: GameEvent, rng: Rng): Stepped {
  const g = structuredClone(before);
  let refused: string | null = null;
  switch (ev.t) {
    case "join": {
      if (person(g, ev.seat)) break;
      // Scores are kept by seat in plain records. A seat called after something every record already has
      // (such as "propertyIsEnumerable") would read that instead of a number, so it is given no desk.
      if (ev.seat in {}) refused = "no such desk";
      else if (g.phase !== "lobby") refused = "the office is already open";
      else if (g.people.length >= CONFIG.players.max) refused = "the office is full";
      else g.people.push(hire(ev.seat, g.people, g.settings.names, g.company, rng));
      break;
    }
    case "leave": {
      if (g.phase !== "lobby") refused = "the office is already open";
      else if (!person(g, ev.seat)) refused = "no such desk";
      else {
        g.people = g.people.filter((p) => p.seat !== ev.seat);
        g.people.forEach((p, i) => (p.desk = i + 1));
      }
      break;
    }
    case "settings": {
      if (g.phase !== "lobby") {
        refused = "settings are fixed once the office is open";
        break;
      }
      const r = parseSettings(ev.raw, g.settings);
      if (r.ok) g.settings = r.settings;
      else refused = `the setting "${r.key}" is outside its limits`;
      break;
    }
    case "start": {
      if (g.phase !== "lobby") refused = "the office is already open";
      else if (g.people.length < CONFIG.players.min) refused = `the office needs ${CONFIG.players.min} people`;
      else {
        g.groups.push({ id: g.next_id++, name: "Everyone", owner: null, members: g.people.map((p) => p.seat) });
        if (g.settings.first_day) beginFirstDay(g, rng);
        else beginQuarter(g, 0, 0, rng);
      }
      break;
    }
    case "again": {
      if (g.phase !== "ended") refused = "the year is not over";
      else {
        // Staff who are still here keep their name, desk and staff number. The clock runs on: it is the host's.
        const fresh = newGame(rng);
        Object.assign(g, fresh, { company: g.company, settings: g.settings, clock: g.clock, next_id: g.next_id, people: g.people.filter((p) => p.connected) });
      }
      break;
    }
    case "tick":
      tick(g, ev.now, rng);
      break;
    case "drop": {
      const p = person(g, ev.seat);
      if (p && p.connected) {
        p.connected = false;
        p.dropped_at = g.clock;
      }
      break;
    }
    case "return": {
      const p = person(g, ev.seat);
      if (!p) refused = "no such desk";
      else {
        p.connected = true;
        p.dropped_at = null;
      }
      break;
    }
    case "intent":
      refused = applyIntent(g, ev.seat, ev.intent, rng);
      break;
  }
  return refused === null ? { game: g, refused } : { game: before, refused };
}

/** Who has the most credit, if the company lasted and credit is in play. */
export function employeeOfTheYear(g: Game): Person | null {
  if (g.outcome !== "lasted" || g.settings.icebreaker) return null;
  let best: Person | null = null;
  for (const p of g.people) if (best === null || (g.credit[p.seat] ?? 0) > (g.credit[best.seat] ?? 0)) best = p;
  return best;
}
