import type { HostLink, Link, LinkFailure } from "./link.ts";

interface End {
  link: Link;
  deliver(data: unknown): void;
  shut(): void;
}

function end(peer: () => End | null): End {
  const data: ((d: unknown) => void)[] = [];
  const close: (() => void)[] = [];
  let open = true;
  const self: End = {
    link: {
      // What is sent crosses as text, as it would on a real line, so nothing is shared by reference.
      send: (d) => {
        if (open) peer()?.deliver(JSON.parse(JSON.stringify(d)));
      },
      close: () => {
        if (!open) return;
        self.shut();
        peer()?.shut();
      },
      onData: (fn) => void data.push(fn),
      onClose: (fn) => void close.push(fn),
    },
    deliver: (d) => {
      if (open) for (const fn of data) fn(d);
    },
    shut: () => {
      if (!open) return;
      open = false;
      for (const fn of close) fn();
    },
  };
  return self;
}

/** Rooms inside one process: the same shapes as the room server's lines, for tests and for one machine. */
export function memoryRooms() {
  const rooms = new Map<string, { guest: ((link: Link) => void)[]; lines: Set<End> }>();
  return {
    host(code: string): HostLink {
      if (rooms.has(code)) throw "taken" satisfies LinkFailure;
      const room = { guest: [] as ((link: Link) => void)[], lines: new Set<End>() };
      rooms.set(code, room);
      return {
        onGuest: (fn) => void room.guest.push(fn),
        onClose: () => {},
        close: () => {
          rooms.delete(code);
          for (const l of [...room.lines]) l.link.close();
        },
      };
    },
    join(code: string): Promise<Link> {
      const room = rooms.get(code);
      if (!room) return Promise.reject("missing" satisfies LinkFailure);
      let hostEnd: End | null = null;
      const guestEnd: End = end(() => hostEnd);
      hostEnd = end(() => guestEnd);
      room.lines.add(hostEnd);
      hostEnd.link.onClose(() => room.lines.delete(hostEnd as End));
      for (const fn of room.guest) fn(hostEnd.link);
      return Promise.resolve(guestEnd.link);
    },
  };
}
