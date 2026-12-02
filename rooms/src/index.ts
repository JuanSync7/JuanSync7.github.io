import { DurableObject } from 'cloudflare:workers';

/** Meltdown's room server. It runs no game and keeps no cards: the host's browser still decides
 *  every move. Each room is one Durable Object that passes messages between the host and the
 *  guests, so every player only ever connects out to this address, as to any website, and no
 *  network has to let two browsers reach each other.
 *
 *  A guest's message reaches the host as { t: 'data', id, d }. The host answers one guest with
 *  { to: id, d }. The host hears { t: 'open', id } and { t: 'close', id } as guests come and go. */

interface Env {
  ROOMS: DurableObjectNamespace<Room>;
  /** The sites allowed to open rooms, separated by commas. */
  ALLOWED_ORIGINS: string;
}

type Seat = { role: 'host'; key: string } | { role: 'guest'; id: string };

/** Why a socket was closed, as codes a browser can read. */
const CLOSED = { taken: 4001, replaced: 4002, full: 4003, missing: 4004, hostGone: 4005, dropped: 4006, tooBig: 4009 } as const;
const MOST_GUESTS = 12;
const MOST_BYTES = { host: 256 * 1024, guest: 8 * 1024 } as const;
/** A WebSocket's readyState while it is open. */
const OPEN = 1;
const CODE = /^[A-HJ-NP-Z2-9]{5}$/;

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

function seatOf(ws: WebSocket): Seat | null {
  const seat: unknown = ws.deserializeAttachment();
  if (!isRecord(seat)) return null;
  if (seat.role === 'host' && typeof seat.key === 'string') return { role: 'host', key: seat.key };
  if (seat.role === 'guest' && typeof seat.id === 'string') return { role: 'guest', id: seat.id };
  return null;
}

export class Room extends DurableObject<Env> {
  private seats(): { host: WebSocket | null; guests: Map<string, WebSocket> } {
    let host: WebSocket | null = null;
    const guests = new Map<string, WebSocket>();
    for (const ws of this.ctx.getWebSockets()) {
      // A socket on its way out is still listed for a moment: it holds no seat.
      if (ws.readyState !== OPEN) continue;
      const seat = seatOf(ws);
      if (seat?.role === 'host') host = ws;
      else if (seat) guests.set(seat.id, ws);
    }
    return { host, guests };
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const [client, server] = Object.values(new WebSocketPair());
    if (!client || !server) return new Response('no socket', { status: 500 });
    const { host, guests } = this.seats();
    // Every refusal is an accepted socket closed with a code: a browser cannot read why an upgrade failed.
    const refuse = (code: number, why: string): Response => {
      server.accept();
      server.close(code, why);
      return new Response(null, { status: 101, webSocket: client });
    };

    if (url.searchParams.get('role') === 'host') {
      const key = url.searchParams.get('key') ?? '';
      if (key.length < 16 || key.length > 64) return refuse(CLOSED.taken, 'a host needs a key');
      if (host) {
        // The same host coming back (a reload) takes the room over. Anyone else finds it taken.
        const held = seatOf(host);
        if (held?.role === 'host' && held.key !== key) return refuse(CLOSED.taken, 'taken');
        host.close(CLOSED.replaced, 'replaced');
      }
      this.ctx.acceptWebSocket(server);
      server.serializeAttachment({ role: 'host', key } satisfies Seat);
    } else {
      if (!host) return refuse(CLOSED.missing, 'missing');
      if (guests.size >= MOST_GUESTS) return refuse(CLOSED.full, 'full');
      const id = crypto.randomUUID();
      this.ctx.acceptWebSocket(server);
      server.serializeAttachment({ role: 'guest', id } satisfies Seat);
      host.send(JSON.stringify({ t: 'open', id }));
    }
    server.send(JSON.stringify({ t: 'ready' }));
    return new Response(null, { status: 101, webSocket: client });
  }

  webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): void {
    const seat = seatOf(ws);
    if (!seat || typeof message !== 'string') return;
    if (message === 'ping') return ws.send('pong');
    if (message.length > MOST_BYTES[seat.role]) return ws.close(CLOSED.tooBig, 'too big');
    let body: unknown;
    try {
      body = JSON.parse(message);
    } catch {
      return;
    }
    const { host, guests } = this.seats();
    if (seat.role === 'guest') return host?.send(JSON.stringify({ t: 'data', id: seat.id, d: body }));
    if (!isRecord(body)) return;
    if (typeof body.to === 'string') guests.get(body.to)?.send(JSON.stringify(body.d ?? null));
    else if (body.t === 'drop' && typeof body.id === 'string') guests.get(body.id)?.close(CLOSED.dropped, 'dropped');
  }

  webSocketClose(ws: WebSocket, code: number, reason: string): void {
    const seat = seatOf(ws);
    const { host, guests } = this.seats();
    // A host that was replaced by its own reload keeps the room: only a host that left empties it.
    if (seat?.role === 'host' && code !== CLOSED.replaced && (host === null || host === ws)) {
      for (const guest of guests.values()) guest.close(CLOSED.hostGone, 'the host left');
    } else if (seat?.role === 'guest') host?.send(JSON.stringify({ t: 'close', id: seat.id }));
    // Answer the close so the handshake completes. A runtime that has already answered refuses a second answer.
    try {
      if (code >= 1000 && code < 5000 && ![1004, 1005, 1006, 1015].includes(code)) ws.close(code, reason);
      else ws.close();
    } catch {
      // Already closed.
    }
  }

  webSocketError(ws: WebSocket): void {
    this.webSocketClose(ws, 1011, 'error');
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/') return new Response('Meltdown rooms: up\n');
    const code = /^\/room\/([^/]+)$/.exec(url.pathname)?.[1] ?? '';
    if (!CODE.test(code)) return new Response('no such room', { status: 404 });
    // Checked here so a request that is not a player never wakes a room.
    if (request.headers.get('Upgrade') !== 'websocket') return new Response('expected a websocket', { status: 426 });
    const allowed = env.ALLOWED_ORIGINS.split(',').map((o) => o.trim());
    if (!allowed.includes(request.headers.get('Origin') ?? '')) return new Response('not from this site', { status: 403 });
    return env.ROOMS.getByName(code).fetch(request);
  },
} satisfies ExportedHandler<Env>;
