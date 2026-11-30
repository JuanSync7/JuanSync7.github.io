import { secureRng } from './deck';
import { GuestSession } from './guest-session';
import { HostSession } from './host-session';
import { makeCode } from './protocol';
import { openRoom, type Room } from './room';
import { FAILURES, type Session } from './session';
import { playerId, savedRoom } from './storage';
import { hostRoom, type HostLink } from './transport';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Open a new room under a code nobody else is using. */
export async function createRoom(name: string): Promise<Session> {
  const pid = playerId();
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = makeCode(secureRng);
    try {
      return new HostSession(openRoom(code, pid, name), await hostRoom(code));
    } catch (why) {
      if (why !== 'taken') throw new Error(FAILURES.network);
    }
  }
  throw new Error(FAILURES.network);
}

/** After a reload the broker may still hold the old claim on the code for a few seconds. */
async function reclaim(room: Room): Promise<HostLink> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await hostRoom(room.code);
    } catch (why) {
      if (why !== 'taken' || attempt >= 6) throw new Error(why === 'taken' ? FAILURES.taken : FAILURES.network);
      await wait(1500);
    }
  }
}

/** Take a seat in a room, or take the room back if this tab was hosting it. */
export async function enterRoom(code: string, name: string): Promise<Session> {
  const pid = playerId();
  const mine = savedRoom(code, pid);
  if (mine) return new HostSession(mine, await reclaim(mine));
  return new GuestSession(code, pid, name);
}

/** Whether this tab was the host of that room before a reload. */
export const wasHosting = (code: string): boolean => savedRoom(code, playerId()) !== null;
