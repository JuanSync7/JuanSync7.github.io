import { CONFIG } from "../engine/config.ts";
import { between, pick, type Rng } from "../engine/rng.ts";
import type { Fact } from "../engine/facts.ts";
import type { Intent } from "../engine/types.ts";
import type { SeatView } from "../engine/views.ts";
import * as typed from "./typed.ts";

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
  /** What it last called out for a task whose call changes as the task goes (a jar's lane, a parcel's step, a forklift's way), so each is called once. */
  called: Record<number, number>;
  /** For a forklift steered by a line a person typed: the line, and how many of its moves the bot has driven. A room stored before 0.33.0 holds none. */
  driven?: Record<number, { post: number; moves: number }>;
  /** The task it is working on. It gives a task its time before its first move, and one task at a time. */
  /** Tasks the bot has already taken its time over. The time is paid once a task, not each time it comes back to one. */
  studied: number[];
}

export function newBotMemory(): BotMemory {
  return { busy_until: 0, said: [], declined: [], answers: {}, tried: {}, called: {}, studied: [], driven: {} };
}

type Item = SeatView["tray"][number];

const str = (v: unknown): string | null => (typeof v === "string" ? v : null);
const num = (v: unknown): number | null => (typeof v === "number" ? v : null);
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

type Line = SeatView["groups"][number]["posts"][number];

/** Everything a named colleague has posted since a task was dealt, oldest first, in any group the bot is in. */
function saidBy(view: SeatView, name: string, since: number): Line[] {
  return view.groups
    .flatMap((g) => g.posts)
    .filter((p) => p.by === name && p.at >= since)
    .sort((a, b) => a.at - b.at || a.id - b.id);
}

/**
 * How a bot learns from a colleague's line. A line with a fact is read by its fact, and its words are never
 * taken apart. A line with none is one a person typed by hand, and `typed.ts` reads it as a sentence.
 */
const byHand = (l: Line): string | null => (l.fact === undefined ? l.text : null);

/** The newest of a colleague's lines that is about this job. They may have said other things since. */
function newest(lines: Line[], is: (l: Line) => boolean): Line | null {
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i];
    if (line && is(line)) return line;
  }
  return null;
}

/**
 * The number a colleague gave a thing: the one in the newest line that names it. A plan names each thing it
 * gives a number, and every line names whom it is said to. A newer line that only speaks to someone of that
 * name (a colleague on the chart) gives no number, and the bot waits, as it did when it read the words.
 * A line typed by hand names a thing by its words, and the number is the first after the name.
 */
function numberFor(lines: Line[], name: string): number | null {
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i];
    if (!line) continue;
    const text = byHand(line);
    if (text !== null) {
      if (typed.about(text, name)) return typed.numberFor(text, name);
      continue;
    }
    const fact = line.fact;
    if (!fact) continue;
    const n = fact.f === "plan" ? fact.plan[fact.items.indexOf(name)] : undefined;
    if (n) return n;
    if (fact.to === name) return null;
  }
  return null;
}

/** The kinds whose call changes as the task goes. `calling` says what each calls now, and nothing of theirs is said when the task is dealt. */
const CALLED_AS_IT_GOES = ["biscuit_jar", "parcel", "forklift"];

/**
 * What a seat must call out again each time it changes, as a number that changes when the call does. Null when
 * the card has nothing of the kind: the jar's lane under the tin, the step at which this seat holds a parcel,
 * and the move count at which the forklift would reach the bay on the way last called (a driver who leaves
 * that way changes it).
 */
function calling(item: Item): number | null {
  const v = item.view;
  if (item.kind === "biscuit_jar") return item.role === 0 ? num(v.tin) : null;
  if (item.kind === "parcel") return v.holding === true ? num(v.step) : null;
  if (item.kind === "forklift") return v.fact?.f === "way" ? v.fact.moved + v.fact.moves.length : null;
  return null;
}

/** The way a spotter last called for a forklift, and how many of its moves are already driven. */
function wayCalled(item: Item, view: SeatView, mem: BotMemory): { moves: string[]; done: number; post: number | null } | null {
  const called = newest(saidBy(view, item.with[0] ?? "", item.opened_at), (l) => ((text) => (text !== null ? typed.wayIn(text).length > 0 : l.fact?.f === "way"))(byHand(l)));
  if (called === null) return null;
  const text = byHand(called);
  // A line with a fact says how far the forklift had come when it was said. A typed line does not, so the bot keeps count.
  if (text === null) return called.fact?.f === "way" ? { moves: called.fact.moves, done: (num(item.view.moved) ?? 0) - called.fact.moved, post: null } : null;
  const kept = mem.driven?.[item.id];
  return { moves: typed.wayIn(text), done: kept?.post === called.id ? kept.moves : 0, post: called.id };
}

