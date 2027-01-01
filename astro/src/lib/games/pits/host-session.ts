import { addBot, botMoment, moveBot } from './bots';
import { secureRng } from './deck';
import { parseIntent, type HostMessage, type Intent } from './protocol';
import { askRules } from './ballot';
import { beat } from './flow';
import { act, expire, join, leave, setSettings, setTeam, start, tidy, toLobby, type Room } from './room';
import { viewFor } from './room-view';
import { Store, type Session, type SessionState } from './session';
import { saveRoom } from './storage';
import type { HostLink, Link } from './transport';

/** The shortest time a bot takes over a move, in milliseconds; the longest is twice it. */
const BOT_PAUSE = 1100;

/** The host's end: it holds the room, applies every move and sends each seat its own view. */
export class HostSession implements Session {
  private readonly store = new Store(true);
  private readonly links = new Map<string, Link>();
  private timer: ReturnType<typeof setTimeout> | undefined;
  /** The moment of the game the clock is running on, so a view sent twice does not restart it. */
  private armed: string | null = null;
  private botTimer: ReturnType<typeof setTimeout> | undefined;
  private thinking: string | null = null;

  constructor(
    private readonly room: Room,
    private readonly link: HostLink,
  ) {
    link.onGuest((guest) => this.greet(guest));
    this.store.set({ status: 'open' });
    this.publish();
  }

  get = (): SessionState => this.store.get();
  subscribe = (fn: () => void): (() => void) => this.store.subscribe(fn);

  /** Start the clock for whoever is to act now, if the host set a limit. */
  private clock(): void {
    const g = this.room.game;
    const seconds = g ? (g.phase === 'react' ? g.settings.reactSeconds : g.settings.turnSeconds) : 0;
    const moment = g && g.phase !== 'over' && seconds > 0 ? `${this.room.round}:${beat(g)}:${g.phase}` : null;
    if (moment === this.armed) return;
    clearTimeout(this.timer);
    this.armed = moment;
    this.room.deadline = moment === null ? null : Date.now() + seconds * 1000;
    if (moment === null) return;
    this.timer = setTimeout(() => {
      expire(this.room, secureRng);
      this.publish();
    }, seconds * 1000);
  }

  /** A bot to act takes a moment over it, long enough to follow what it did. */
  private think(): void {
    const moment = botMoment(this.room);
    if (moment === this.thinking) return;
    clearTimeout(this.botTimer);
    this.thinking = moment;
    if (moment === null) return;
    this.botTimer = setTimeout(() => {
      this.thinking = null;
      moveBot(this.room, secureRng);
      this.publish();
    }, BOT_PAUSE + secureRng(BOT_PAUSE));
  }

  private publish(notice: string | null = null): void {
    this.clock();
    this.think();
    for (const [pid, guest] of this.links) guest.send({ t: 'view', view: viewFor(this.room, pid) } satisfies HostMessage);
    saveRoom(this.room);
    this.store.set({ view: viewFor(this.room, this.room.hostId), notice });
  }

  /** A new connection says who it is before anything else is heard from it. */
  private greet(guest: Link): void {
    let pid: string | null = null;
    guest.onData((data) => {
      const intent = parseIntent(data);
      if (!intent) return;
      if (pid === null) {
        if (intent.t !== 'hello') return;
        const seated = intent.pid === this.room.hostId ? { ok: false as const, error: 'That seat is the host.' } : join(this.room, intent.pid, intent.name);
        if (!seated.ok) {
          guest.send({ t: 'reject', reason: seated.error } satisfies HostMessage);
          return;
        }
        pid = intent.pid;
        this.links.get(pid)?.close();
        this.links.set(pid, guest);
        this.publish();
        return;
      }
      this.hear(pid, guest, intent);
    });
    guest.onClose(() => {
      if (pid === null || this.links.get(pid) !== guest) return;
      this.links.delete(pid);
      const seat = this.room.seats.find((s) => s.id === pid);
      if (seat) seat.connected = false;
      tidy(this.room, secureRng);
      this.publish();
    });
  }

  private hear(pid: string, guest: Link, intent: Intent): void {
    if (intent.t === 'leave') {
      this.links.delete(pid);
      leave(this.room, pid, secureRng);
      guest.close();
      this.publish();
      return;
    }
    const result = act(this.room, pid, intent, secureRng);
    if (!result.ok) guest.send({ t: 'error', message: result.error } satisfies HostMessage);
    else this.publish();
  }

  private mine(intent: Intent): void {
    const result = act(this.room, this.room.hostId, intent, secureRng);
    this.publish(result.ok ? null : result.error);
  }

  play(card: string, pit: string, ace: 1 | 11, boost?: number): void {
    this.mine({ t: 'play', card, pit, ace, ...(boost === undefined ? {} : { boost }) });
  }

  swapPower(): void {
    this.mine({ t: 'swap' });
  }

  choose(victim: string): void {
    this.mine({ t: 'choose', victim });
  }

  yield(): void {
    this.mine({ t: 'yield' });
  }

  askShuffle(): void {
    this.mine({ t: 'ask' });
  }

  vote(n: number, yes: boolean): void {
    this.mine({ t: 'vote', n, yes });
  }

  withdraw(): void {
    this.mine({ t: 'withdraw' });
  }

  setTeam(team: number, pid = this.room.hostId): void {
    const result = setTeam(this.room, pid, team);
    this.publish(result.ok ? null : result.error);
  }

  askRules(next: unknown): void {
    const result = askRules(this.room, next);
    if (result.ok) tidy(this.room, secureRng);
    this.publish(result.ok ? null : result.error);
  }

  setSettings(next: unknown): void {
    setSettings(this.room, next);
    this.publish();
  }

  start(): void {
    const result = start(this.room, secureRng);
    this.publish(result.ok ? null : result.error);
  }

  addBot(): void {
    if (this.room.game === null) addBot(this.room);
    this.publish();
  }

  toLobby(): void {
    toLobby(this.room);
    this.publish();
  }

  kick(pid: string): void {
    const guest = this.links.get(pid);
    this.links.delete(pid);
    guest?.send({ t: 'reject', reason: 'The host removed you from the room.' } satisfies HostMessage);
    leave(this.room, pid, secureRng);
    // Let the goodbye arrive before the line is cut.
    setTimeout(() => guest?.close(), 300);
    this.publish();
  }

  leave(): void {
    for (const guest of this.links.values()) guest.send({ t: 'reject', reason: 'The host closed the room.' } satisfies HostMessage);
    clearTimeout(this.timer);
    clearTimeout(this.botTimer);
    saveRoom(null);
    setTimeout(() => this.link.close(), 300);
    this.store.set({ status: 'closed', view: null });
  }

  dispose(): void {
    clearTimeout(this.timer);
    clearTimeout(this.botTimer);
    this.link.close();
  }
}
