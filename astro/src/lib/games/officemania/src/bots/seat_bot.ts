import { CONFIG } from "../engine/config.ts";
import { PRINTER } from "../engine/minigames/printer.ts";
import { between, pick, type Rng } from "../engine/rng.ts";
import type { Intent } from "../engine/types.ts";
import type { SeatView } from "../engine/views.ts";

/** What a bot remembers between looks at its view. Plain data, so the host can store it. */
export interface BotMemory {
  busy_until: number;
  /** Tasks it has already spoken up about in chat. */
  said: number[];
  /** Selfish tasks it has decided to leave. */
  declined: number[];
  /** The answer it gave for each "same answer" task that is about itself. */
  answers: Record<number, string>;
  /** The last door code it tried for each task, so a wrong code is not tried twice. */
  tried: Record<number, string>;
  /** The lane it last called for each biscuit jar, so a lane is called once. */
  called: Record<number, number>;
  /** The task it is working on. It gives a task its time before its first move, and one task at a time. */
  /** Tasks the bot has already taken its time over. The time is paid once a task, not each time it comes back to one. */
  studied: number[];
}

export function newBotMemory(): BotMemory {
  return { busy_until: 0, said: [], declined: [], answers: {}, tried: {}, called: {}, studied: [] };
}

type Item = SeatView["tray"][number];

const str = (v: unknown): string | null => (typeof v === "string" ? v : null);
const num = (v: unknown): number | null => (typeof v === "number" ? v : null);
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

/** Everything a named colleague has posted since a task was dealt, oldest first, in any group the bot is in. */
function saidBy(view: SeatView, name: string, since: number): string[] {
  return view.groups
    .flatMap((g) => g.posts)
    .filter((p) => p.by === name && p.at >= since)
    .sort((a, b) => a.at - b.at || a.id - b.id)
    .map((p) => p.text);
}

/** The newest of a colleague's lines that is about this job. They may have said other things since. */
function lastAbout(lines: string[], word: string): string | null {
  return [...lines].reverse().find((l) => l.toLowerCase().includes(word.toLowerCase())) ?? null;
}

/**
 * Finds a door code in what a colleague typed: a run of exactly `digits` digits. A person says it in a
 * sentence, so this is the one place the bot reads text for a fact. It returns null when none is there.
 */
export function codeIn(text: string, digits: number): string | null {
  return new RegExp(`(?<!\\d)\\d{${digits}}(?!\\d)`).exec(text)?.[0] ?? null;
}

/** The answer in a colleague's post: what follows the last colon, or the whole post when it has none. */
export function answerIn(text: string): string {
  return text.slice(text.lastIndexOf(":") + 1).trim();
}

/** The number a colleague gave an item: the first number after the item's name. "Red folder > drawer 2" gives 2. */
export function numberFor(text: string, item: string): number | null {
  const at = text.toLowerCase().lastIndexOf(item.toLowerCase());
  const found = at < 0 ? null : /\d+/.exec(text.slice(at + item.length).split(",")[0] ?? "");
  return found ? Number(found[0]) : null;
}

const TURNS: Record<string, string> = { l: "L", left: "L", s: "S", straight: "S", r: "R", right: "R" };

/** The turns a colleague called, as letters or as words. */
export function routeIn(text: string): string[] {
  return text.toLowerCase().split(/[^a-z]+/).flatMap((w) => TURNS[w] ?? []);
}

/** What the bot says aloud when a task is dealt: in a room it would say it, here it posts it to everyone. */
function opening(item: Item, mem: BotMemory, rng: Rng): { text: string; answer?: string } | null {
  const partner = item.with[0];
  const v = item.view;
  if (!partner) return null;
  if (item.kind === "door_code") {
    const code = str(v.code);
    return { text: code ? `${partner}, the ${str(v.room)} code is ${code}.` : `${partner}, what is the ${str(v.room)} code?` };
  }
  if (item.kind === "same_answer") {
    if (item.role === 0) return { text: `${partner}, tell me about ${str(v.topic)}.` };
    const answer = mem.answers[item.id] ?? pick(rng, CONFIG.bots.answers);
    return { text: `${partner}, about ${str(v.topic)}: ${answer}`, answer };
  }
  // The one with the plan or the view reads it out. The jar's lane is called as it moves, not here.
  const say = str(v.say);
  if (say && (item.role === 0 || item.kind === "introduce") && item.kind !== "biscuit_jar") return { text: `${partner}, ${say}` };
  return null;
}

