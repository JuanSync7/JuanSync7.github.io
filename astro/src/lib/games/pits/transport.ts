import type { DataConnection, Peer, PeerOptions } from 'peerjs';

/** Rooms run browser to browser over WebRTC. A public broker (PeerJS) only introduces the
 *  players to the host; no game data passes through it and the site needs no server. The host's
 *  broker id is the room code, which is why a code finds a room. */
const PREFIX = 'juansync-pits-';

/** Why a line could not be made. 'blocked' is the one that is neither end's fault: the broker
 *  introduced the two browsers, and their networks then refused every way of connecting them. */
export type LinkFailure = 'taken' | 'missing' | 'network' | 'blocked';

export interface Link {
  send(data: unknown): void;
  close(): void;
  onData(fn: (data: unknown) => void): void;
  onClose(fn: () => void): void;
}

export interface HostLink {
  onGuest(fn: (link: Link) => void): void;
  close(): void;
}

/** A self-hosted broker, as a URL such as https://broker.example/pits. Without one, PeerJS's own. */
function brokerOptions(): PeerOptions {
  const raw: unknown = import.meta.env.PUBLIC_PITS_BROKER;
  if (typeof raw !== 'string' || !raw) return {};
  const url = new URL(raw);
  const secure = url.protocol === 'https:';
  return { host: url.hostname, port: Number(url.port) || (secure ? 443 : 80), path: url.pathname, secure };
}

/** How two browsers find a way to each other. STUN servers tell a browser its public address,
 *  which is enough for most home networks. A TURN relay carries the data when both networks
 *  refuse a direct line (offices, VPNs, some mobile networks). PeerJS's public relay is the
 *  fallback: it is shared, and answers only on a port many firewalls close. */
const FALLBACK_ICE: RTCIceServer[] = [
  { urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] },
  { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' },
];
const RELAY_TTL_MS = 30 * 60 * 1000;
let relay: { at: number; servers: Promise<RTCIceServer[]> } | null = null;

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const isUrls = (v: unknown): v is string | string[] => typeof v === 'string' || (Array.isArray(v) && v.every((u) => typeof u === 'string'));

/** The relay's answer, read as unknown: only servers with addresses, and text credentials. */
export function iceFrom(body: unknown): RTCIceServer[] {
  const list: unknown = isRecord(body) ? body.iceServers : null;
  const found = Array.isArray(list) ? list : isRecord(list) ? [list] : [];
  return found.flatMap((s): RTCIceServer[] => {
    if (!isRecord(s) || !isUrls(s.urls)) return [];
    const server: RTCIceServer = { urls: s.urls };
    if (typeof s.username === 'string') server.username = s.username;
    if (typeof s.credential === 'string') server.credential = s.credential;
    return [server];
  });
}

/** The servers to offer a connection. PUBLIC_PITS_RELAY names an address that hands out short-
 *  lived relay credentials as { iceServers } (astro/docs/meltdown-relay.md). Without it, or when
 *  it does not answer in time, the fallback list is used: a game must never wait on the relay. */
function iceServersNow(): Promise<RTCIceServer[]> {
  const raw: unknown = import.meta.env.PUBLIC_PITS_RELAY;
  if (typeof raw !== 'string' || !raw) return Promise.resolve(FALLBACK_ICE);
  if (relay && Date.now() - relay.at < RELAY_TTL_MS) return relay.servers;
  const servers = fetch(raw, { signal: AbortSignal.timeout(4000) })
    .then((res): Promise<unknown> => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
    .then((body) => {
      const given = iceFrom(body);
      return given.length ? [...given, ...FALLBACK_ICE] : FALLBACK_ICE;
    })
    .catch(() => {
      relay = null;
      return FALLBACK_ICE;
    });
  relay = { at: Date.now(), servers };
  return servers;
}

async function openPeer(id?: string): Promise<Peer> {
  const [{ Peer: PeerClass }, iceServers] = await Promise.all([import('peerjs'), iceServersNow()]);
  const options: PeerOptions = { ...brokerOptions(), config: { iceServers } };
  const peer = id ? new PeerClass(id, options) : new PeerClass(options);
  return new Promise((resolve, reject) => {
    peer.once('open', () => resolve(peer));
    peer.once('error', (err) => {
      peer.destroy();
      reject(failureOf(err.type));
    });
  });
}

function failureOf(type: string): LinkFailure {
  if (type === 'unavailable-id') return 'taken';
  if (type === 'peer-unavailable') return 'missing';
  return 'network';
}

function wrap(conn: DataConnection, onDone?: () => void): Link {
  const closers: (() => void)[] = [];
  let closed = false;
  const finish = () => {
    if (closed) return;
    closed = true;
    for (const fn of closers) fn();
    onDone?.();
  };
  conn.on('close', finish);
  conn.on('error', finish);
  // A phone that sleeps or drops its network never says goodbye: the ICE state is what tells.
  conn.on('iceStateChanged', (state) => {
    if (state === 'failed' || state === 'closed') finish();
  });
  return {
    send: (data) => {
      if (conn.open) void conn.send(data);
    },
    close: () => {
      conn.close();
      finish();
    },
    onData: (fn) => conn.on('data', fn),
    onClose: (fn) => closers.push(fn),
  };
}

/** Claim a room code. Rejects with 'taken' when another host holds it. */
export async function hostRoom(code: string): Promise<HostLink> {
  const peer = await openPeer(PREFIX + code);
  const listeners: ((link: Link) => void)[] = [];
  peer.on('connection', (conn) => {
    conn.once('open', () => {
      const link = wrap(conn);
      for (const fn of listeners) fn(link);
    });
  });
  // Losing the broker does not drop players already connected; rejoin it so new ones can find us.
  peer.on('disconnected', () => {
    if (!peer.destroyed) peer.reconnect();
  });
  return { onGuest: (fn) => listeners.push(fn), close: () => peer.destroy() };
}

const JOIN_MS = 15000;

/** Connect to a room's host. Rejects with 'missing' when no host holds that code, with 'network'
 *  when the broker cannot be reached, and with 'blocked' when the broker introduced the two
 *  browsers and no line between them could be made. */
export async function joinRoom(code: string): Promise<Link> {
  const peer = await openPeer();
  return new Promise((resolve, reject) => {
    const conn = peer.connect(PREFIX + code, { reliable: true, serialization: 'json' });
    // The broker answered (the peer is open), so running out of time now is the line, not the broker.
    const timer = setTimeout(() => fail('blocked'), JOIN_MS);
    const fail = (why: LinkFailure) => {
      clearTimeout(timer);
      peer.destroy();
      reject(why);
    };
    peer.on('error', (err) => fail(failureOf(err.type)));
    conn.on('iceStateChanged', (state) => {
      if (state === 'failed') fail('blocked');
    });
    conn.once('open', () => {
      clearTimeout(timer);
      peer.removeAllListeners('error');
      peer.on('error', () => undefined);
      resolve(wrap(conn, () => peer.destroy()));
    });
  });
}
