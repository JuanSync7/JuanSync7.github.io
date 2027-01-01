import type { RoomView } from './protocol';

export type Status = 'connecting' | 'open' | 'reconnecting' | 'closed';

export interface SessionState {
  status: Status;
  host: boolean;
  view: RoomView | null;
  /** Why the room closed, or the last move that was refused. */
  notice: string | null;
}

/** One player's end of a room. The host's holds the game; a guest's only relays to the host. */
export interface Session {
  get(): SessionState;
  subscribe(fn: () => void): () => void;
  /** `boost` plays your power card with it (protocol.ts). */
  play(card: string, pit: string, ace: 1 | 11, boost?: number): void;
  /** Swap your power card for another; the new one waits for your next turn. */
  swapPower(): void;
  choose(victim: string): void;
  /** Take the meltdown aimed at you instead of passing it on. */
  yield(): void;
  /** Ask everyone for a reshuffle now; answer the vote being taken; take back one's own. */
  askShuffle(): void;
  vote(n: number, yes: boolean): void;
  withdraw(): void;
  /** Between rounds, in a team battle: play for this team. The host may move anyone. */
  setTeam(team: number, pid?: string): void;
  /** Host only; a guest's do nothing. */
  setSettings(next: unknown): void;
  /** Mid-round: ask everyone to agree to new rules. */
  askRules(next: unknown): void;
  start(): void;
  toLobby(): void;
  kick(pid: string): void;
  /** Seat a bot. */
  addBot(): void;
  /** Leave the room for good. */
  leave(): void;
  /** Drop the connection but keep the seat (a reload, a page change). */
  dispose(): void;
}

/** The part both ends share: a state and the people watching it. */
export class Store {
  private state: SessionState;
  private readonly watchers = new Set<() => void>();

  constructor(host: boolean) {
    this.state = { status: 'connecting', host, view: null, notice: null };
  }

  get = (): SessionState => this.state;

  subscribe = (fn: () => void): (() => void) => {
    this.watchers.add(fn);
    return () => this.watchers.delete(fn);
  };

  set(patch: Partial<SessionState>): void {
    this.state = { ...this.state, ...patch };
    for (const fn of this.watchers) fn();
  }
}

export const FAILURES = {
  taken: 'That room code is already in use.',
  missing: 'No room has that code. Check it with whoever is hosting.',
  network: 'Could not reach the room. Check your connection and try again.',
  blocked: 'The room is there, but your network and the host’s would not connect to each other. This happens on some office networks, VPNs and mobile data. Try another network, or turn a VPN off.',
} as const;
