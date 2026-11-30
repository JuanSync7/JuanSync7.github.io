import type { DataConnection, Peer, PeerOptions } from 'peerjs';

/** Rooms run browser to browser over WebRTC. A public broker (PeerJS) only introduces the
 *  players to the host; no game data passes through it and the site needs no server. The host's
 *  broker id is the room code, which is why a code finds a room. */
const PREFIX = 'juansync-pits-';

export type LinkFailure = 'taken' | 'missing' | 'network';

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

async function openPeer(id?: string): Promise<Peer> {
  const { Peer: PeerClass } = await import('peerjs');
  const peer = id ? new PeerClass(id, brokerOptions()) : new PeerClass(brokerOptions());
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

/** Connect to a room's host. Rejects with 'missing' when no host holds that code. */
export async function joinRoom(code: string): Promise<Link> {
  const peer = await openPeer();
  return new Promise((resolve, reject) => {
    const conn = peer.connect(PREFIX + code, { reliable: true, serialization: 'json' });
    const timer = setTimeout(() => fail('network'), 15000);
    const fail = (why: LinkFailure) => {
      clearTimeout(timer);
      peer.destroy();
      reject(why);
    };
    peer.on('error', (err) => fail(failureOf(err.type)));
    conn.once('open', () => {
      clearTimeout(timer);
      peer.removeAllListeners('error');
      peer.on('error', () => undefined);
      resolve(wrap(conn, () => peer.destroy()));
    });
  });
}
