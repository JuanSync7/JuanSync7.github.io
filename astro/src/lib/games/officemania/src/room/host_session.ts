import { botStep, newBotMemory, type BotMemory } from "../bots/seat_bot.ts";
import { CONFIG } from "../engine/config.ts";
import { newGame, person, step, type Game, type GameEvent } from "../engine/game.ts";
import { seeded, type Rng, type Seeded } from "../engine/rng.ts";
import { officeView, seatView, type SeatView } from "../engine/views.ts";
import type { HostLink, Link } from "./link.ts";
import { parseGuestMessage, type HostMessage } from "./protocol.ts";

/** Where the host keeps the room across a reload. A browser passes session storage. */
export interface Store {
  get(key: string): string | null;
  set(key: string, value: string): void;
}

export interface HostOptions {
  code: string;
  link: HostLink;
  /** The dice of a new room. A seeded source is stored with the room, so a reload throws on from where it stood. */
  rng: Rng | Seeded;
  /** Milliseconds from any fixed point. The session only ever uses differences. */
  now: () => number;
  store: Store;
  /** Called with the office screen's view whenever it changes. */
  on_view: (view: ReturnType<typeof officeView>) => void;
}

export interface HostSession {
  /** The host's own controls. Returns why the change was refused, or null. */
  settings(raw: unknown): string | null;
  start(): string | null;
  /** After the ending: the same staff and bots sit down to company setup again. */
  again(): string | null;
  /** Seats a bot at a free desk, or sends the last one home. Only before the office opens. */
  add_bot(): string | null;
  remove_bot(): string | null;
  bots(): number;
  /** How quickly the bots work: a key of `bots.pace` in the config. */
  pace(name: string): string | null;
  /** The pace the bots work at now, by its name. It is kept with the room. */
  bot_pace(): string;
  /** Moves the game's clock on. The page calls it on a timer; the session owns no timer of its own. */
  tick(): void;
  game(): Game;
  close(): void;
}

interface Saved {
  game: Game;
  /** The game's clock when it was saved, so time away is not counted against the staff. */
  clock: number;
  /** Each bot's seat and what it remembers. */
  bots: Record<string, BotMemory>;
  /** The bots' pace, by its name. A room stored by 0.30.0 or earlier has none and opens at the default pace. */
  pace?: string;
  /**
   * Where the dice stand: the seed of every throw still to come. A reload throws on from here, so opening the
   * office screen again deals nothing new. A room stored by 0.31.0 or earlier has none and takes the page's dice.
   */
  dice?: number;
}

