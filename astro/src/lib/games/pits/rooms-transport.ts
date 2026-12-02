import type { HostLink, Link, LinkFailure } from './transport';

/** Rooms through the site's room server (the Worker in /rooms). Every player opens a WebSocket
 *  out to it, as to any website, and it passes messages between the host and the guests. A
 *  guest's message reaches the host as { t: 'data', id, d }, and the host answers one guest with
 *  { to: id, d }. The server tells why it closed a socket by the close code. */

const CLOSED: Record<number, LinkFailure> = { 4001: 'taken', 4004: 'missing' };
const READY_MS = 10000;
const PING_MS = 25000;
const BACK_MS = 1500;

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

function parse(text: unknown): unknown {
  if (typeof text !== 'string' || text === 'pong') return undefined;
  try {
    const body: unknown = JSON.parse(text);
    return body;
  } catch {
    return undefined;
  }
}

/** A socket that the server has said is ready. Rejects with why it is not. */
function open(url: string): Promise<WebSocket> {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url);
    const timer = setTimeout(() => done('network'), READY_MS);
    const done = (why: LinkFailure) => {
      clearTimeout(timer);
      ws.removeEventListener('message', heard);
      ws.removeEventListener('close', closed);
      ws.close();
      reject(why);
    };
    const closed = (e: CloseEvent) => done(CLOSED[e.code] ?? 'network');
    const heard = (e: MessageEvent) => {
      const body = parse(e.data);
      if (!isRecord(body) || body.t !== 'ready') return;
      clearTimeout(timer);
      ws.removeEventListener('message', heard);
      ws.removeEventListener('close', closed);
      resolve(ws);
    };
    ws.addEventListener('message', heard);
    ws.addEventListener('close', closed);
  });
}

/** Keep a quiet socket from being dropped on the way. Returns how to stop. */
function keepAlive(ws: WebSocket): () => void {
  const timer = setInterval(() => ws.readyState === WebSocket.OPEN && ws.send('ping'), PING_MS);
  return () => clearInterval(timer);
}

/** The host's key for a room: only the browser that opened a room can take it back after a reload. */
function hostKey(code: string): string {
  const name = `pits-room-key-${code}`;
  const kept = sessionStorage.getItem(name);
  if (kept) return kept;
  const key = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
  sessionStorage.setItem(name, key);
  return key;
}

interface Guest {
  hear: ((data: unknown) => void)[];
  gone: (() => void)[];
}

export async function hostRoom(base: string, code: string): Promise<HostLink> {
  const url = `${base}/room/${code}?role=host&key=${hostKey(code)}`;
  const listeners: ((link: Link) => void)[] = [];
  const guests = new Map<string, Guest>();
  let ws = await open(url);
  let stop = (): void => undefined;
  let shut = false;

  const leave = (id: string) => {
    const guest = guests.get(id);
    guests.delete(id);
    for (const fn of guest?.gone ?? []) fn();
  };
  const heard = (e: MessageEvent) => {
    const body = parse(e.data);
    if (!isRecord(body) || typeof body.id !== 'string') return;
    const { id } = body;
    if (body.t === 'open') {
      const guest: Guest = { hear: [], gone: [] };
      guests.set(id, guest);
      const link: Link = {
        send: (data) => ws.readyState === WebSocket.OPEN && ws.send(JSON.stringify({ to: id, d: data })),
        close: () => {
          if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ t: 'drop', id }));
          leave(id);
        },
        onData: (fn) => guest.hear.push(fn),
        onClose: (fn) => guest.gone.push(fn),
      };
      for (const fn of listeners) fn(link);
    } else if (body.t === 'data') for (const fn of guests.get(id)?.hear ?? []) fn(body.d);
    else if (body.t === 'close') leave(id);
  };
  // If the line to the server drops, every guest was sent away with it. Take the room back so
  // they can find it again; each is given their seat back when they return.
  const lost = () => {
    stop();
    for (const id of [...guests.keys()]) leave(id);
    if (shut) return;
    const again = () => {
      if (shut) return;
      open(url).then(wire, (why: LinkFailure) => why !== 'taken' && setTimeout(again, BACK_MS));
    };
    setTimeout(again, BACK_MS);
  };
  const wire = (socket: WebSocket) => {
    ws = socket;
    stop = keepAlive(ws);
    ws.addEventListener('message', heard);
    ws.addEventListener('close', lost);
  };
  wire(ws);

  return {
    onGuest: (fn) => listeners.push(fn),
    close: () => {
      shut = true;
      stop();
      ws.close();
    },
  };
}

export async function joinRoom(base: string, code: string): Promise<Link> {
  const ws = await open(`${base}/room/${code}?role=guest`);
  const stop = keepAlive(ws);
  const gone: (() => void)[] = [];
  let closed = false;
  const finish = () => {
    if (closed) return;
    closed = true;
    stop();
    for (const fn of gone) fn();
  };
  ws.addEventListener('close', finish);
  return {
    send: (data) => ws.readyState === WebSocket.OPEN && ws.send(JSON.stringify(data)),
    close: () => {
      ws.close();
      finish();
    },
    onData: (fn) =>
      ws.addEventListener('message', (e: MessageEvent) => {
        const body = parse(e.data);
        if (body !== undefined) fn(body);
      }),
    onClose: (fn) => gone.push(fn),
  };
}
