import { botMove, toAct } from './bot';
import { act, expire, type Room } from './room';
import { beat } from './flow';
import { seatTeams } from './teams';
import type { Rng } from './types';

/** Bots at a table: seats the host's browser plays for. A room of bots and one person is the
 *  practice table; a host may also seat bots beside people to fill a table. */

const isBot = (room: Room, pid: string): boolean => room.seats.some((s) => s.id === pid && s.bot === true);

/** Seat one more bot, if there is a chair left. */
export function addBot(room: Room): boolean {
  if (room.seats.length >= room.settings.maxPlayers) return false;
  const taken = new Set(room.seats.map((s) => s.name));
  let n = 1;
  while (taken.has(`Bot ${n}`)) n += 1;
  room.seats.push({ id: `bot-${crypto.randomUUID()}`, name: `Bot ${n}`, connected: true, bot: true, lost: 0, won: 0 });
  seatTeams(room.seats, room.settings.teams);
  return true;
}

/** The moment a bot is to act, as a key that changes with every move, or null when a person is. */
export function botMoment(room: Room): string | null {
  const g = room.game;
  const pid = g && g.phase !== 'over' ? toAct(g) : null;
  return g && pid && isBot(room, pid) ? `${room.round}:${beat(g)}:${g.phase}` : null;
}

/** Make the move of the bot the table is waiting on. A bot that does not pass a meltdown on takes it. */
export function moveBot(room: Room, rng: Rng): void {
  const g = room.game;
  const pid = g && toAct(g);
  if (!g || !pid || !isBot(room, pid)) return;
  const intent = botMove(g, pid, rng);
  if (!intent || !act(room, pid, intent, rng).ok) expire(room, rng);
}