function isRecord(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

/**
 * A stored room is this session's own writing, so its outline is checked and its inside is taken as written.
 * A room stored before the office news carried its facts has no `news`: `withNews` gives each of its lines one.
 */
function isSaved(x: unknown): x is Saved {
  return isRecord(x) && typeof x.clock === "number" && isRecord(x.bots) && isRecord(x.game) && typeof x.game.phase === "string" && Array.isArray(x.game.people) && Array.isArray(x.game.ticker);
}

/**
 * A stored game with a fact for each line of its office news. A room stored before the news carried facts
 * (0.24.0 and earlier) has the lines alone, and must open as it was left: each of its lines is given the
 * one fact that can be known of it, that it is from earlier.
 */
function withNews(game: Game): Game {
  const news: unknown = game.news;
  return Array.isArray(news) && news.length === game.ticker.length ? game : { ...game, news: game.ticker.map(() => ({ kind: "earlier" })) };
}

/**
 * The office screen's side of a room. It holds the game, applies each phone's intents through the rules,
 * and sends each seat its own view. It trusts nothing it is sent: every message is parsed first.
 */
export function openHost(o: HostOptions): HostSession {
  const key = `officemania:${o.code}`;
  let game = newGame(o.rng);
  let origin = o.now();
  let bots: Record<string, BotMemory> = {};
  const paces: Record<string, number> = CONFIG.bots.pace;
  let pace: string = CONFIG.bots.default_pace;
  let rng: Rng | Seeded = o.rng;
  const raw = o.store.get(key);
  if (raw !== null) {
    try {
      const saved: unknown = JSON.parse(raw);
      if (isSaved(saved)) {
        game = withNews(saved.game);
        origin = o.now() - saved.clock;
        bots = saved.bots;
        // Only a pace the table names. Anything else there, or nothing, is the default pace: the room still opens.
        const kept: unknown = saved.pace;
        if (typeof kept === "string" && Object.hasOwn(paces, kept)) pace = kept;
        // Only a seed: a whole number of 32 bits. Anything else there, or nothing, leaves the page's dice.
        const stood: unknown = saved.dice;
        if (typeof stood === "number" && Number.isInteger(stood) && stood >= 0 && stood <= 0xffffffff) rng = seeded(stood);
        // Nobody is on the line yet after a reload. Each phone is marked back as it says hello. A bot
        // sits in this browser, so it never left.
        for (const p of game.people) if (!(p.seat in bots)) game = step(game, { t: "drop", seat: p.seat }, rng).game;
      }
    } catch {
      // A stored room that cannot be read is a room that is gone: start an empty office.
    }
  }

  const links = new Map<string, Link>();
  const sent = new Map<string, string>();
  let lastOffice = "";

  const tell = (link: Link, m: HostMessage) => link.send(m);

  function publish(): void {
    o.store.set(key, JSON.stringify({ game, clock: game.clock, bots, pace, ...("state" in rng ? { dice: rng.state() } : {}) } satisfies Saved));
    for (const [seat, link] of links) {
      const view = seatView(game, seat);
      const body = JSON.stringify(view);
      if (view !== null && sent.get(seat) !== body) {
        sent.set(seat, body);
        tell(link, { t: "view", view });
      }
    }
    const office = officeView(game);
    const body = JSON.stringify(office);
    if (body !== lastOffice) {
      lastOffice = body;
      o.on_view(office);
    }
  }

  function apply(ev: GameEvent): string | null {
    const r = step(game, ev, rng);
    game = r.game;
    if (r.refused === null) publish();
    return r.refused;
  }

  o.link.onGuest((link) => {
    let seat: string | null = null;
    link.onData((data) => {
      const m = parseGuestMessage(data);
      if (m === null) return;
      if (m.t === "hello") {
        if (seat !== null) return;
        const known = person(game, m.seat) !== undefined;
        const refused = known ? null : apply({ t: "join", seat: m.seat });
        if (refused !== null) {
          tell(link, { t: "closed", why: refused });
          link.close();
          return;
        }
        // A phone that comes back takes its seat over from its old line. The old line is told to stop,
        // so two screens holding one seat do not take it from each other for ever.
        const old = links.get(m.seat);
        seat = m.seat;
        links.set(seat, link);
        if (old) {
          tell(old, { t: "closed", why: "This desk is now open on another screen." });
          old.close();
        }
        sent.delete(seat);
        apply({ t: "return", seat });
        return;
      }
      if (seat === null) return;
      const refused = apply({ t: "intent", seat, intent: m.intent });
      if (refused !== null) tell(link, { t: "refused", n: m.n, why: refused });
    });
    link.onClose(() => {
      if (seat !== null && links.get(seat) === link) {
        links.delete(seat);
        apply({ t: "drop", seat });
      }
    });
  });

  /** Each bot looks at its own view, as a phone would be sent it, and its intents go through the rules. */
  function runBots(): void {
    for (const seat of Object.keys(bots)) {
      const view = seatView(game, seat);
      if (view === null) continue;
      const seen: SeatView = JSON.parse(JSON.stringify(view));
      const r = botStep(seen, bots[seat] ?? newBotMemory(), rng, paces[pace] ?? 1);
      bots[seat] = r.mem;
      for (const intent of r.intents) apply({ t: "intent", seat, intent });
    }
  }

  publish();
  return {
    add_bot: () => {
      if (game.people.length >= CONFIG.players.max) return "the office is full";
      let n = 1;
      while (`bot-seat-${n}`.padEnd(16, "-") in bots) n += 1;
      const seat = `bot-seat-${n}`.padEnd(16, "-");
      const refused = apply({ t: "join", seat });
      if (refused === null) bots[seat] = newBotMemory();
      publish();
      return refused;
    },
    remove_bot: () => {
      const seat = Object.keys(bots).pop();
      if (seat === undefined) return "no bot is at a desk";
      const refused = apply({ t: "leave", seat });
      if (refused === null) delete bots[seat];
      publish();
      return refused;
    },
    bots: () => Object.keys(bots).length,
    pace: (name) => {
      // Only a pace the table itself names: "constructor" is on every record and is no number.
      if (!Object.hasOwn(paces, name)) return "no such pace";
      pace = name;
      // Stored at once, so a reload or a lost line a moment later still has it.
      publish();
      return null;
    },
    bot_pace: () => pace,
    settings: (rawSettings) => apply({ t: "settings", raw: rawSettings }),
    start: () => apply({ t: "start" }),
    // A bot's memory is keyed by task ids, which never repeat, so it needs no clearing for the new year.
    again: () => apply({ t: "again" }),
    tick: () => {
      apply({ t: "tick", now: o.now() - origin });
      runBots();
      // A bot may have changed what it remembers and sent nothing, so the room is stored once more.
      publish();
    },
    game: () => game,
    close: () => o.link.close(),
  };
}
