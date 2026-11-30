import { secureRng } from './deck';
import { parseIntent, type HostMessage, type Intent } from './protocol';
import { act, join, leave, setSettings, start, toLobby, viewFor, type Room } from './room';
import { Store, type Session, type SessionState } from './session';
import { saveRoom } from './storage';
import type { HostLink, Link } from './transport';

/** The host's end: it holds the room, applies every move and sends each seat its own view. */
export class HostSession implements Session {
  private readonly store = new Store(true);
  private readonly links = new Map<string, Link>();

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

  private publish(notice: string | null = null): void {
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

  play(card: string, pit: string, ace: 1 | 11): void {
    this.mine({ t: 'play', card, pit, ace });
  }

  choose(victim: string): void {
    this.mine({ t: 'choose', victim });
  }

  setSettings(next: unknown): void {
    setSettings(this.room, next);
    this.publish();
  }

  start(): void {
    const result = start(this.room, secureRng);
    this.publish(result.ok ? null : result.error);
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
    saveRoom(null);
    setTimeout(() => this.link.close(), 300);
    this.store.set({ status: 'closed', view: null });
  }

  dispose(): void {
    this.link.close();
  }
}