/** What the bot says aloud when a task is dealt: in a room it would say it, here it posts it to everyone. */
function opening(item: Item, mem: BotMemory, rng: Rng): { text: string; fact?: Fact; answer?: string } | null {
  const partner = item.with[0];
  const v = item.view;
  if (!partner) return null;
  if (item.kind === "door_code") {
    const code = str(v.code);
    const room = str(v.room) ?? "";
    return code ? { text: `${partner}, the ${room} code is ${code}.`, fact: v.fact } : { text: `${partner}, what is the ${room} code?`, fact: { f: "want_code", to: partner, room } };
  }
  if (item.kind === "same_answer") {
    const topic = str(v.topic) ?? "";
    if (item.role === 0) return { text: `${partner}, tell me about ${topic}.`, fact: { f: "ask", to: partner, topic } };
    const answer = mem.answers[item.id] ?? pick(rng, CONFIG.bots.answers);
    return { text: `${partner}, about ${topic}: ${answer}`, fact: { f: "answer", to: partner, topic, text: answer }, answer };
  }
  // The one with the plan or the view reads it out, and so does everyone with a number or a diary of their own.
  // What changes as the task goes (`calling`) is called as it changes, not here.
  const say = str(v.say);
  if (say && (item.role === 0 || item.kind === "introduce" || item.kind === "meeting_time") && !CALLED_AS_IT_GOES.includes(item.kind)) return { text: `${partner}, ${say}`, fact: v.fact };
  return null;
}

