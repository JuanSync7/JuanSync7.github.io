import { CONFIG } from "../engine/config.ts";
import type { HostLink, Link, LinkFailure } from "./link.ts";

/** The room server's close codes. The server's copy is `CLOSED` in rooms/src/index.ts. */
export const CLOSED = { taken: 4001, replaced: 4002, full: 4003, missing: 4004, host_gone: 4005, dropped: 4006, too_big: 4009 } as const;

/** The part of a WebSocket this file uses, so a test can pass its own. */
export interface Socket {
  send(data: string): void;
  close(): void;
  addEventListener(type: "message", fn: (e: { data: unknown }) => void): void;
  addEventListener(type: "close", fn: (e: { code: number }) => void): void;
  addEventListener(type: "error", fn: () => void): void;
}

export interface WsOptions {
  /** The room server's address as ws(s)://, with no trailing slash. */
  base: string;
  /** Opens a socket. A browser passes `(url) => new WebSocket(url)`. */
  open: (url: string) => Socket;
  /** Runs `fn` every `ms` and returns how to stop it. */
  every: (ms: number, fn: () => void) => () => void;
  /** Runs `fn` once after `ms` and returns how to cancel it. */
  after: (ms: number, fn: () => void) => () => void;
}

function failureOf(code: number): LinkFailure {
  if (code === CLOSED.taken) return "taken";
  if (code === CLOSED.missing) return "missing";
  if (code === CLOSED.full) return "full";
  if (code === CLOSED.dropped) return "dropped";
  // Not a network to try again over: trying again would take the office back from the screen that took it.
  if (code === CLOSED.replaced) return "replaced";
  return "network";
}

interface Line {
  send(text: string): void;
  close(): void;
  onMessage(fn: (m: unknown) => void): void;
  onClose(fn: (why: LinkFailure) => void): void;
}

/** Opens one socket and resolves once the server says the room is ready, or rejects with why not. */
function line(o: WsOptions, path: string): Promise<Line> {
  return new Promise((resolve, reject) => {
    const ws = o.open(`${o.base}${path}`);
    const message: ((m: unknown) => void)[] = [];
    const close: ((why: LinkFailure) => void)[] = [];
    let ready = false;
    let done = false;
    let stopPing = () => {};
    // A server that never answers is a network that cannot be reached, said within seconds.
    const cancel = o.after(CONFIG.room.ready_timeout_seconds * 1000, () => ws.close());
    const finish = (why: LinkFailure) => {
      if (done) return;
      done = true;
      cancel();
      stopPing();
      if (ready) for (const fn of close) fn(why);
      else reject(why);
    };
    ws.addEventListener("message", (e) => {
      if (typeof e.data !== "string" || e.data === "pong") return;
      let m: unknown;
      try {
        m = JSON.parse(e.data);
      } catch {
        return;
      }
      if (!ready) {
        if (typeof m !== "object" || m === null || !("t" in m) || m.t !== "ready") return;
        ready = true;
        cancel();
        stopPing = o.every(CONFIG.room.ping_seconds * 1000, () => ws.send("ping"));
        resolve({
          send: (text) => ws.send(text),
          close: () => ws.close(),
          onMessage: (fn) => void message.push(fn),
          onClose: (fn) => void close.push(fn),
        });
        return;
      }
      for (const fn of message) fn(m);
    });
    ws.addEventListener("close", (e) => finish(failureOf(e.code)));
    ws.addEventListener("error", () => finish("network"));
  });
}

function isRecord(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null;
}

/** Claims a room on the room server. `key` is the host's own secret, so its reload takes the room back. */
export async function hostRoom(o: WsOptions, code: string, key: string): Promise<HostLink> {
  const l = await line(o, `/room/${code}?role=host&key=${key}`);
  const guests = new Map<string, { data: ((d: unknown) => void)[]; close: (() => void)[] }>();
  const onGuest: ((link: Link) => void)[] = [];
  const onClose: ((why: LinkFailure) => void)[] = [];
  const early: Link[] = [];
  l.onMessage((m) => {
    if (!isRecord(m) || typeof m.id !== "string") return;
    const id = m.id;
    if (m.t === "open") {
      const g = { data: [] as ((d: unknown) => void)[], close: [] as (() => void)[] };
      guests.set(id, g);
      const link: Link = {
        send: (d) => l.send(JSON.stringify({ to: id, d })),
        close: () => l.send(JSON.stringify({ t: "drop", id })),
        onData: (fn) => void g.data.push(fn),
        onClose: (fn) => void g.close.push(fn),
      };
      if (onGuest.length === 0) early.push(link);
      for (const fn of onGuest) fn(link);
    } else if (m.t === "data") for (const fn of guests.get(id)?.data ?? []) fn(m.d);
    else if (m.t === "close") {
      for (const fn of guests.get(id)?.close ?? []) fn();
      guests.delete(id);
    }
  });
  l.onClose((why) => {
    for (const g of guests.values()) for (const fn of g.close) fn();
    guests.clear();
    for (const fn of onClose) fn(why);
  });
  return {
    onGuest: (fn) => {
      onGuest.push(fn);
      // Guests the server named before anyone was listening (a host that came back) are handed over now.
      for (const link of early.splice(0)) fn(link);
    },
    onClose: (fn) => void onClose.push(fn),
    close: () => l.close(),
  };
}

/** Opens a phone's line to a room. Rejects with a LinkFailure. */
export async function joinRoom(o: WsOptions, code: string): Promise<Link> {
  const l = await line(o, `/room/${code}?role=guest`);
  return {
    send: (d) => l.send(JSON.stringify(d)),
    close: () => l.close(),
    onData: (fn) => l.onMessage(fn),
    onClose: (fn) => l.onClose(() => fn()),
  };
}