/** The next intent that moves one task on, from what this seat alone can see. Null when it must wait. */
function intentFor(item: Item, view: SeatView, mem: BotMemory): Intent | null {
  const v = item.view;
  const act = (action: Extract<Intent, { t: "act" }>["action"]): Intent => ({ t: "act", task: item.id, action });
  const partner = item.with[0] ?? "";
  const me = `${view.me.first} ${view.me.last}`;
  switch (item.kind) {
    case "timesheet":
      return act({ a: "timesheet", hours: list(v.hours).flatMap((h) => num(h) ?? []) });
    case "approve":
      return act({ a: "approve" });
    case "send_file": {
      const file = str(v.file);
      if (item.role === 0) {
        const to = str(v.to);
        return v.sent === true || !to || !file ? null : { t: "mail.send", to, subject: file, body: "", attachment: file };
      }
      const mail = num(v.arrived);
      return mail === null ? null : { t: "mail.open", mail };
    }
    case "door_code": {
      if (item.role === 0) return null;
      const digits = num(v.digits) ?? 0;
      // The colleague may hold other codes too: only a line about this room counts.
      const about = `the ${str(v.room) ?? ""} code`;
      const heard = saidBy(view, partner, item.opened_at).filter((t) => t.includes(about)).flatMap((t) => codeIn(t, digits) ?? []);
      const code = heard[heard.length - 1];
      return code === undefined || mem.tried[item.id] === code ? null : act({ a: "keypad", code });
    }
    case "same_answer": {
      if (v.typed === true) return null;
      if (item.role === 1) {
        const mine = mem.answers[item.id];
        return mine === undefined ? null : act({ a: "answer", text: mine });
      }
      // After a mismatch the one it is about is right: take what they typed.
      const typed = list(v.mismatch)[1];
      const heard = saidBy(view, partner, item.opened_at);
      const said = lastAbout(heard, str(v.topic) ?? "") ?? heard[heard.length - 1];
      const text = str(typed) ?? (said === undefined ? null : answerIn(said));
      return text ? act({ a: "answer", text }) : null;
    }
    case "start_group": {
      const name = str(v.name) ?? "";
      if (item.role === 0) {
        if (v.started !== true) return { t: "chat.create", name, members: list(v.members).flatMap((m) => str(m) ?? []) };
        const group = [...view.groups].reverse().find((g) => g.name === name);
        if (!group || group.posts.some((p) => p.by === me && p.parent === null)) return null;
        return { t: "chat.post", group: group.id, text: `Welcome to ${name}. Reply here.`, parent: null };
      }
      const id = num(v.group);
      const group = view.groups.find((g) => g.id === id);
      const root = group?.posts.find((p) => p.parent === null && p.by === partner);
      return !group || !root || v.replied === true ? null : { t: "chat.post", group: group.id, text: "Here.", parent: root.id };
    }
    case "expense_claim": {
      if (v.turn !== true) return null;
      const amount = num(v.amount);
      if (amount === null) return act({ a: "sign" });
      return act({ a: "claim", receipt: list(v.receipts).indexOf(amount) });
    }
    case "introduce": {
      if (v.typed === true) return null;
      const told = lastAbout(saidBy(view, partner, item.opened_at), "staff number");
      const code = told === null ? null : codeIn(told, num(v.digits) ?? 0);
      return code === null || mem.tried[item.id] === code ? null : act({ a: "keypad", code });
    }
    case "printer": {
      const key = Object.keys(PRINTER).find((k) => PRINTER[k] === str(v.message));
      return key === undefined ? null : act({ a: "press", key });
    }
    case "coffee_order":
    case "filing":
    case "org_chart":
    case "wires": {
      if (item.role === 0) return null;
      const heard = saidBy(view, partner, item.opened_at).join(", ");
      const items = list(v.items).flatMap((i) => str(i) ?? []);
      if (v.tray === true) {
        if (!items.some((i) => numberFor(heard, i) !== null)) return null;
        const counts = items.map((i) => numberFor(heard, i) ?? 0);
        // The same wrong tray is not served twice.
        if (mem.tried[item.id] === counts.join()) return null;
        return act({ a: "serve", counts });
      }
      const got = list(v.got);
      const n = items.findIndex((i, at) => got[at] === null && numberFor(heard, i) !== null && mem.tried[item.id] !== `${at}:${numberFor(heard, i)}`);
      const slot = n < 0 ? null : numberFor(heard, items[n] ?? "");
      return slot === null ? null : act({ a: "place", item: n, slot });
    }
    case "biscuit_jar": {
      if (item.role === 0) return mem.called[item.id] === num(v.tin) ? act({ a: "pour" }) : null;
      const lane = numberFor(lastAbout(saidBy(view, partner, item.opened_at), "lane") ?? "", "lane");
      return lane === null || lane - 1 === num(v.jar) ? null : act({ a: "jar", lane: lane - 1 });
    }
    case "coffee_run": {
      if (item.role === 0) return null;
      const called = lastAbout(saidBy(view, partner, item.opened_at), "route");
      const move = called === null ? undefined : routeIn(called.replace(/^.*route/i, ""))[num(v.at) ?? 0];
      return move === undefined ? null : act({ a: "drive", move });
    }
    case "polish_profile": {
      if (view.clock < (num(v.ready_at) ?? 0)) return null;
      const field = list(v.fields).findIndex((f) => typeof f === "object" && f !== null && "picked" in f && f.picked === null);
      return field < 0 ? null : act({ a: "pick", field, choice: 0 });
    }
  }
}