/** A line for the group everyone is in, with what it says as data beside it. */
function post(group: number, text: string, fact: Fact | undefined): Intent {
  return { t: "chat.post", group, text, parent: null, ...(fact ? { fact } : {}) };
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
      // The colleague may hold other codes too: only a code for this room, of this keypad's length, counts.
      const room = str(v.room) ?? "";
      const heard = saidBy(view, partner, item.opened_at).flatMap((l) => {
        const text = byHand(l);
        if (text !== null) return typed.doorCodeIn(text, room, digits) ?? [];
        return l.fact?.f === "code" && l.fact.room === room && l.fact.code.length === digits ? [l.fact.code] : [];
      });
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
      const given = list(v.mismatch)[1];
      const heard = saidBy(view, partner, item.opened_at);
      const topic = str(v.topic) ?? "";
      // The colleague's newest line on this topic, or their newest line when none is on it.
      const said =
        newest(heard, (l) => {
          const text = byHand(l);
          return text !== null ? typed.about(text, topic) : (l.fact?.f === "answer" || l.fact?.f === "ask") && l.fact.topic === topic;
        }) ?? heard[heard.length - 1];
      // A line that gives an answer as a fact gives that, and any other line with a fact is typed as it stands
      // (so, to this bot, a colleague's question on the topic is an answer). A line a person typed by hand is
      // their answer: what follows its last colon, or all of it.
      const by_hand = said === undefined ? null : byHand(said);
      const text = str(given) ?? (said === undefined ? null : by_hand !== null ? typed.answerIn(by_hand) : said.fact?.f === "answer" ? said.fact.text : said.text);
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
      const digits = num(v.digits) ?? 0;
      const told = newest(saidBy(view, partner, item.opened_at), (l) => ((text) => (text !== null ? typed.aboutStaffNumber(text) : l.fact?.f === "staff_no"))(byHand(l)));
      const by_hand = told === null ? null : byHand(told);
      const code = told === null ? null : by_hand !== null ? typed.codeIn(by_hand, digits) : told.fact?.f === "staff_no" && told.fact.number.length === digits ? told.fact.number : null;
      return code === null || mem.tried[item.id] === code ? null : act({ a: "keypad", code });
    }
    case "printer": {
      // The card names what the printer's screen shows by the control that clears it.
      const key = str(v.state);
      return key === null ? null : act({ a: "press", key });
    }
    case "coffee_order":
    case "filing":
    case "org_chart":
    case "wires": {
      if (item.role === 0) return null;
      const heard = saidBy(view, partner, item.opened_at);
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
      const called = newest(saidBy(view, partner, item.opened_at), (l) => ((text) => (text !== null ? typed.aboutLane(text) : l.fact?.f === "lane"))(byHand(l)));
      const by_hand = called === null ? null : byHand(called);
      const lane = called === null ? null : by_hand !== null ? typed.laneIn(by_hand) : called.fact?.f === "lane" ? called.fact.lane : null;
      return lane === null || lane === num(v.jar) ? null : act({ a: "jar", lane });
    }
    case "coffee_run": {
      if (item.role === 0) return null;
      const called = newest(saidBy(view, partner, item.opened_at), (l) => ((text) => (text !== null ? typed.aboutRoute(text) : l.fact?.f === "route"))(byHand(l)));
      const by_hand = called === null ? null : byHand(called);
      const route = called === null ? [] : by_hand !== null ? typed.routeAfter(by_hand) : called.fact?.f === "route" ? called.fact.route : [];
      const move = route[num(v.at) ?? 0];
      return move === undefined ? null : act({ a: "drive", move });
    }
    case "parcel": {
      if (v.turn !== true) return null;
      if (num(v.step) === 0) return act({ a: "sign" });
      // Whoever holds the parcel says its code. They may hold other parcels: only a code for this one, of this length, counts.
      const digits = num(v.digits) ?? 0;
      const parcel = str(v.item) ?? "";
      const heard = saidBy(view, str(v.with) ?? "", item.opened_at).flatMap((l) => {
        const text = byHand(l);
        if (text !== null) return typed.handoverIn(text, parcel, digits) ?? [];
        return l.fact?.f === "handover" && l.fact.parcel === parcel && l.fact.code.length === digits ? [l.fact.code] : [];
      });
      const code = heard[heard.length - 1];
      return code === undefined || mem.tried[item.id] === code ? null : act({ a: "keypad", code });
    }
    case "meeting_time": {
      if (num(v.picked) !== null) return null;
      const diary = list(v.diary).flatMap((d) => (typeof d === "object" && d !== null && "time" in d && "free" in d && typeof d.time === "string" ? [{ time: d.time, free: d.free === true }] : []));
      const times = diary.map((d) => d.time);
      // Each colleague's newest line about their diary. Until every one of them has said theirs, the bot waits.
      const theirs = item.with.map((name) => {
        const said = newest(saidBy(view, name, item.opened_at), (l) => ((text) => (text !== null ? typed.timesIn(text, times).length > 0 : l.fact?.f === "free"))(byHand(l)));
        const text = said === null ? null : byHand(said);
        return said === null ? null : text !== null ? typed.timesIn(text, times) : said.fact?.f === "free" ? said.fact.times : null;
      });
      const choice = diary.findIndex((d) => d.free && theirs.every((t) => t !== null && t.includes(d.time)));
      return choice < 0 ? null : act({ a: "pick", field: 0, choice });
    }
    case "forklift": {
      if (item.role === 0) return null;
      const way = wayCalled(item, view, mem);
      const move = way?.moves[way.done];
      return move === undefined ? null : act({ a: "drive", move });
    }
    case "water_plants": {
      // The driest plant still to do: the card gives each its days.
      const days = list(v.plants).map((p) => (typeof p === "object" && p !== null && "days" in p && "watered" in p && p.watered === false ? (num(p.days) ?? 0) : -1));
      const most = Math.max(-1, ...days);
      return most < 0 ? null : act({ a: "pick", field: 0, choice: days.indexOf(most) });
    }
    case "cables": {
      if (item.role === 0) return null;
      // The colleague says the row each cable leaves their half at. This half says which port each row ends in.
      const heard = saidBy(view, partner, item.opened_at);
      const devices = list(v.devices).flatMap((d) => str(d) ?? []);
      const ends = list(v.ends);
      const got = list(v.got);
      const port = (device: string) => ((row) => (row === null ? null : num(ends[row - 1])))(numberFor(heard, device));
      const n = devices.findIndex((d, at) => got[at] === null && port(d) !== null && mem.tried[item.id] !== `${at}:${port(d)}`);
      const slot = n < 0 ? null : port(devices[n] ?? "");
      return slot === null ? null : act({ a: "place", item: n, slot });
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
    driven: { ...before.driven },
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
    if (say && everyone) intents.push(post(everyone.id, say.text, say.fact));
    if (item.kind === "polish_profile" && rng() > CONFIG.bots.selfish_rate) mem.declined.push(item.id);
  }

  const [lo, hi] = CONFIG.bots.call_wait_seconds as [number, number];
  for (const item of view.tray) {
    const call = calling(item);
    if (call !== null && mem.called[item.id] !== call && everyone) {
      // What this seat calls out has changed (the tin moved, the parcel reached it, the forklift left the way): it is said again.
      mem.called[item.id] = call;
      intents.push(post(everyone.id, `${str(item.view.fact?.to) ?? item.with[0] ?? ""}, ${str(item.view.say) ?? ""}`, item.view.fact));
      // After a lane, the colleague is given time to move the jar before the pour.
      if (item.kind === "biscuit_jar") mem.busy_until = view.clock + between(rng, lo, hi) * 1000;
    }
    // The one holding the jar moves it as soon as a lane is called.
    const move = item.kind === "biscuit_jar" && item.role === 1 ? intentFor(item, view, mem) : null;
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
    if (intent.t === "act" && intent.action.a === "drive" && item.kind === "forklift") {
      const way = wayCalled(item, view, mem);
      if (way && way.post !== null) mem.driven = { ...mem.driven, [item.id]: { post: way.post, moves: way.done + 1 } };
    }
    intents.push(intent);
    const [a, b] = CONFIG.bots.step_seconds as [number, number];
    mem.busy_until = view.clock + between(rng, a, b) * 1000;
    break;
  }
  return { intents, mem };
}
