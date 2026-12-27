import { parseHostMessage, type Intent } from './protocol';
import { FAILURES, Store, type Session, type SessionState } from './session';
import { joinRoom, type Link } from './transport';

const RETRY_MS = 2500;
const RETRIES = 12;
/** Someone who has not sat down yet is told what is wrong after two tries, not after twelve. */
const FIRST_TRIES = 2;

/** A guest's end: it sends what the player wants to do and shows what the host sends back. If
 *  the line drops it keeps trying, and the host gives the same seat back. */
export class GuestSession implements Session {
  private readonly store = new Store(false);
  private link: Link | null = null;
  private done = false;
  private tries = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(
    private readonly code: string,
    private readonly pid: string,
    private readonly name: string,
  ) {
    void this.connect();
  }

  get = (): SessionState => this.store.get();
  subscribe = (fn: () => void): (() => void) => this.store.subscribe(fn);

  private async connect(): Promise<void> {
    try {
      const link = await joinRoom(this.code);
      if (this.done) return link.close();
      this.link = link;
      link.onData((data) => this.hear(data));
      link.onClose(() => this.dropped(link));
      this.send({ t: 'hello', pid: this.pid, name: this.name });
    } catch (why) {
      const seated = this.store.get().view !== null;
      // A room that was never found is not retried; one we sat in may only be reloading.
      if (!seated && why === 'missing') return this.close(FAILURES.missing);
      const told = why === 'blocked' ? FAILURES.blocked : FAILURES.network;
      this.retry(seated ? 'The host cannot be reached. The room has closed.' : told, seated ? RETRIES : FIRST_TRIES);
    }
  }

  private hear(data: unknown): void {
    const message = parseHostMessage(data);
    if (!message) return;
    if (message.t === 'view') {
      this.tries = 0;
      this.store.set({ status: 'open', view: message.view, notice: null });
    } else if (message.t === 'error') this.store.set({ notice: message.message });
    else this.close(message.reason);
  }

  private dropped(link: Link): void {
    if (this.done || this.link !== link) return;
    this.link = null;
    this.retry('The host cannot be reached. The room has closed.');
  }

  private retry(giveUp: string, most = RETRIES): void {
    if (this.done) return;
    this.tries += 1;
    if (this.tries >= most) return this.close(giveUp);
    this.store.set({ status: 'reconnecting' });
    this.timer = setTimeout(() => void this.connect(), RETRY_MS);
  }

  private close(notice: string | null): void {
    this.done = true;
    clearTimeout(this.timer);
    this.link?.close();
    this.link = null;
    this.store.set({ status: 'closed', view: null, notice });
  }

  private send(intent: Intent): void {
    this.link?.send(intent);
  }

  play(card: string, pit: string, ace: 1 | 11, boost?: number): void {
    this.send({ t: 'play', card, pit, ace, ...(boost === undefined ? {} : { boost }) });
  }

  swapPower(): void {
    this.send({ t: 'swap' });
  }

  choose(victim: string): void {
    this.send({ t: 'choose', victim });
  }

  yield(): void {
    this.send({ t: 'yield' });
  }

  askShuffle(): void {
    this.send({ t: 'ask' });
  }

  vote(n: number, yes: boolean): void {
    this.send({ t: 'vote', n, yes });
  }

  withdraw(): void {
    this.send({ t: 'withdraw' });
  }

  setTeam(team: number): void {
    this.send({ t: 'team', team });
  }

  askRules(): void {}
  setSettings(): void {}
  start(): void {}
  toLobby(): void {}
  kick(): void {}
  addBot(): void {}

  leave(): void {
    this.send({ t: 'leave' });
    const link = this.link;
    this.link = null;
    setTimeout(() => link?.close(), 300);
    this.done = true;
    clearTimeout(this.timer);
    this.store.set({ status: 'closed', view: null, notice: null });
  }

  dispose(): void {
    this.done = true;
    clearTimeout(this.timer);
    this.link?.close();
  }
}
