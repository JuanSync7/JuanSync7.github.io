import { CONFIG } from "../../src/engine/config.ts";
import type { HostLink, Link } from "../../src/room/link.ts";
import { hostRoom, joinRoom, type WsOptions } from "../../src/room/ws_link.ts";

/**
 * The browser's edge: where the page reads the clock, the address bar and the store. Nothing under
 * `src/` does. The room server's address comes from the build (`VITE_ROOMS_URL`), or is the one
 * `npm run rooms:dev` serves when the page itself is served from this machine.
 */
const LOCAL = ["127.0.0.1", "localhost"];

export function roomsBase(): string | null {
  const built: unknown = import.meta.env.VITE_ROOMS_URL;
  if (typeof built === "string" && built.length > 0) return built.replace(/\/$/, "");
  return LOCAL.includes(location.hostname) ? "ws://127.0.0.1:8787" : null;
}

function options(base: string): WsOptions {
  return {
    base,
    open: (url) => new WebSocket(url),
    every: (ms, fn) => {
      const id = setInterval(fn, ms);
      return () => clearInterval(id);
    },
    after: (ms, fn) => {
      const id = setTimeout(fn, ms);
      return () => clearTimeout(id);
    },
  };
}

export const hostOver = (base: string, code: string, key: string): Promise<HostLink> => hostRoom(options(base), code, key);
export const joinOver = (base: string, code: string): Promise<Link> => joinRoom(options(base), code);

/** A key this browser keeps under a name, made once. It is this browser's claim on a seat or a room. */
export function keptKey(name: string): string {
  const found = localStorage.getItem(name);
  if (found) return found;
  const bytes = crypto.getRandomValues(new Uint8Array(CONFIG.room.seat_key_length[0] ?? 16));
  const key = Array.from(bytes, (b) => (b % 36).toString(36)).join("");
  localStorage.setItem(name, key);
  return key;
}

export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