/**
 * One look by a bot: its view in, the intents it sends out. A bot is given only what a person in its seat
 * could see, and it "talks" by posting in the group everyone is in, where a person playing with bots can
 * read it and answer.
 */
export function botStep(view: SeatView, before: BotMemory, rng: Rng, slow = 1): { intents: Intent[]; mem: BotMemory } {
  const mem: BotMemory = {
    ...before,
    said: [...before.said],
    declined: [...before.declined],
    answers: { ...before.answers },
    tried: { ...before.tried },
    called: { ...before.called },
  };
  const intents: Intent[] = [];
  if (view.phase !== "quarter" && view.phase !== "first_day") return { intents, mem };
  const open = view.tray.map((t) => t.id);
  mem.said = mem.said.filter((id) => open.includes(id));
  mem.declined = mem.declined.filter((id) => open.includes(id));

  const everyone = view.groups.find((g) => g.name === "Everyone");
  for (const item of view.tray) {
    if (mem.said.includes(item.id)) continue;
    mem.said.push(item.id);
    const say = opening(item, mem, rng);
    if (say?.answer !== undefined) mem.answers[item.id] = say.answer;
    if (say && everyone) intents.push({ t: "chat.post", group: everyone.id, text: say.text, parent: null });
    if (item.kind === "polish_profile" && rng() > CONFIG.bots.selfish_rate) mem.declined.push(item.id);
  }

  const [lo, hi] = CONFIG.bots.call_wait_seconds as [number, number];
  for (const item of view.tray) {
    if (item.kind !== "biscuit_jar") continue;
    const tin = num(item.view.tin);
    if (item.role === 0 && tin !== null && mem.called[item.id] !== tin && everyone) {
      // The tin moved: call the new lane, then give the colleague time to move the jar before pouring.
      mem.called[item.id] = tin;
      intents.push({ t: "chat.post", group: everyone.id, text: `${item.with[0] ?? ""}, ${str(item.view.say) ?? ""}`, parent: null });
      mem.busy_until = view.clock + between(rng, lo, hi) * 1000;
    }
    // The one holding the jar moves it as soon as a lane is called.
    const move = item.role === 1 ? intentFor(item, view, mem) : null;
    if (move) intents.push(move);
  }

  if (view.clock < mem.busy_until) return { intents, mem };
  // Timed work first, as a person would.
  const order = [...view.tray].sort((a, b) => Number(b.ms_left !== null) - Number(a.ms_left !== null) || a.id - b.id);
  for (const item of order) {
    if (mem.declined.includes(item.id)) continue;
    const intent = intentFor(item, view, mem);
    if (!intent) continue;
    if (intent.t === "act" && intent.action.a === "jar") continue;
    // An introduction is only a number to type, and the first day is short: no time is spent on it.
    // The profile's slow carousel is its time already.
    if (!mem.studied.includes(item.id) && item.kind !== "introduce" && item.kind !== "polish_profile") {
      // A person takes about a task's time over it. The bot sits on a new task that long before its first
      // move, which is what makes a practice office about as quick as the staff the targets were set for.
      const [j0, j1] = CONFIG.bots.work_jitter as [number, number];
      mem.studied = [...mem.studied.filter((id) => view.tray.some((i) => i.id === id)), item.id];
      // The task's time is shared by its people: each takes their part of it, so a task of three is not three times as slow.
      const work = ((item.seconds * CONFIG.bots.work_share * slow) / (item.with.length + 1)) * (j0 + rng() * (j1 - j0)) * 1000;
      // Against a clock it hurries, as a person does, and leaves the rest of the time for the task's steps.
      mem.busy_until = view.clock + (item.ms_left === null ? work : Math.min(work, item.ms_left * CONFIG.bots.timed_share));
      break;
    }
    if (intent.t === "act" && intent.action.a === "keypad") mem.tried[item.id] = intent.action.code;
    if (intent.t === "act" && intent.action.a === "serve") mem.tried[item.id] = intent.action.counts.join();
    if (intent.t === "act" && intent.action.a === "place") mem.tried[item.id] = `${intent.action.item}:${intent.action.slot}`;
    intents.push(intent);
    const [a, b] = CONFIG.bots.step_seconds as [number, number];
    mem.busy_until = view.clock + between(rng, a, b) * 1000;
    break;
  }
  return { intents, mem };
}
