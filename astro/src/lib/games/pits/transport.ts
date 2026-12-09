/** How a room's players are joined. Two ways, one shape.
 *
 *  With PUBLIC_MELTDOWN_ROOMS set, every player connects out to the site's room server (the Worker in
 *  /rooms), which passes messages between the host and the guests. That works wherever a website
 *  works. Without it, browsers connect to each other directly (peer-transport.ts), which some
 *  networks refuse. Either way the host's browser runs the table and nothing else sees a hand. */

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

/** The room server's address, as ws(s):// with no trailing slash, or null when the site has none. */
export function roomsBase(): string | null {
  const raw: unknown = import.meta.env.PUBLIC_MELTDOWN_ROOMS;
  if (typeof raw !== 'string' || !raw) return null;
  return raw.replace(/^http/, 'ws').replace(/\/+$/, '');
}

/** Claim a room code. Rejects with 'taken' when another host holds it. */
export async function hostRoom(code: string): Promise<HostLink> {
  const base = roomsBase();
  return base
    ? (await import('./rooms-transport')).hostRoom(base, code)
    : (await import('./peer-transport')).hostRoom(code);
}

/** Connect to a room's host. Rejects with a LinkFailure. */
export async function joinRoom(code: string): Promise<Link> {
  const base = roomsBase();
  return base
    ? (await import('./rooms-transport')).joinRoom(base, code)
    : (await import('./peer-transport')).joinRoom(code);
}
